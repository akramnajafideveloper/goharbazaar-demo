import pg from 'pg';
import {randomBytes,scryptSync} from 'node:crypto';
const [slug,name,latin,city]=process.argv.slice(2);
const password=process.env.NEW_SHOP_PASSWORD||'';
if(!slug||!/^[a-z0-9-]{1,65}$/.test(slug)||!name||!latin||!city||password.length<12){
 console.error('Usage: NEW_SHOP_PASSWORD must be set; shop:add -- slug name latin city');
 process.exit(1);
}
const db=new pg.Client({connectionString:process.env.DATABASE_URL});
const salt=randomBytes(16).toString('hex');
await db.connect();
try {
 await db.query('insert into shops(slug,name,latin,city,subtitle,bio,accent,cover,password_hash) values($1,$2,$3,$4,$5,$6,$7,$8,$9)',[slug,name,latin,city,'خانهٔ جواهر','به ویترین '+name+' خوش آمدید.','#e2b777','hero',salt+':'+scryptSync(password,salt,64).toString('hex')]);
 console.log('Store provisioned: '+slug);
}finally{await db.end();}
