import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Search} from 'lucide-react';
import {GlobalHeader,Footer} from '@/app/layout';
import {ProductCard,SectionTitle} from '@/components/cards';
import {MarketBoard} from '@/components/market-board';
import {listProducts,listShops} from '@/lib/data';
import {rates} from '@/lib/rates';
import {categories,numeral,quote} from '@/lib/model';
export async function generateMetadata({params,searchParams}){
 const {category=[]}=await params; const filters=await searchParams;
 return {title:categories[category[0]]?.name||'بازار طلا و جواهر',alternates:{canonical:category[0]?'/market/'+category[0]:'/market'},robots:(filters.q||filters.shop||filters.sort)?{index:false,follow:true}:undefined};
}
export default async function Market({params,searchParams}){
 const {category=[]}=await params;
 if(category.length>1||(category[0]&&!Object.hasOwn(categories,category[0])))notFound();
 const filters=await searchParams;
 const find=typeof filters.q==='string'?filters.q.trim().slice(0,70):'';
 const shop=typeof filters.shop==='string'&&/^[a-z0-9-]{1,65}$/.test(filters.shop)?filters.shop:'';
 const [items,shops,snapshot]=await Promise.all([listProducts({category:category[0],shop:shop||null,search:find||null}),listShops(),rates()]);
 const sort=filters.sort==='low'||filters.sort==='high'?filters.sort:'';
 if(sort&&snapshot.market.items.gram18){const price=(item)=>quote(snapshot,{...item,region:'tehran'}).total;items.sort((first,second)=>(sort==='low'?1:-1)*(price(first)-price(second)));}
 const action=category[0]?'/market/'+category[0]:'/market';
 return <><GlobalHeader/><main className="shell inner"><span className="eyebrow gold">بازار مرکزی گوهربازار</span><h1>{categories[category[0]]?.name||'بازار طلا و جواهر'}</h1><p className="subtle">زیورهای فروشگاه‌های مستقل را کنار هم ببین؛ برای خرید مستقیم وارد ویترین هر فروشگاه شو.</p><MarketBoard snapshot={snapshot} heading="قیمت‌های بازار"/>
 <div className="filter-chips"><Link className={!category[0]?'selected':''} href="/market">همهٔ قطعه‌ها</Link>{Object.entries(categories).map(([key,info])=><Link className={category[0]===key?'selected':''} href={'/market/'+key} key={key}>{info.name}</Link>)}</div>
 <form action={action} className="filter-form"><label><Search size={19}/><input aria-label="جست‌وجوی محصول" name="q" defaultValue={find} placeholder="جست‌وجوی قطعه…"/></label><select aria-label="فروشگاه" name="shop" defaultValue={shop}><option value="">همه فروشگاه‌ها</option>{shops.map(item=><option value={item.slug} key={item.slug}>{item.name}</option>)}</select><select aria-label="مرتب‌سازی" name="sort" defaultValue={sort}><option value="">منتخب بازار</option><option value="low">ارزان‌ترین</option><option value="high">گران‌ترین</option></select><button className="primary">اعمال فیلتر</button></form>
 <SectionTitle label={numeral(items.length)+' قطعه'} title={find?'نتیجهٔ جست‌وجو':'ویترین بازار'}/>{items.length?<div className="product-grid">{items.map(product=><ProductCard key={product.shop+product.slug} product={product} snapshot={snapshot}/>)}</div>:<div className="empty">قطعه‌ای با این فیلترها پیدا نشد. <Link href="/market">مشاهدهٔ همه</Link></div>}</main><Footer/></>;
}
