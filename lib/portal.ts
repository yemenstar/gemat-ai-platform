import {createClient} from "@supabase/supabase-js";
import {portalUrl,portalKey} from "./portal-config";
// No service key. Tokens are held in memory, not browser storage.
export function portalClient(){return createClient(portalUrl,portalKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})}
export const requestFields="id,country,skill,customer_name,phone,status,created_at,updated_at";
export const profileFields="reference,country,display_name,experience,skills,languages,education,status,consent_confirmed,approved_at";
export const countries:Record<string,string>={Philippines:"الفلبين",Ethiopia:"إثيوبيا",Bangladesh:"بنجلاديش"};
export const skills:Record<string,string>={cleaning:"التنظيف",laundry:"الغسيل والكي",cooking:"الطبخ",other:"أخرى"};
export const statuses:Record<string,string>={new:"جديد",contacted:"تم التواصل",in_progress:"قيد الإجراء",closed:"مغلق"};
