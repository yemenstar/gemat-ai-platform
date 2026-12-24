// No hosted inference and no user audio/text uploads. Only download public model assets.
const languages=new Set(['ar','en','tl','am','bn']);
const models={
 asr:{name:'Xenova/whisper-tiny',revision:'886cdcc0ac3be42c545d24403ccb116ff9387d97'},
 translation:{name:'Xenova/m2m100_418M',revision:'9c374f0b7aca709787cea97b047bfbbd1559d177'}
};
let runtime,translator,transcriber,busy=false;
const report=(id,stage,progress)=>self.postMessage({id,kind:'progress',stage,progress});
async function getRuntime(){
 if(!runtime){runtime=await import('/gemat-runtime/transformers.web.min.js');
  runtime.env.allowLocalModels=false;
  runtime.env.useBrowserCache=true;
  runtime.env.backends.onnx.wasm.wasmPaths=new URL('/gemat-runtime/',self.location.origin).href;
  runtime.env.backends.onnx.wasm.numThreads=1;
 }
 return runtime;
}
async function load(id,kind){
 const lib=await getRuntime(),spec=models[kind];
 report(id,kind==='asr'?'تحميل نموذج التعرف على الصوت':'تحميل نموذج الترجمة');
 return lib.pipeline(kind==='asr'?'automatic-speech-recognition':'translation',spec.name,{
  revision:spec.revision,device:'wasm',dtype:'q8',
  progress_callback:p=>{if(p.status==='progress')report(id,kind==='asr'?'تنزيل ملفات التعرف الصوتي':'تنزيل ملفات الترجمة',Number.isFinite(p.progress)?Math.round(p.progress):undefined)}
 });
}
self.onmessage=async(event)=>{
 const m=event.data,id=m?.id;
 if(!Number.isInteger(id)||!languages.has(m.source)||!languages.has(m.target)||m.source===m.target||!['audio','text'].includes(m.mode)||busy){self.postMessage({id,kind:'error',message:'طلب غير صالح أو المحرك مشغول.'});return}
 busy=true;
 try {
  let transcript='';
  if(m.mode==='audio'){
   if(!(m.pcm instanceof Float32Array)||m.pcm.length<8000||m.pcm.length>320000)throw Error('invalid-audio');
   let energy=0;for(const x of m.pcm){if(!Number.isFinite(x))throw Error('invalid-audio');energy+=x*x}
   if(Math.sqrt(energy/m.pcm.length)<0.001)throw Error('silence');
   if(translator){await translator.dispose();translator=null}
   transcriber=await load(id,'asr');report(id,'تحويل الكلام إلى نص على جهازك');
   const result=await transcriber(m.pcm,{language:m.source,task:'transcribe',return_timestamps:false,max_new_tokens:128});
   transcript=String(result?.text??'').trim();await transcriber.dispose();transcriber=null;
   // Reject empty audio results and prevent large/truncated inputs.
   if(!transcript||transcript.length>500)throw Error('transcript');
   self.postMessage({id,kind:'transcript',text:transcript});
  }else{
   if(typeof m.text!=='string'||!m.text.trim()||m.text.length>500)throw Error('text');
   transcript=m.text.trim();
  }
  if(!translator)translator=await load(id,'translation');
  report(id,'ترجمة النص على جهازك');
  const result=await translator(transcript,{src_lang:m.source,tgt_lang:m.target,max_new_tokens:192,num_beams:1});
  const translation=String(result?.[0]?.translation_text??'').trim();
  if(!translation)throw Error('translation');
  self.postMessage({id,kind:'result',transcript,translation});
 }catch(error){
  const reason=error instanceof Error?error.message:'';
  if(transcriber){await transcriber.dispose().catch(()=>{});transcriber=null}
  if(translator){await translator.dispose().catch(()=>{});translator=null}
  self.postMessage({id,kind:'error',message:reason==='silence'?'المقطع صامت أو مستوى الصوت منخفض جدًا.':reason==='transcript'?'تعذر استخراج نص واضح؛ استخدم مقطعًا أقصر.':'تعذر تنفيذ النموذج المحلي. تحقق من الإنترنت عند تنزيل الملفات وذاكرة الجهاز، أو جرّب الحاسوب.'});
 }finally{busy=false}
};
