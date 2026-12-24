// Simulated manager sign-in and database for browser tests. No real credentials or service.
const uid='00000000-0000-4000-a000-000000000002';
const cvID='00000000-0000-4000-a000-000000000011';
const reqID='00000000-0000-4000-a000-000000000012';
const intID='00000000-0000-4000-a000-000000000013';
const fmt=(x)=>Buffer.from(JSON.stringify(x)).toString('base64url');
const token=fmt({alg:'HS256',typ:'JWT'})+'.'+fmt({sub:uid,role:'authenticated',exp:Math.floor(Date.now()/1000)+3600})+'.mock';
const routeHeader={'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'authorization,apikey,content-type,x-client-info,x-supabase-api-version,prefer,accept,accept-profile,content-profile,range','access-control-allow-methods':'GET,POST,PATCH,OPTIONS','access-control-expose-headers':'content-range'};
async function mockDb(page,admin=true){
 const data={gemat_preview_cvs:[],gemat_preview_requests:[],gemat_preview_interviews:[]};
 let seen=0;
 await page.route('https://*.supabase.co/**',async route=>{
  const req=route.request(),url=new URL(req.url()),path=url.pathname,method=req.method();
  if(!url.hostname.endsWith('.supabase.co'))return route.abort();
  const send=(obj,status=200)=>route.fulfill({status,headers:routeHeader,body:JSON.stringify(obj)});
  if(method==='OPTIONS')return route.fulfill({status:204,headers:routeHeader,body:''});
  if(path.endsWith('/auth/v1/token')){
   if(req.postDataJSON().email!=='qa@example.invalid')return send({message:'synthetic only'},400);
   return send({access_token:token,refresh_token:'synthetic',expires_in:3600,token_type:'bearer',user:{id:uid,aud:'authenticated',role:'authenticated',email:'qa@example.invalid',created_at:new Date().toISOString(),app_metadata:{},user_metadata:{}}});
  }
  if(path.endsWith('/auth/v1/logout'))return route.fulfill({status:204,headers:routeHeader,body:''});
  const table=path.split('/').pop();
  if(table==='gemat_cv_admins')return send(admin?[{user_id:uid}]:[]);
  if(!data[table]||!admin)return send({message:'denied'},403);
  if(!req.headers().authorization?.includes(token))return send({message:'no auth'},401);
  const rows=data[table];
  if(method==='GET')return send(rows);
  if(method==='POST'){
   const defaults=table==='gemat_preview_interviews'?{state:'scheduled',reviewed:false,skill_result:'not_assessed',answer_result:'not_assessed',conduct_result:'not_assessed',safety_result:'not_assessed'}:{};
   const id=table==='gemat_preview_cvs'?cvID:table==='gemat_preview_requests'?reqID:intID;
   rows.unshift({...defaults,id,...req.postDataJSON()});seen++;return route.fulfill({status:201,headers:routeHeader,body:''});
  }
  if(method==='PATCH'){const id=url.searchParams.get('id')?.slice(3),row=rows.find(x=>x.id===id);if(!row)return send({message:'not found'},404);Object.assign(row,req.postDataJSON());seen++;return route.fulfill({status:204,headers:routeHeader,body:''});}
  return send({message:'unexpected'},400);
 });
 return {data,writes:()=>seen};
}
async function login(page){await page.getByLabel(/البريد الإلكتروني|Email/).fill('qa@example.invalid');await page.getByLabel(/كلمة المرور|Password/).fill('TEST-ONLY-no-credentials');await page.getByRole('button',{name:/دخول آمن|Sign in/}).click();}
module.exports={mockDb,login,cvID,reqID,intID};
