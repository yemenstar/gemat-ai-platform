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
 ]},{source:"/translation",headers:[{key:"Permissions-Policy",value:"camera=(), microphone=(self), geolocation=(), on-device-speech-recognition=(self)"}]},{source:"/interviews",headers:[{key:"Permissions-Policy",value:"camera=(self), microphone=(self), geolocation=()"}]}]}
};
export default nextConfig;
