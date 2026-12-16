export function asset(id:number){
  if(!Number.isInteger(id)||id<1||id>6) return;
  const url=process.env['PRODUCT_'+id+'_URL'];
  if(url?.startsWith('https://')) return url;
}
export function available(id:number){
  return Boolean(asset(id)&&process.env.RAZORPAY_KEY_ID&&process.env.RAZORPAY_KEY_SECRET);
}
