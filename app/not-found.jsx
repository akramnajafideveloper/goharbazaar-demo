import Link from 'next/link';
import {GlobalHeader,Footer} from './layout';
export default function NotFound(){return <><GlobalHeader/><main className="shell inner"><span className="eyebrow gold">۴۰۴</span><h1>این صفحه پیدا نشد</h1><Link className="primary" href="/market">بازگشت به بازار</Link></main><Footer/></>;}
