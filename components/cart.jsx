'use client';
import {useEffect,useState} from 'react';
import {Bag} from './icons';
import {Check,ChevronLeft,Minus,Plus,Trash2} from 'lucide-react';
import {digits,money,numeral} from '@/lib/model';
const namespace=(shop)=>'zarava-cart-'+shop;
function load(shop){try{return JSON.parse(localStorage.getItem(namespace(shop))||'{}')||{};}catch{return {};}}
function save(shop,value){localStorage.setItem(namespace(shop),JSON.stringify(value));}
export function AddToCart({shop,product,stock,href}){
 const [added,mark]=useState(false);
 return <div className="cart-actions"><button className="primary" disabled={!stock} onClick={()=>{const bag=load(shop);bag[product]=Math.min((Number(bag[product])||0)+1,stock,10);save(shop,bag);mark(true);}}>{added?<Check size={19}/>:<Bag size={19}/>} {stock?added?'به سبد اضافه شد':'افزودن به سبد خرید':'ناموجود'}</button>{added&&<a className="outline" href={href+'/cart'}>رفتن به سبد <ChevronLeft size={17}/></a>}</div>;
}
export function Cart({shop,href,products}){
 const [bag,setBag]=useState(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[result,setResult]=useState(null);
 useEffect(()=>{setBag(load(shop));},[shop]);
 if(bag===null)return <div className="empty">در حال خواندن سبد…</div>;
 if(result)return <div className="confirmation panel"><span className="round"><Check size={22}/></span><h2>سفارش ثبت شد</h2><p>برای بررسی به فروشگاه ارسال شد. پرداختی انجام نشده است.</p><div className="receipt" dir="ltr">{result.id}</div><p>{money(result.total)}</p><a className="outline" href={href+'/manage'}>مشاهده در پنل فروشگاه</a><a className="text-link" href={href}>بازگشت به ویترین</a></div>;
 const lines=products.filter(item=>Number(bag[item.slug])>0).map(item=>({...item,quantity:Number(bag[item.slug])}));
 const noPrice=lines.some(item=>item.price===null);
 const invalid=noPrice||lines.some(item=>item.quantity>item.stock||item.quantity>10||!Number.isInteger(item.quantity));
 const total=noPrice?null:lines.reduce((sum,item)=>sum+item.price*item.quantity,0);
 function change(slug,quantity){const next={...bag};if(quantity<=0)delete next[slug];else next[slug]=quantity;setBag(next);save(shop,next);}
 async function submit(event){
  event.preventDefault();const data=new FormData(event.currentTarget);setBusy(true);setNotice('');
  try{
   const response=await fetch('/api/store/'+shop+'/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),phone:digits(data.get('phone')),expected:total,items:lines.map(({slug,quantity})=>({slug,quantity}))})});
   const payload=await response.json();if(!response.ok)throw new Error(payload.error);
   save(shop,{});setBag({});setResult(payload);
  }catch(cause){setNotice(cause.message||'ثبت سفارش ممکن نشد.');}finally{setBusy(false);}
 }
 return !lines.length?<div className="empty"><Bag size={25}/> سبد خرید خالی است. <a href={href}>بازگشت به ویترین</a></div>:<div className="commerce-grid"><section className="panel"><h2>قطعه‌های انتخابی</h2>{lines.map(item=><div className="line-item" key={item.slug}><div><a href={href+'/p/'+item.slug}>{item.name}</a><small>{money(item.price)} / عدد {item.quantity>item.stock?' · موجودی کافی نیست':''}</small></div><div className="counter"><button aria-label="افزایش تعداد" disabled={item.quantity>=Math.min(item.stock,10)} onClick={()=>change(item.slug,item.quantity+1)}><Plus size={16}/></button>{numeral(item.quantity)}<button aria-label="کاهش تعداد" onClick={()=>change(item.slug,item.quantity-1)}><Minus size={16}/></button><button aria-label="حذف" onClick={()=>change(item.slug,0)}><Trash2 size={16}/></button></div></div>)}</section>
 <form onSubmit={submit} className="panel stack"><h2>جزئیات سفارش</h2><label>نام مشتری<input name="name" minLength={2} maxLength={80} required placeholder="مثلاً مشتری زرآوا"/></label><label>شماره تماس<input name="phone" type="tel" inputMode="tel" minLength={11} maxLength={11} required dir="ltr" placeholder="09120000000"/></label><div className="total"><span>جمع سفارش</span><strong>{money(total)}</strong></div><p className="subtle">سفارش برای بررسی ثبت می‌شود؛ پرداخت در این مرحله انجام نمی‌شود.</p>{notice&&<p role="alert" className="notice">{notice}</p>}<button className="primary" disabled={busy||invalid}>{busy?'در حال ثبت…':'ثبت سفارش'}</button></form></div>;
}
