import {createHmac,scryptSync,timingSafeEqual} from 'node:crypto';
const name=(shop)=>'zarava_'+shop;
const lifetime=3*3600;
function sign(message){
 const secret=process.env.SESSION_SECRET;
 if(!secret||secret.length<32)throw new Error('Missing SESSION_SECRET');
 return createHmac('sha256',secret).update(message).digest('hex');
}
function same(first,second){ const a=Buffer.from(first),b=Buffer.from(second);return a.length===b.length&&timingSafeEqual(a,b); }
export function passwordMatches(input,encoded){
 const [salt,hash]=encoded.split(':');
 return same(scryptSync(input,salt,64).toString('hex'),hash);
}
export function session(jar,shop){
 const token=jar.get(name(shop))?.value;
 if(!token)return false;
 const [expires,signature]=token.split('.');
 return /^\d{10}$/.test(expires)&&Number(expires)>Date.now()/1000&&typeof signature==='string'&&same(signature,sign(shop+':'+expires));
}
export function setSession(response,shop,request,on){
 const expires=Math.floor(Date.now()/1000)+lifetime;
 response.cookies.set(name(shop),on?expires+'.'+sign(shop+':'+expires):'',{
  httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='1'||request.nextUrl.protocol==='https:',
  path:'/',maxAge:on?lifetime:0
 });
}
const attempts=new Map();
export function admit(key,limit){
 const now=Date.now();const until=now+60_000;
 if(attempts.size>2000)for(const [entry,record] of attempts)if(record.until<now)attempts.delete(entry);
 if(attempts.size>3000&&!attempts.has(key))return false;
 const record=attempts.get(key);
 if(!record||record.until<now){attempts.set(key,{until,count:1});return true;}
 return ++record.count<=limit;
}
