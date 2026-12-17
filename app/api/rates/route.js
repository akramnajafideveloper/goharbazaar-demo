import {NextResponse} from 'next/server';
import {rates} from '@/lib/rates';
import {regions,quote} from '@/lib/model';
export async function GET(request){
 const p=request.nextUrl.searchParams;
 const region=p.get('region')||'tehran';
 const weight=Number(p.get('weight')??1),karat=Number(p.get('karat')??18),labor=Number(p.get('labor')??15);
 if(!Object.hasOwn(regions,region)||!(weight>=.01 && weight<=1000)||!Number.isInteger(karat)||karat<8||karat>24||!(labor>=0&&labor<=100))return NextResponse.json({error:'Invalid quote parameters'},{status:400});
 const snapshot=await rates({force:p.get('refresh')==='1'});
 return NextResponse.json({snapshot,quote:quote(snapshot,{region,weight,karat,labor}),currency:regions[region].iso},{headers:{'Cache-Control':'no-store'}});
}
