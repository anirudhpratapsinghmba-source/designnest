import {available} from '../assets';
export const dynamic='force-dynamic';
export function GET(){
 return Response.json([1,2,3,4,5,6].filter(available),{headers:{'Cache-Control':'no-store'}});
}
