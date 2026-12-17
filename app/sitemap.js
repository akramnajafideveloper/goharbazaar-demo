import {listProducts,listShops} from '@/lib/data';
import {canonical,shopHref} from '@/lib/hosts';
import {categories} from '@/lib/model';
export const dynamic='force-dynamic';
export default async function sitemap(){
 const [shops,products]=await Promise.all([listShops(),listProducts()]);
 return ['/', '/market','/rates',...Object.keys(categories).map(key=>'/market/'+key),...shops.map(shop=>shopHref(shop.slug)),...products.map(item=>shopHref(item.shop,'/p/'+item.slug))].filter(href=>href.startsWith('/')).map(href=>({url:canonical(href)}));
}
