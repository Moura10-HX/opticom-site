import type { NextConfig } from "next";

// Universal protections that do not break existing consent-gated external tags.
// Never use includeSubDomains/preload until every mail/legacy subdomain is reviewed.
const publicHeaders = [
  {key:"Strict-Transport-Security",value:"max-age=31536000"},
  {key:"X-Content-Type-Options",value:"nosniff"},
  {key:"X-Frame-Options",value:"DENY"},
  {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
  {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()"},
  {key:"X-DNS-Prefetch-Control",value:"off"},
  // GTM may contain configured external tags. Keep a conservative baseline on
  // public pages; form pages have their own restrictive allowlist below.
  {key:"Content-Security-Policy",value:"object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"},
];
const privateFormHeaders = [
  {key:"Cache-Control",value:"private, no-store, max-age=0"},
  {key:"Referrer-Policy",value:"no-referrer"},
  {key:"Content-Security-Policy",value:"default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-src https://challenges.cloudflare.com; frame-ancestors 'none'; form-action 'self'; base-uri 'none'; object-src 'none'"},
];
const apiHeaders = [
  {key:"Cache-Control",value:"private, no-store, max-age=0"},
  {key:"Referrer-Policy",value:"no-referrer"},
  {key:"X-Robots-Tag",value:"noindex, nofollow"},
];
const registrationHeaders = [...privateFormHeaders, {key:"X-Robots-Tag",value:"noindex, nofollow"}];
const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    // Last matching header takes precedence, preserving the registration
    // allowlist/no-store policy and extending it to Spanish and contact routes.
    return [
      {source:"/:path*",headers:publicHeaders},
      {source:"/api/:path*",headers:apiHeaders},
      {source:"/cadastro/:path*",headers:registrationHeaders},
      {source:"/es/cadastro/:path*",headers:registrationHeaders},
      {source:"/api/cadastro/:path*",headers:registrationHeaders},
      {source:"/contato/:path*",headers:privateFormHeaders},
      {source:"/es/contato/:path*",headers:privateFormHeaders},
      {source:"/trabalhe-conosco/:path*",headers:privateFormHeaders},
      {source:"/es/trabalhe-conosco/:path*",headers:privateFormHeaders},
    ];
  },
  experimental:{turbopackPluginRuntimeStrategy:"workerThreads"}
};
export default nextConfig;
