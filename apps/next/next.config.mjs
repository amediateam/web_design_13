const securityHeaders=[
 {key:'X-Content-Type-Options',value:'nosniff'},
 {key:'X-Frame-Options',value:'DENY'},
 {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
 {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=(), payment=()'},
 {key:'X-Robots-Tag',value:'noindex, nofollow'},
 {key:'Content-Security-Policy',value:"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"}
];
export default {poweredByHeader:false,productionBrowserSourceMaps:false,devIndicators:false,turbopack:{root:new URL('.',import.meta.url).pathname},async headers(){return [{source:'/:path((?!_next/static/).*)',headers:securityHeaders},{source:'/_next/static/:path*',headers:securityHeaders.filter(h=>h.key==='X-Content-Type-Options')}]}};
