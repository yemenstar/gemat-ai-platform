import { getDeployStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';
const hex = (s,n) => typeof s === 'string' && s.length === n && /^[a-f0-9]+$/.test(s);
const hash = s => createHash('sha256').update(s).digest('hex');
const equal = (a,b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a),Buffer.from(b));
const packet = x => typeof x === 'string' && x.length >= 40 && x.length <= 56000 && /^[A-Za-z0-9+/=]+$/.test(x);
const respond = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
const TTL=5*60*1000;
const deployStore=()=>getDeployStore({name:'gemat-interview-signals-v1',consistency:'strong'});
// The store is injectable so tests can run the real rules without Netlify Blobs.
export const createHandler=(openStore)=>async function handler(req,context) {
  // Never open a room outside the protected non-production preview.
  if(context.deploy?.context !== 'deploy-preview' || !context.user?.id) return respond({error:'preview-only'},403);
  if(req.method !== 'POST' || !req.headers.get('content-type')?.startsWith('application/json')) return respond({error:'method'},405);
  if(req.headers.get('origin') !== new URL(req.url).origin) return respond({error:'origin'},403);
  try {
    const raw=await req.text();
    if(raw.length>60000) return respond({error:'size'},413);
    const b=JSON.parse(raw);
    if(!hex(b.id,32)||!hex(b.token,64)) return respond({error:'invalid'},400);
    const store=openStore();
    const offerKey=b.id+'/offer', answerKey=b.id+'/answer';
    if(b.action==='create'){
      if(!hex(b.guestHash,64)||!packet(b.offer))return respond({error:'invalid'},400);
      const expires=Date.now()+TTL;
      const result=await store.setJSON(offerKey,{hostHash:hash(b.token),guestHash:b.guestHash,offer:b.offer,expires},{onlyIfNew:true});
      return result.modified?respond({expires},201):respond({error:'exists'},409);
    }
    const room=await store.get(offerKey,{type:'json'});
    if(!room)return respond({error:'unavailable'},404);
    const host=equal(hash(b.token),room.hostHash),guest=equal(hash(b.token),room.guestHash);
    if(!host&&!guest)return respond({error:'unavailable'},404);
    if(Date.now()>room.expires){await Promise.all([store.delete(offerKey),store.delete(answerKey)]);return respond({error:'expired'},410)}
    if(b.action==='offer'&&guest) {
      if(await store.get(answerKey))return respond({error:'occupied'},409);
      return respond({offer:room.offer,expires:room.expires});
    }
    if(b.action==='answer'&&guest&&packet(b.answer)){
      const result=await store.setJSON(answerKey,{answer:b.answer},{onlyIfNew:true});
      return result.modified?respond({ok:true}):respond({error:'occupied'},409);
    }
    if(b.action==='poll'&&host){const answer=await store.get(answerKey,{type:'json'});return respond({answer:answer?.answer??null,expires:room.expires});}
    if(b.action==='close'&&host){await Promise.all([store.delete(offerKey),store.delete(answerKey)]);return respond({ok:true});}
    return respond({error:'invalid'},400);
  }catch{return respond({error:'signaling-unavailable'},503);}
}
export default createHandler(deployStore);
