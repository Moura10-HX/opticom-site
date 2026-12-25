import {createHomologationHandler} from "@/lib/cadastro/turnstile-homologation";
import {result} from "@/lib/cadastro/server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const handle=createHomologationHandler();
export const POST=(request:Request)=>handle(request);
export const GET=()=>result({status:"unavailable"},404);
export const HEAD=()=>new Response(null,{status:404,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"}});
export const OPTIONS=()=>result({status:"unavailable"},404);
