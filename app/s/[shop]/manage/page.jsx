import {cookies} from 'next/headers';
import {notFound} from 'next/navigation';
import {getShop} from '@/lib/data';
import {manageData} from '@/lib/orders';
import {session} from '@/lib/auth';
import {shopHref} from '@/lib/hosts';
import {StoreHeader,Footer} from '@/app/layout';
import {Admin,Login} from '@/components/admin';
export const metadata={title:'پنل مدیریت فروشگاه',robots:{index:false,follow:false}};
export default async function Manage({params}){
 const {shop}=await params;
 const record=await getShop(shop);
 if(!record)notFound();
 const href=shopHref(shop);
 const data=session(await cookies(),shop)?await manageData(shop):null;
 return <><StoreHeader shop={record} href={href}/><main className="shell inner"><span className="eyebrow gold">پنل فروشنده / {record.latin}</span><h1>پنل {record.name}</h1>{data?<Admin key={shop} shop={shop} data={data}/>:<Login shop={shop} showcase={process.env.DEMO_ACCESS==='1'}/>}</main><Footer/></>;
}
