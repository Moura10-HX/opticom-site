import type { Metadata } from "next";
import { CookiePolicy } from "@/components/cookies/CookiePolicy";
export const metadata: Metadata = { title: "Política de cookies", alternates: { canonical: "/politica-de-cookies", languages: {"pt-BR":"/politica-de-cookies",es:"/es/politica-de-cookies","x-default":"/politica-de-cookies"} } };
export default function Page(){return <CookiePolicy locale="pt-BR"/>;}
