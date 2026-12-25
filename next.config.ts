import type { NextConfig } from "next";
const secureHeaders=[
 {key:"Cache-Control",value:"private, no-store, max-age=0"},
 {key:"X-Robots-Tag",value:"noindex, nofollow"},
 {key:"Referrer-Policy",value:"no-referrer"},
 {key:"X-Content-Type-Options",value:"nosniff"},
 {key:"Content-Security-Policy",value:"default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-src https://challenges.cloudflare.com; frame-ancestors 'none'; form-action 'self'; base-uri 'none'; object-src 'none'"}
];
const nextConfig: NextConfig={
 async headers(){return [{source:"/cadastro/:path*",headers:secureHeaders},{source:"/api/cadastro/:path*",headers:secureHeaders}];},
 experimental:{turbopackPluginRuntimeStrategy:"workerThreads"}
};
export default nextConfig;
