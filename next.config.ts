import type { NextConfig } from "next";
const nextConfig: NextConfig = {
 images:{unoptimized:true},poweredByHeader:false,
 async headers(){return [{source:"/:path*",headers:[
 {key:"X-Content-Type-Options",value:"nosniff"},
 {key:"X-Frame-Options",value:"DENY"},
 {key:"Referrer-Policy",value:"no-referrer"},
 {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=(), on-device-speech-recognition=()"},
 {key:"Content-Security-Policy",value:"frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'"},
 {key:"X-Robots-Tag",value:"noindex, nofollow"}
 ]},
 // Only the staff tools may ask for a camera or microphone. Customer pages cannot.
 {source:"/admin/:path*",headers:[{key:"Permissions-Policy",value:"camera=(self), microphone=(self), geolocation=(), on-device-speech-recognition=(self)"}]}]},
 async redirects(){return [{source:"/admin/demo",destination:"/admin/orders",permanent:false},{source:"/reports",destination:"/admin/reports",permanent:false}]}
};
export default nextConfig;
