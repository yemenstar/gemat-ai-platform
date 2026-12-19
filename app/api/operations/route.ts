import {NextRequest,NextResponse} from "next/server";
import {adminReady,allowedAdmin,authClient,body,countries,db,dbReady,hash,isOriginAllowed,liveReady,normalizedOffer,publicOffers,rate,reference,stages} from "../../../lib/operations";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const cookie="gemat_staff";
const json=(x:unknown,status=200)=>NextResponse.json(x,{status,headers:{"Cache-Control":"no-store"}});
const fail=(code:string,status:number)=>json({error:code},status);
async function staff(req:NextRequest){
 const token=req.cookies.get(cookie)?.value;
 if(!adminReady()||!token)return null;
 const {data,error}=await authClient().auth.getUser(token);
 return !error&&data.user&&allowedAdmin(data.user.id)?data.user:null;
}
export async function GET(req:NextRequest){
 try{
 const action=req.nextUrl.searchParams.get("action");
 if(action==="admin"){
   if(!adminReady())return json({configured:false,authenticated:false});
   if(!await staff(req))return json({configured:true,authenticated:false});
   const [offers,requests]=await Promise.all([
    db().from("gemat_offers").select("*").order("country"),
    db().from("gemat_requests").select("id,country,skill,customer_name,phone,status,created_at,updated_at").order("created_at",{ascending:false}).limit(200)]);
   if(offers.error||requests.error)return fail("database",503);
   return json({configured:true,authenticated:true,offers:offers.data,requests:requests.data});
 }
 return json({liveRequests:liveReady(),databaseConfigured:dbReady(),offers:await publicOffers(),preview:!dbReady()});
 }catch{return fail("database",503);}
}
export async function POST(req:NextRequest){
 try{
 if(!isOriginAllowed(req))return fail("origin",403);
 const d=await body(req);
 const action=d.action;
 if(action==="login"){
   if(!adminReady())return fail("not_configured",503);
   if(!await rate(req,"login",30,5))return fail("limit",429);
   if(typeof d.email!=="string"||typeof d.password!=="string"||d.email.length>254||d.password.length>200)return fail("invalid",400);
   const {data,error}=await authClient().auth.signInWithPassword({email:d.email.trim(),password:d.password});
   if(error||!data.session||!data.user||!allowedAdmin(data.user.id))return fail("unauthorized",401);
   const res=json({ok:true});
   res.cookies.set(cookie,data.session.access_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/api/operations",maxAge:Math.min(3600,data.session.expires_in)});
   return res;
 }
 if(action==="logout"){const res=json({ok:true});res.cookies.set(cookie,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/api/operations",maxAge:0});return res;}
 if(action==="request"){
   if(!liveReady())return fail("not_configured",503);
   if(!await rate(req,"request",30,3))return fail("limit",429);
   const name=typeof d.name==="string"?d.name.trim():"";
   const phone=typeof d.phone==="string"?d.phone.trim().replace(/[\s()-]/g,""):"";
   if(name.length<2||name.length>80||!/^\+?[0-9]{8,15}$/.test(phone)||!countries.includes(d.country)||!["cleaning","laundry","cooking","other"].includes(d.skill)||d.consent!==true||d.website)return fail("invalid",400);
   const code=reference();
   const {error}=await db().from("gemat_requests").insert({country:d.country,skill:d.skill,customer_name:name,phone,consent_at:new Date().toISOString(),tracking_hash:hash(code)});
   if(error)return fail("database",503);
   return json({ok:true,reference:code},201);
 }
 if(action==="track"){
   if(!liveReady())return fail("not_configured",503);
   if(!await rate(req,"track",150,10))return fail("limit",429);
   const ref=typeof d.reference==="string"?d.reference.trim().toUpperCase():"";
   if(!/^[A-F0-9]{32}$/.test(ref))return fail("not_found",404);
   const {data,error}=await db().from("gemat_requests").select("status,country,updated_at").eq("tracking_hash",hash(ref)).maybeSingle();
   if(error)return fail("database",503);
   if(!data)return fail("not_found",404);
   return json({request:data});
 }
 if(!await staff(req))return fail("unauthorized",401);
 if(action==="offer"){
   const offer=normalizedOffer(d);if(!offer)return fail("invalid",400);
   const {error}=await db().from("gemat_offers").upsert({...offer,updated_at:new Date().toISOString()});
   return error?fail("database",503):json({ok:true});
 }
 if(action==="status"){
   if(typeof d.id!=="string"||!/^[-a-f0-9]{36}$/i.test(d.id)||!stages.includes(d.status))return fail("invalid",400);
   const {data,error}=await db().from("gemat_requests").update({status:d.status,updated_at:new Date().toISOString()}).eq("id",d.id).select("id").maybeSingle();
   return error?fail("database",503):data?json({ok:true}):fail("not_found",404);
 }
 return fail("invalid",400);
 }catch{return fail("unavailable",503);}
}
