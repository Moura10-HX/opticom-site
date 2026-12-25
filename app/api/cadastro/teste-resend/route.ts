import {createCommissioningHandler} from "@/lib/cadastro/commissioning";
import {result} from "@/lib/cadastro/server";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const handle=createCommissioningHandler();
export async function POST(request:Request){return handle(request);}
export function GET(){return result({status:"unavailable"},404);}
export function HEAD(){return new Response(null,{status:404,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});}
export function OPTIONS(){return result({status:"unavailable"},404);}
