import {createClient} from "@supabase/supabase-js";
import {portalUrl,portalKey} from "./portal-config";
// Persist only the short-lived PKCE verifier across navigation. Session tokens remain in memory.
export function accountClient(){
 const memory=new Map<string,string>();
 const storage={
  getItem(k:string){if(k.endsWith("-code-verifier")&&typeof window!=="undefined")return window.sessionStorage.getItem(k);return memory.get(k)||null},
  setItem(k:string,v:string){if(k.endsWith("-code-verifier")&&typeof window!=="undefined")window.sessionStorage.setItem(k,v);else memory.set(k,v)},
  removeItem(k:string){if(k.endsWith("-code-verifier")&&typeof window!=="undefined")window.sessionStorage.removeItem(k);memory.delete(k)}
 };
 return createClient(portalUrl,portalKey,{auth:{flowType:"pkce",persistSession:true,storage,autoRefreshToken:false,detectSessionInUrl:false}})
}
export function strongPassword(s:string){return s.length>=12&&s.length<=128&&/[A-Z]/.test(s)&&/[a-z]/.test(s)&&/[0-9]/.test(s)&&/[^a-zA-Z0-9]/.test(s)}
