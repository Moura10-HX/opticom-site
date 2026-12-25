import type {Metadata} from "next";
import {headers} from "next/headers";
import {notFound,redirect} from "next/navigation";
import {portalReady} from "@/lib/portal/runtime.mjs";
import {canonicalPortalRedirect} from "@/lib/portal/config.mjs";
import PortalPage from "./PortalPage";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Área restrita | Opticom",robots:{index:false,follow:false}};
export default async function AdministrationPage(){
 if(!portalReady())notFound();
 const h=await headers();
 const target=canonicalPortalRedirect(h.get("host"),h.get("x-forwarded-host"));
 if(target)redirect(target);
 return <PortalPage/>;
}
