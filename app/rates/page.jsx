import {Pricing} from '@/components/pricing';
import {GlobalHeader,Footer} from '@/app/layout';
import {rates} from '@/lib/rates';
export const dynamic='force-dynamic';
export const metadata={title:'دیده‌بان قیمت طلا',alternates:{canonical:'/rates'}};
export default async function Rates(){const snapshot=await rates();return <><GlobalHeader/><main className="shell inner"><span className="eyebrow mint">بازار ایران و جهان</span><h1>دیده‌بان طلا و سکه</h1><p className="subtle">همهٔ نرخ‌های دریافتی از طلاسنج، همراه با زمان به‌روزرسانی و ابزار مقایسهٔ منطقه‌ای.</p><Pricing initial={snapshot}/></main><Footer/></>;}
