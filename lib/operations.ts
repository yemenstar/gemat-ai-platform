import {createClient} from "@supabase/supabase-js";
import {createHash,randomBytes} from "node:crypto";
export const countries = ["Philippines","Ethiopia","Bangladesh"] as const;
export type Country = typeof countries[number];
export const stages = ["new","contacted","in_progress","closed"] as const;
export type Offer = {country:Country;price_sar:number|null;min_days:number|null;max_days:number|null;contract_days:number|null;published:boolean;updated_at?:string};
export function dbReady(){return !!(process.env.GEMAT_SUPABASE_URL&&process.env.GEMAT_SUPABASE_SECRET_KEY);}
export function liveReady(){return adminReady()&&process.env.GEMAT_LIVE_REQUESTS==="true";}
export function adminReady(){return dbReady()&&!!(process.env.GEMAT_SUPABASE_PUBLIC_KEY&&process.env.GEMAT_ADMIN_USER_IDS);}
export function db(){if(!dbReady())throw new Error("Database not configured");return createClient(process.env.GEMAT_SUPABASE_URL!,process.env.GEMAT_SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false}})}
export function authClient(){return createClient(process.env.GEMAT_SUPABASE_URL!,process.env.GEMAT_SUPABASE_PUBLIC_KEY!,{auth:{persistSession:false,autoRefreshToken:false}})}
export function allowedAdmin(id:string){return (process.env.GEMAT_ADMIN_USER_IDS||"").split(",").map(x=>x.trim()).includes(id);}
export const hash=(v:string)=>createHash("sha256").update(v).digest("hex");
export const reference=()=>randomBytes(16).toString("hex").toUpperCase();
export function isOriginAllowed(req:Request){const origin=req.headers.get("origin");if(!origin)return false;return origin===(process.env.GEMAT_ALLOWED_ORIGIN||new URL(req.url).origin);}
export async function body(req:Request){const s=await req.text();if(s.length>5000)throw new Error("Too large");const d=JSON.parse(s);if(!d||typeof d!=="object"||Array.isArray(d))throw new Error("Bad data");return d;}
export async function rate(req:Request,action:string,daily:number,minute:number){
 const client=db();
 const ip=process.env.NETLIFY==="true"?req.headers.get("x-nf-client-connection-ip"):null;
 const key=ip?hash(action+":"+ip):action+":unknown";
 // Each call consumes an atomic database token. Global and per-client controls fail closed.
 const now=Math.floor(Date.now()/1000);
 const checks=[[action+":daily",Math.floor(now/86400),daily,86400],[key,Math.floor(now/60),minute,60]] as const;
 for(const [bucket,window,limit,duration] of checks){const {data,error}=await client.rpc("gemat_take_quota",{p_bucket:bucket,p_window:window,p_limit:limit,p_duration:duration});if(error||data!==true)return false;}
 return true;
}
export function previewOffers():Offer[]{return [
 {country:"Philippines",price_sar:15500,min_days:45,max_days:60,contract_days:90,published:false},
 {country:"Ethiopia",price_sar:4300,min_days:45,max_days:60,contract_days:90,published:false},
 {country:"Bangladesh",price_sar:9000,min_days:45,max_days:60,contract_days:90,published:false}
 ]}
export async function publicOffers():Promise<Offer[]>{
 if(!dbReady())return previewOffers();
 const {data,error}=await db().from("gemat_offers").select("country,price_sar,min_days,max_days,contract_days,published,updated_at").eq("published",true);
 if(error)throw new Error("Offer lookup unavailable");
 return (data||[]) as Offer[];
}
export function normalizedOffer(d:Record<string,unknown>):Offer|null{
 if(!countries.includes(d.country as Country)||typeof d.published!=="boolean")return null;
 const vals=[d.price_sar,d.min_days,d.max_days,d.contract_days];
 if(vals.some(v=>v!==null&&(typeof v!=="number"||!Number.isInteger(v)||v<1)))return null;
 const [price,min,max,contract]=vals as (number|null)[];
 if((price!==null&&price>1000000)||(min!==null&&min>730)||(max!==null&&max>730)||(min===null)!==(max===null)||(min!==null&&max!==null&&min>max))return null;
 if(contract!==null&&(contract>730||(max!==null&&max>contract)))return null;
 if(d.published&&price===null&&min===null&&contract===null)return null;
 return {country:d.country as Country,price_sar:price,min_days:min,max_days:max,contract_days:contract,published:d.published};
}
