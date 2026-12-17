import {notFound} from 'next/navigation';
import {getShop,listProducts} from '@/lib/data';
import {shopHref} from '@/lib/hosts';
import {quote} from '@/lib/model';
import {rates} from '@/lib/rates';
import {StoreHeader,Footer} from '@/app/layout';
import {Cart} from '@/components/cart';
export const dynamic='force-dynamic';
export const metadata={title:'سبد خرید',robots:{index:false,follow:false}};
export default async function CartPage({params}){
 const {shop}=await params;const [record,products,snapshot]=await Promise.all([getShop(shop),listProducts({shop}),rates()]);
 if(!record)notFound();
 const href=shopHref(shop);
 return <><StoreHeader shop={record} href={href}/><main className="shell inner"><span className="eyebrow gold">{record.latin} / SHOPPING BAG</span><h1>سبد خرید {record.name}</h1><Cart shop={shop} href={href} products={products.map(item=>({slug:item.slug,name:item.name,stock:item.stock,price:quote(snapshot,{...item,region:'tehran'})?.total??null}))}/></main><Footer/></>;
}
