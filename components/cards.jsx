import Link from 'next/link';
import Image from 'next/image';
import {ArrowUpLeft, MoveLeft, Store} from 'lucide-react';
import {art,categories,money,numeral,quote} from '@/lib/model';
import {shopHref} from '@/lib/hosts';
export function Picture({image,alt='',priority=false,sizes='(max-width: 560px) 50vw, (max-width: 1000px) 33vw, 300px',className=''}) {
 return <Image src={art(image)} alt={alt} fill preload={priority} sizes={sizes} className={className}/>;
}
export function ProductCard({product,snapshot}){
 const category=categories[product.category];
 const href=shopHref(product.shop,'/p/'+product.slug);
 const price=quote(snapshot,{...product,region:'tehran'});
 return <article className="product-card"><a className="product-media" href={href} aria-label={product.name}><Picture image={product.image} alt={product.name}/><span className="product-type">{category?.name}</span></a><div className="product-body"><span className="eyebrow"><Store size={13}/> {product.shop_name}</span><h3><a href={href}>{product.name}</a></h3><div className="product-meta"><span>{numeral(product.karat)} عیار</span><span>{numeral(product.weight,2)} گرم</span></div><div className="price-line"><b>{price?money(price.total):'در انتظار نرخ بازار'}</b><a aria-label={'ورود به ویترین '+product.shop_name+'؛ '+product.name} className="round mini" href={href}><ArrowUpLeft size={17}/></a></div></div></article>;
}
export function HouseCard({shop,index}){
 return <a className="house" style={{'--shop-color':shop.accent}} href={shopHref(shop.slug)}><div className="house-image"><Picture image={shop.cover}/></div><span className="house-index">0{index+1}</span><div className="house-copy"><span>{shop.latin} / {shop.city}</span><h3>{shop.name}</h3><p>{shop.subtitle}</p></div><span className="round"><ArrowUpLeft size={21}/></span></a>;
}
export function SectionTitle({label,title,href,link}){
 return <div className="section-title"><div><span className="eyebrow gold">{label}</span><h2>{title}</h2></div>{href&&<Link className="text-link" href={href}>{link}<MoveLeft size={19}/></Link>}</div>;
}
