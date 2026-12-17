import './style.css';
import Link from 'next/link';
import {ArrowUpLeft, ChartNoAxesCombined, Gem, Store} from 'lucide-react';
import {site} from '@/lib/hosts';
import {MarketCredit} from '@/components/market-board';
export const metadata={metadataBase:new URL(site()),title:{default:'گوهربازار | بازار طلا و جواهر',template:'%s | گوهربازار'},description:'بازار مرکزی طلا و جواهر، ویترین فروشگاه‌های مستقل و قیمت‌گذاری منطقه‌ای.'};
export function Brand(){return <Link className="brand" href={site()} aria-label="گوهربازار، خانه"><span className="brand-icon"><Gem size={21} strokeWidth={1.35}/></span><span>گوهربازار<small>GOHAR BAZAAR</small></span></Link>;}
export function GlobalHeader(){return <header className="top"><div className="shell top-inner"><Brand/><nav aria-label="اصلی"><Link href="/">خانه</Link><Link href="/market">بازار طلا</Link><Link href="/#houses">فروشگاه‌ها</Link><Link href="/rates">دیده‌بان قیمت</Link></nav><Link className="outline top-action" href="/studio"><Store size={16}/> پنل فروشگاه <ArrowUpLeft size={15}/></Link></div></header>;}
export function StoreHeader({shop,href}){return <header className="top"><div className="shell top-inner"><Link href={href} className="brand"><span className="brand-icon"><Gem size={21}/></span><span>{shop.name}<small>{shop.latin}</small></span></Link><nav aria-label="فروشگاه"><a href={href}>ویترین</a><a href={site()+'/market'}>بازگشت به بازار مرکزی</a></nav><div className="store-actions"><a className="outline top-action" href={href+'/manage'}>پنل</a><a className="outline top-action" href={href+'/cart'}>سبد خرید</a></div></div></header>;}
export function Footer(){return <footer className="footer"><div className="shell foot-inner"><Brand/><MarketCredit/><Link href={site()+'/rates'}><ChartNoAxesCombined size={17}/> دیده‌بان قیمت</Link><Link href={site()+'/credits'}>منابع تصاویر</Link></div></footer>;}
export default function RootLayout({children}){return <html lang="fa" dir="rtl"><body>{children}</body></html>;}
