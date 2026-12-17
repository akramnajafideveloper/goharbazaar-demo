import {notFound} from 'next/navigation';
import {ArrowDownLeft, Gem, MapPin} from 'lucide-react';
import {getShop,listProducts} from '@/lib/data';
import {rates} from '@/lib/rates';
import {shopHref,canonical,site} from '@/lib/hosts';
import {StoreHeader,Footer} from '@/app/layout';
import {Picture,ProductCard,SectionTitle} from '@/components/cards';
import {MarketBoard} from '@/components/market-board';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){
 const {shop}=await params;const record=await getShop(shop);
 if(!record)return {};
 return {title:record.name,description:record.bio,alternates:{canonical:canonical(shopHref(shop))}};
}
export default async function Shop({params}){
 const {shop}=await params; const [record,items,snapshot]=await Promise.all([getShop(shop),listProducts({shop}),rates()]);
 if(!record)notFound();
 const href=shopHref(shop);
 return <div style={{'--shop-color':record.accent}}><StoreHeader shop={record} href={href}/><main className="shell inner"><div className="store-ticker"><MarketBoard snapshot={snapshot} heading="نرخ مرجع فروشگاه" href={site()+'/rates'}/></div><section className="store-cover"><Picture image={record.cover} alt="" priority sizes="90vw"/><div><div className="eyebrow"><Gem size={16}/>{record.latin}</div><h1>{record.name}</h1><p>{record.bio}</p><span className="soft-pill"><MapPin size={15}/>{record.city}</span><a className="soft-pill" href="#shop-products">دیدن مجموعه <ArrowDownLeft size={15}/></a></div></section>
 <section className="contents" id="shop-products"><SectionTitle label="THE HOUSE COLLECTION" title={'ویترین '+record.name}/><div className="product-grid">{items.map(product=><ProductCard key={product.slug} product={product} snapshot={snapshot}/>)}</div>{!items.length&&<p className="empty">هنوز قطعه‌ای در ویترین نیست.</p>}</section></main><Footer/></div>;
}
