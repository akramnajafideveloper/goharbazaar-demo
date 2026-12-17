import {notFound} from 'next/navigation';
import {ChevronLeft, Gem, MoveLeft} from 'lucide-react';
import {getProduct,getShop} from '@/lib/data';
import {rates} from '@/lib/rates';
import {art,categories,money,numeral,quote,rateTime} from '@/lib/model';
import {site,canonical,shopHref} from '@/lib/hosts';
import {StoreHeader,Footer} from '@/app/layout';
import {Picture} from '@/components/cards';
import {AddToCart} from '@/components/cart';
import {MarketCredit} from '@/components/market-board';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){
 const {shop,product}=await params;const item=await getProduct(shop,product);
 if(!item)return {};
 return {title:item.name,description:item.description,alternates:{canonical:canonical(shopHref(shop,'/p/'+product))},openGraph:{images:[canonical(art(item.image))]}};
}
export default async function Product({params}){
 const {shop,product}=await params;
 const [record,item,snapshot]=await Promise.all([getShop(shop),getProduct(shop,product),rates()]);
 if(!record||!item)notFound();
 const href=shopHref(shop),price=quote(snapshot,{...item,region:'tehran'});
 const schema={'@context':'https://schema.org','@type':'Product',name:item.name,description:item.description,image:canonical(art(item.image)),sku:shop+'-'+product,brand:{'@type':'Brand',name:record.name},...(price?{offers:{'@type':'Offer',price:price.total*10,priceCurrency:'IRR',availability:'https://schema.org/'+(item.stock?'InStock':'OutOfStock'),url:canonical(shopHref(shop,'/p/'+product))}}:{})};
 return <><StoreHeader shop={record} href={href}/><main className="shell inner">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>
 <div className="crumbs"><a href={site()+'/market'}>بازار طلا</a><ChevronLeft size={15}/><a href={href}>{record.name}</a><ChevronLeft size={15}/>{item.name}</div>
 <div className="detail"><div className="detail-art"><Picture image={item.image} alt={item.name} priority sizes="(max-width: 800px) 100vw, 45vw"/></div><div className="detail-copy"><span className="eyebrow gold"><Gem size={18}/>{categories[item.category]?.name}  /  {record.name}</span><h1>{item.name}</h1><p className="subtle">{item.description}</p><div className="specs"><div><small>عیار</small>{numeral(item.karat)}</div><div><small>وزن</small>{numeral(item.weight,2)} گرم</div><div><small>اجرت</small>{numeral(item.labor)}٪</div><div><small>موجودی</small>{numeral(item.stock)} عدد</div></div>
 {price?<><details className="quote-details"><summary>ریز برآورد قیمت <strong>{money(price.total)}</strong></summary><dl><div><dt>نرخ خام هر گرم</dt><dd>{money(price.perGram)}</dd></div><div><dt>ارزش طلای خام قطعه</dt><dd>{money(price.metal)}</dd></div><div><dt>اجرت ساخت</dt><dd>{money(price.work)}</dd></div><div><dt>سود نمونه</dt><dd>{money(price.margin)}</dd></div><div><dt>مالیات نمونه</dt><dd>{money(price.levy)}</dd></div></dl><p><MarketCredit/> · {rateTime(price.basis.at)}{price.basis.mode==='last'?' · آخرین نرخ در دسترس':''}</p></details><AddToCart shop={shop} product={item.slug} stock={item.stock} href={href}/></>:<p className="empty">قیمت بازار در دسترس نیست؛ کمی بعد برگرد.</p>}<a className="text-link" href={href}>ویترین {record.name}<MoveLeft size={19}/></a></div></div></main><Footer/></>;
}
