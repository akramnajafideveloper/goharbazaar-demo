import {tenant} from './data';
import {quote} from './model';
export class Refusal extends Error {};
export async function checkout(shop,body,snapshot){
 if(!snapshot.market.items.gram18||Date.now()-Date.parse(snapshot.market.items.gram18.at)>30*60_000)
  throw new Refusal('نرخ تازهٔ بازار ایران در دسترس نیست؛ ثبت سفارش موقتاً متوقف است.');
 return tenant(shop,async(db)=>{
  const [{rows},{rows:existing}]=await Promise.all([
   db.query('select slug,name,weight,karat,labor,stock from products where shop=$1 and visible and slug=any($2::text[]) order by slug for update',[shop,[...new Set(body.items.map(line=>line.slug))]]),
   db.query('select name from shops where slug=$1 and enabled',[shop])
  ]);
  if(!existing.length)throw new Refusal('فروشگاه در دسترس نیست.');
  const items=body.items.map((line)=>{
   const item=rows.find(record=>record.slug===line.slug);
   if(!item||item.stock<line.quantity)throw new Refusal('موجودی یکی از قطعه‌ها کافی نیست.');
   return {...line,name:item.name,unit:quote(snapshot,{...item,region:'tehran'}).total};
  });
  const total=items.reduce((sum,item)=>sum+item.unit*item.quantity,0);
  if(total!==body.expected)throw new Refusal('قیمت تغییر کرده؛ صفحه را تازه کن و دوباره سفارش بده.');
  const customer=(await db.query('insert into customers(shop,name,phone) values($1,$2,$3) on conflict(shop,phone) do update set name=excluded.name returning id',[shop,body.name,body.phone])).rows[0].id;
  const order=(await db.query('insert into orders(shop,customer,total,rate_source) values($1,$2,$3,$4) returning id',[shop,customer,total,JSON.stringify(snapshot)])).rows[0].id;
  for(const item of items){
   await db.query('insert into order_items(shop,order_id,product,name,quantity,unit_price) values($1,$2,$3,$4,$5,$6)',[shop,order,item.slug,item.name,item.quantity,item.unit]);
   await db.query('update products set stock=stock-$3 where shop=$1 and slug=$2',[shop,item.slug,item.quantity]);
  }
  await db.query('insert into audit(shop,actor,action,details) values($1,$2,$3,$4)',[shop,'ویترین','ثبت سفارش',order]);
  return {id:order,total};
 });
}
export async function manageData(shop){
 return tenant(shop,async db=>{
  const orders=(await db.query('select o.id,o.total,o.status,o.created_at,c.name,(select sum(quantity) from order_items where shop=o.shop and order_id=o.id)::int as quantity from orders o join customers c on c.shop=o.shop and c.id=o.customer where o.shop=$1 order by o.created_at desc limit 50',[shop])).rows;
  const items=(await db.query('select * from products where shop=$1 order by featured desc,name limit 100',[shop])).rows;
  const clients=(await db.query('select id,name,phone,(select count(*)::int from orders where shop=c.shop and customer=c.id) as count from customers c where shop=$1 order by name limit 50',[shop])).rows;
  const logs=(await db.query('select id,actor,action,created_at from audit where shop=$1 order by id desc limit 30',[shop])).rows;
  return {orders,items,clients,logs};
 });
}
