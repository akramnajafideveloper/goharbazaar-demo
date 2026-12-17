import pg from 'pg';
export const pool = new pg.Pool({connectionString:process.env.DATABASE_URL,max:12,connectionTimeoutMillis:4500});
pool.on('error',()=>console.error('Idle PostgreSQL connection error'));
export const query = (...args)=>pool.query(...args);
export async function tenant(shop, fn) {
 const conn = await pool.connect();
 try{
  await conn.query('BEGIN');
  await conn.query("SELECT set_config('zarava.tenant',$1,true)",[shop]);
  const result=await fn(conn);
  await conn.query('COMMIT');
  return result;
 } catch(error){
  await conn.query('ROLLBACK').catch(()=>{});
  throw error;
 } finally {conn.release();}
}
const shopFields='slug,name,latin,city,subtitle,bio,accent,cover';
export const listShops=async()=> (await query('select '+shopFields+' from shops where enabled order by slug')).rows;
export const getShop=async(slug)=> (await query('select '+shopFields+' from shops where enabled and slug=$1',[slug])).rows[0];
const productSelect='select p.*,s.name as shop_name,s.city,s.accent from products p join shops s on s.slug=p.shop where p.visible and s.enabled';
export async function listProducts({shop=null,category=null,search=null}={}){
 return (await query(productSelect+" and ($1::text is null or p.shop=$1) and ($2::text is null or p.category=$2) and ($3::text is null or strpos(p.name,$3)>0) order by p.featured desc,p.name limit 100",[shop,category,search])).rows;
}
export const getProduct=async(shop,slug)=> (await query(productSelect+' and p.shop=$1 and p.slug=$2',[shop,slug])).rows[0];
