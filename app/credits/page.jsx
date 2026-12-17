import {GlobalHeader,Footer} from '../layout';
import Image from 'next/image';
export const metadata={title:'منابع تصاویر'};
const works=[
 ['cuff','دستبند تابان','Bangle (2009.84)','https://www.clevelandart.org/art/2009.84'],
 ['heritage','پایانهٔ دستبند با نقش بز کوهی','Ibex Bracelet Terminal (1985.181)','https://www.clevelandart.org/art/1985.181']
];
export default function Credits(){return <><GlobalHeader/><main className="shell inner"><span className="eyebrow gold">IMAGE CREDITS</span><h1>از آرشیو هنر</h1><p className="subtle">دو عکس از مجموعهٔ آزاد موزهٔ هنر کلیولند با مجوز CC0. تصویر مجموعهٔ زمرد و چهار تصویر دیگر ویترین با ابزار تولید تصویر ساخته شده‌اند.</p><div className="house-grid">{works.map(([key,label,source,url])=><article className="product-card" key={key}><div className="product-media"><Image fill src={'/art/'+key+'.webp'} alt={label} sizes="(max-width: 600px) 92vw, 400px"/></div><div className="product-body"><h3>{label}</h3><a className="text-link" href={url}>{source}</a></div></article>)}</div></main><Footer/></>;}
