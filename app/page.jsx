import Link from 'next/link';
import {ArrowUpLeft, Compass, Gem, Layers3, MoveLeft, ScanLine, Sparkles} from 'lucide-react';
import {GlobalHeader,Footer} from './layout';
import {HouseCard,Picture,ProductCard,SectionTitle} from '@/components/cards';
import {listProducts,listShops} from '@/lib/data';
import {rates} from '@/lib/rates';
import {categories,numeral} from '@/lib/model';
import {shopHref} from '@/lib/hosts';
import {MarketBoard} from '@/components/market-board';
export const dynamic='force-dynamic';
export const metadata={alternates:{canonical:'/'}};
export default async function Home(){
 const [shops,products,snapshot]=await Promise.all([listShops(),listProducts(),rates()]);
 return <><GlobalHeader/><main>
 <section className="shell hero marketplace-hero"><div className="hero-copy"><span className="eyebrow gold hero-kicker"><i/> مارکت‌پلیس تخصصی طلا و جواهر</span><h1>بازار طلا،<br/><em>ویترین‌های مستقل</em></h1><p>قطعه‌های فروشگاه‌ها را در یک بازار مقایسه کن و برای مشاهدهٔ جزئیات و خرید، مستقیم به ویترین فروشنده برو.</p><div className="hero-actions"><Link className="primary" href="/market">دیدن همهٔ محصولات <MoveLeft size={20}/></Link><Link className="outline" href="#houses">{numeral(shops.length)} فروشگاه مستقل</Link></div><MarketBoard snapshot={snapshot} heading="نبض بازار" compact/></div>
 <div className="hero-art"><div className="hero-photo"><Picture image="hero" alt="انگشتر طلایی با نگین زمرد روی سنگ تیره" priority sizes="(max-width: 800px) 100vw, 55vw"/></div><div className="art-corner corner-top"/><div className="art-corner corner-bottom"/><span className="edition" dir="ltr"><Sparkles size={12}/> THE EMERALD EDIT</span><a className="art-cta" href={shopHref('nia','/p/emerald-signature')}><span><small>ویترین نیا جواهر</small>انگشتر زمرد امضا</span><span className="round"><ArrowUpLeft size={22}/></span></a></div></section>
 <div className="ribbon"><div className="shell ribbon-inner"><span><Gem/> مصنوعات طلا و جواهر</span><span><Layers3/> ویترین‌های مستقل</span><span><ScanLine/> جزئیات روشن قیمت</span><span><Compass/> دیده‌بان چندمنطقه‌ای</span></div></div>
 <section className="shell contents"><SectionTitle label="01  /  THE COLLECTIONS" title="طلا را به شیوهٔ خودت کشف کن" href="/market" link="همهٔ قطعه‌ها"/><div className="category-grid">{Object.entries(categories).map(([key,info])=><Link href={'/market/'+key} className="category" key={key}><Picture image={info.image}/><span className="category-no">{info.number}</span><div><h3>{info.name}</h3><span className="round mini"><ArrowUpLeft size={17}/></span></div></Link>)}</div></section>
 <section className="shell contents" id="houses"><SectionTitle label="خرید از خود فروشنده" title="ویترین‌های مستقل" href="/studio" link="پنل فروشگاه‌ها"/><div className="house-grid">{shops.map((shop,index)=><HouseCard key={shop.slug} shop={shop} index={index}/>)}</div></section>
 <section className="shell contents picks"><SectionTitle label="منتخب بازار" title="قطعه‌هایی از فروشگاه‌ها" href="/market" link="ویترین کامل"/><div className="product-grid">{products.slice(0,4).map(product=><ProductCard key={product.shop+product.slug} product={product} snapshot={snapshot}/>)}</div></section>
 <section className="shell contents rates-banner"><div><span className="eyebrow mint">قیمت‌گذاری منطقه‌ای</span><h2>تهران، دبی و برلین</h2><p>وزن، عیار و اجرت را تغییر بده و برآورد یک قطعه را در سه بازار مقایسه کن.</p></div><Link className="outline" href="/rates#compare">مقایسهٔ بازارها <MoveLeft size={19}/></Link></section>
 </main><Footer/></>;
}
