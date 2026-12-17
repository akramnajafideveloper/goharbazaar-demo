import {NextResponse} from 'next/server';
import {z} from 'zod';
import {getShop,listProducts,query,tenant} from '@/lib/data';
import {rates} from '@/lib/rates';
import {admit,passwordMatches,session,setSession} from '@/lib/auth';
import {checkout,Refusal} from '@/lib/orders';
import {assetKeys,categories,quote} from '@/lib/model';
import {shopHref,canonical} from '@/lib/hosts';
const slug=z.string().regex(/^[a-z0-9-]{1,65}$/);
const bodyOrder=z.object({name:z.string().trim().min(2).max(80),phone:z.string().regex(/^09[0-9]{9}$/),expected:z.number().int().positive().max(20_000_000_000),items:z.array(z.object({slug,quantity:z.number().int().min(1).max(10)})).min(1).max(12)}).refine(body=>new Set(body.items.map(line=>line.slug)).size===body.items.length);
const bodyProduct=z.object({slug,name:z.string().trim().min(2).max(100),category:z.enum(Object.keys(categories)),image:z.enum(assetKeys),description:z.string().trim().min(5).max(600),weight:z.number().min(.1).max(100),karat:z.number().int().min(8).max(24),labor:z.number().int().min(0).max(100),stock:z.number().int().min(0).max(999),visible:z.boolean()});
const bodyStatus=z.object({id:z.uuid(),status:z.enum(['confirmed','cancelled'])});
const json=(value,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}});
const error=(message,status)=>json({error:message},status);
async function raw(request){
 if(request.headers.get('content-type')?.split(';')[0]!=='application/json')throw new Refusal('ساختار درخواست نامعتبر است.');
 const reader=request.body?.getReader();if(!reader)throw new Refusal('درخواست خالی است.');
 const decoder=new TextDecoder();let text='',size=0;
 while(true){
  const {value,done}=await reader.read();if(done)break;
  size+=value.byteLength;if(size>8192){await reader.cancel();throw new Refusal('درخواست بیش از حد بزرگ است.');}
  text+=decoder.decode(value,{stream:true});
 }
 return JSON.parse(text+decoder.decode());
}
export async function GET(request,{params}){
 const {shop,action}=await params;
 if(!slug.safeParse(shop).success||!await getShop(shop))return error('فروشگاه پیدا نشد.',404);
 if(action==='sitemap'){
  const products=await listProducts({shop});
  const urls=[canonical(shopHref(shop)),...products.map(product=>canonical(shopHref(shop,'/p/'+product.slug)))];
  return new NextResponse('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+url.replaceAll('&','&amp;')+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml; charset=UTF-8'}});
 }
 return error('مسیر پیدا نشد.',404);
}
export async function POST(request,{params}){
 try{
  const {shop,action}=await params;
  const host=(request.headers.get('host')||'').toLowerCase();
  const origin=request.headers.get('origin');
  const source=origin?new URL(origin):null;
  if(!source||!['http:','https:'].includes(source.protocol)||source.host!==host)return error('مبدأ درخواست مجاز نیست.',403);
  if(!slug.safeParse(shop).success||!await getShop(shop))return error('فروشگاه پیدا نشد.',404);
  if(!admit(shop+':'+action, action==='login'?20:100))return error('کمی بعد دوباره تلاش کن.',429);
  if(action==='login'){
   const body=z.object({demo:z.boolean().optional(),password:z.string().max(160).optional()}).parse(await raw(request));
   const demo=body.demo===true&&process.env.DEMO_ACCESS==='1';
   if(!demo){
    const record=(await query('select password_hash from shops where slug=$1 and enabled',[shop])).rows[0];
    if(!record||!body.password||!passwordMatches(body.password,record.password_hash))return error('رمز ورود درست نیست.',401);
   }
   await tenant(shop,db=>db.query('insert into audit(shop,actor,action,details) values($1,$2,$3,$4)',[shop,'مدیر','ورود به پنل',demo?'ارائه':'رمز']));
   const result=json({ok:true});setSession(result,shop,request,true);return result;
  }
  if(action==='checkout'){const body=bodyOrder.parse(await raw(request));return json(await checkout(shop,body,await rates()),201);}
  if(!session(request.cookies,shop))return error('ابتدا وارد پنل همین فروشگاه شو.',401);
  if(action==='logout'){const result=json({ok:true});setSession(result,shop,request,false);return result;}
  if(action==='product'){
   const body=bodyProduct.parse(await raw(request));
   await tenant(shop,async db=>{
    await db.query('insert into products(shop,slug,name,category,image,description,weight,karat,labor,stock,visible) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) on conflict(shop,slug) do update set name=excluded.name,category=excluded.category,image=excluded.image,description=excluded.description,weight=excluded.weight,karat=excluded.karat,labor=excluded.labor,stock=excluded.stock,visible=excluded.visible',[shop,body.slug,body.name,body.category,body.image,body.description,body.weight,body.karat,body.labor,body.stock,body.visible]);
    await db.query('insert into audit(shop,actor,action,details) values($1,$2,$3,$4)',[shop,'مدیر','ذخیره محصول',body.slug]);
   });
   return json({ok:true});
  }
  if(action==='status'){
   const body=bodyStatus.parse(await raw(request));
   await tenant(shop,async(db)=>{
    const updated=await db.query("update orders set status=$3 where shop=$1 and id=$2 and status='review' returning id",[shop,body.id,body.status]);
    if(!updated.rowCount)throw new Refusal('این سفارش در صف بررسی این فروشگاه نیست.');
    if(body.status==='cancelled')await db.query('update products p set stock=p.stock+i.quantity from order_items i where p.shop=$1 and i.shop=p.shop and p.slug=i.product and i.order_id=$2',[shop,body.id]);
    await db.query('insert into audit(shop,actor,action,details) values($1,$2,$3,$4)',[shop,'مدیر',body.status==='cancelled'?'لغو سفارش':'تأیید سفارش',body.id]);
   });
   return json({ok:true});
  }
  return error('مسیر پیدا نشد.',404);
 }catch(cause){
  if(cause instanceof z.ZodError||cause instanceof SyntaxError)return error('اطلاعات واردشده معتبر نیست.',400);
  if(cause instanceof Refusal)return error(cause.message,409);
  console.error('Store request failed',cause.code||cause.name);
  return error('مشکلی در پردازش رخ داد. دوباره تلاش کن.',500);
 }
}
