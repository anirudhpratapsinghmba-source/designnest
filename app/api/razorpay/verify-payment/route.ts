import {createHmac,timingSafeEqual} from 'node:crypto';
import Razorpay from 'razorpay';
import {asset} from '../assets';

export async function POST(request:Request){
 const key_id=process.env.RAZORPAY_KEY_ID,key_secret=process.env.RAZORPAY_KEY_SECRET;
 if(!key_id||!key_secret) return Response.json({verified:false},{status:503});
 const invalid=()=>Response.json({verified:false},{status:400});
 try{
  const {razorpay_order_id:o,razorpay_payment_id:p,razorpay_signature:s,download}=await request.json();
  if(typeof o!=='string'||typeof p!=='string'||typeof s!=='string'||!/^order_[a-zA-Z0-9]+$/.test(o)||!/^pay_[a-zA-Z0-9]+$/.test(p)||!/^[a-f0-9]{64}$/.test(s))return invalid();
  const expected=createHmac('sha256',key_secret).update(o+'|'+p).digest();
  if(!timingSafeEqual(expected,Buffer.from(s,'hex'))) return invalid();
  const client=new Razorpay({key_id,key_secret});
  const [order,payment]=await Promise.all([client.orders.fetch(o),client.payments.fetch(p)]);
  const notes=order.notes as Record<string,string>;
  if(notes?.source!=='DesignNest'||payment.order_id!==o||payment.status!=='captured'||Number(payment.amount_refunded)>0||order.status!=='paid'||payment.currency!=='INR'||Number(payment.amount)!==Number(order.amount)) return invalid();
  const ids=notes.product_ids.split(',').map(Number);
  if(download===undefined)return Response.json({verified:true,ids});
  const url=asset(download);
  if(!ids.includes(download)||!url)return invalid();
  const file=await fetch(url,{cache:'no-store'});
  if(!file.ok||file.headers.get('content-type')?.includes('text/html'))throw Error();
  return new Response(file.body,{headers:{'Content-Disposition':'attachment; filename="DesignNest-'+download+'.zip"','Content-Type':'application/zip','Cache-Control':'private, no-store'}});
 }catch{return Response.json({verified:false},{status:502});}
}
