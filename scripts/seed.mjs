import pg from 'pg';
import { randomBytes, scryptSync } from 'node:crypto';
import { readFile } from 'node:fs/promises';
const db = new pg.Client({connectionString:process.env.DATABASE_URL});
const shops = [
 ['ava','آوا گلد','AVA GOLD','تهران','ظرافت معاصر','زیورهایی با خطوط نرم و جزئیات دقیق؛ برای لحظه‌هایی که دوست داری ماندگار شوند.','#e2b777','noor'],
 ['nia','نیا جواهر','NIA JOAILLERIE','اصفهان','روایت سنگ و طلا','طلاهای خوش‌ساخت و سنگ‌هایی با رنگ عمیق، الهام‌گرفته از هنر ایران.','#78baa9','hero'],
 ['vida','ویدا آتلیه','VIDA ATELIER','شیراز','فرم‌های مینیمال','فرم‌های ساده و بازیگوش برای استفاده هر روز؛ به‌تنهایی یا در کنار زیورهای محبوبت.','#d9a98f','halo']
];
const products = [
 ['nia','emerald-signature','انگشتر زمرد امضا','rings',3.8,18,16,7,'hero',4],
 ['ava','noor-chain','گردنبند نور','necklaces',2.1,18,13,8,'noor',3],
 ['vida','halo-hoops','گوشواره هاله','earrings',1.75,18,14,6,'halo',2],
 ['ava','woven-gold','دستبند بافت زر','bracelets',4.35,18,12,5,'woven',1],
 ['nia','nocturne','گردنبند شب‌آوا','necklaces',3.1,18,15,6,'nocturne',0],
 ['vida','tala-cuff','دستبند تابان','bracelets',2.4,18,16,5,'cuff',0]
];
await db.connect();
try {
 await db.query(await readFile(new URL('../db/schema.sql',import.meta.url),'utf8'));
 if (process.env.APP_DB_PASSWORD) {
  const {rows:[{command}]}=await db.query("select format('CREATE ROLE zarava LOGIN NOSUPERUSER NOBYPASSRLS PASSWORD %L',$1::text) as command",[process.env.APP_DB_PASSWORD]);
  if (!(await db.query("select 1 from pg_roles where rolname='zarava'")).rowCount) await db.query(command);
  await db.query('GRANT USAGE ON SCHEMA public TO zarava; GRANT SELECT ON shops TO zarava; GRANT SELECT, INSERT, UPDATE ON products, customers, orders TO zarava; GRANT SELECT, INSERT ON order_items, audit TO zarava; GRANT USAGE ON SEQUENCE audit_id_seq TO zarava;');
 }
 for (const shop of shops) {
  const password = process.env['SHOP_PASSWORD_'+shop[0].toUpperCase()] || (process.env.DEMO_ACCESS==='1' ? randomBytes(24).toString('hex') : '');
  if (password.length < 12) throw new Error('Set a unique SHOP_PASSWORD for '+shop[0]);
  const salt = randomBytes(16).toString('hex');
  await db.query('insert into shops (slug,name,latin,city,subtitle,bio,accent,cover,password_hash) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict(slug) do nothing',[...shop,salt+':'+scryptSync(password,salt,64).toString('hex')]);
 }
 for (const [shop,slug,name,category,weight,karat,labor,stock,image,featured] of products) {
  await db.query('begin');
  await db.query("select set_config('zarava.tenant',$1,true)",[shop]);
  await db.query('insert into products(shop,slug,name,category,weight,karat,labor,stock,image,description,featured) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) on conflict(shop,slug) do nothing',[shop,slug,name,category,weight,karat,labor,stock,image,'زیوری از طلای ۱۸ عیار با پرداخت ظریف. جزئیات قیمت بر اساس وزن قطعه و اجرت فروشگاه محاسبه می‌شود.',featured]);
  await db.query('commit');
 }
 console.log('Zarava seeded.');
} finally { await db.end(); }
