import {GlobalHeader,Footer} from '@/app/layout';
import {HouseCard} from '@/components/cards';
import {listShops} from '@/lib/data';
import {shopHref} from '@/lib/hosts';
import {MoveLeft} from 'lucide-react';
export const dynamic='force-dynamic';
export const metadata={title:'میز فروشگاه',robots:{index:false,follow:true}};
export default async function Studio(){
 const shops=await listShops();
 return <><GlobalHeader/><main className="shell inner"><span className="eyebrow gold">مدیریت فروشگاه‌ها</span><h1>پنل‌های مستقل فروشندگان</h1><p className="subtle">ویترین، موجودی، مشتریان و سفارش‌های هر فروشگاه در پنل خودش مدیریت می‌شوند.</p><div className="house-grid">{shops.map((shop,index)=><section key={shop.slug}><HouseCard shop={shop} index={index}/><a className="outline studio-link" href={shopHref(shop.slug,'/manage')}>پنل {shop.name} <MoveLeft size={17}/></a></section>)}</div></main><Footer/></>;
}
