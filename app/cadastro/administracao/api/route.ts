import {portalRuntime} from "@/lib/portal/runtime.mjs";
import {portalGet,portalPost,unavailable} from "@/lib/portal/http.mjs";
import {parseRegistration} from "@/lib/cadastro/schema";
import {smallJson} from "@/lib/cadastro/server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){try{return await portalGet(request,portalRuntime(parseRegistration));}catch{return unavailable();}}
export async function POST(request:Request){try{return await portalPost(request,portalRuntime(parseRegistration),smallJson);}catch{return unavailable();}}
