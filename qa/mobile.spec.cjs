const {test,expect}=require('@playwright/test');
const {mockDb,login,cvID,reqID}=require('./mock-db.cjs');
test.beforeEach(({page})=>page.addInitScript(()=>localStorage.setItem('gemat-consent',JSON.stringify({v:1,language:false,models:false,at:''}))));
async function openTools(page){await mockDb(page);await page.goto('/admin/tools');await login(page)}
async function noOverflow(page){const n=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth})); expect(n.scroll).toBeLessThanOrEqual(n.viewport+2)}
test('manager mobile: synthetic sign-in, CV, request, interview, report, print and logout',async({page})=>{
 await page.addInitScript(()=>{window.print=()=>{window.__qaPrint=true}});
 const m=await mockDb(page);await page.goto('/admin');await login(page);
 await expect(page.getByText('تم التحقق من صلاحية المدير وتحميل بيانات الاختبار.')).toBeVisible();
 await page.getByRole('button',{name:'إضافة سيرة تجريبية'}).click();await expect(page.getByText('تم حفظ السيرة التجريبية.')).toBeVisible();
 await page.locator('#cvs .mgr-item select').selectOption('reviewed');await expect(page.getByText('تم تحديث حالة السيرة.')).toBeVisible();
 await page.getByRole('button',{name:'محاكاة طلب عميل'}).click();await expect(page.getByText('تم إنشاء طلب عميل افتراضي.')).toBeVisible();
 await page.getByLabel('ربط السيرة المطابقة').selectOption(cvID);await expect(page.getByText('تم تحديث ربط الطلب.')).toBeVisible();
 await page.getByLabel('الطلب المرتبط').selectOption(reqID);
 await page.getByLabel('الموعد (الرياض)').fill('2099-01-01T12:00');await page.getByRole('button',{name:'جدولة اختبار'}).click();await expect(page.getByText('تم حفظ موعد الاختبار.')).toBeVisible();
 await page.getByRole('button',{name:'تقييم ومراجعة'}).click();await expect(page.getByRole('button',{name:'اعتماد التقرير التجريبي'})).toBeDisabled();
 const fields=page.locator('.mgr-eval select');for(let i=0;i<4;i++)await fields.nth(i).selectOption(i===1?'partial':'demonstrated');
 await page.locator('.mgr-eval input[type=checkbox]').check();await page.getByRole('button',{name:'اعتماد التقرير التجريبي'}).click();
 await expect(page.getByText('تم حفظ التقييم المراجع. افتح قسم التقارير.')).toBeVisible();
 await page.locator('#reports button').first().click();await expect(page.getByText('GEMAT | تقرير مقابلة افتراضية')).toBeVisible();
 await expect(page.locator('.mgr-report')).toContainText('دقة الإجابات');
 await page.getByRole('button',{name:'طباعة / حفظ PDF'}).click();expect(await page.evaluate(()=>window.__qaPrint===true)).toBe(true);
 await noOverflow(page);expect(m.data.gemat_preview_interviews[0].reviewed).toBe(true);expect(m.writes()).toBe(6);
 await page.getByRole('button',{name:'خروج'}).click();await expect(page.getByRole('button',{name:'دخول آمن'})).toBeVisible();await expect(page.locator('#reports')).toHaveCount(0);
});
test('nonmanager is denied; no data or credentials reach real service',async({page})=>{await mockDb(page,false);await page.goto('/admin');await login(page);await expect(page.getByText('تعذر الدخول أو لا تتوفر صلاحية المدير. تحقق من بيانات الدخول المعتمدة.')).toBeVisible();await expect(page.locator('#cvs')).toHaveCount(0)});
test('five-language offline phrasebook and capability check on mobile',async({page})=>{
 await openTools(page);
 const codes=['ar','en','tl','am','bn'];const greeting={ar:'مرحبًا، كيف حالك؟',en:'Hello, how are you?',tl:'Kumusta po kayo?',am:'ሰላም፣ እንዴት ነዎት?',bn:'হ্যালো, আপনি কেমন আছেন?'};
 for(const source of codes){await page.getByRole('combobox',{name:'من',exact:true}).selectOption(source);for(const target of codes.filter(x=>x!==source)){await page.getByRole('combobox',{name:'إلى',exact:true}).selectOption(target);await page.getByLabel('عبارة افتراضية محفوظة').selectOption('greeting');await page.getByRole('button',{name:'ترجمة',exact:true}).click();await expect(page.getByTestId('translation-result')).toHaveText(greeting[target]);await expect(page.getByTestId('translation-status')).toContainText('عبارة تجريبية محفوظة');}}
 await expect(page.getByRole('button',{name:'تسجيل صوت محلي تجريبي'})).toBeDisabled();await page.getByRole('button',{name:'فحص الترجمة والصوت'}).click();await expect(page.getByTestId('language-status').locator('article')).toHaveCount(5,{timeout:30000});console.log('real browser capability matrix:',await page.getByTestId('language-status').innerText());await noOverflow(page);
});
test('voice pipeline with synthetic API doubles, all five languages; no audio hardware or external API',async({page})=>{
 await page.addInitScript(()=>{
  let transcript='';window.__qaSpeech=(s)=>{transcript=s};
  class R{static async available(o){if(!o.processLocally)throw Error('not local');return 'available'}processLocally=false;start(){if(!this.processLocally)throw Error('not local');setTimeout(()=>{this.onresult?.({results:[[{transcript}]]});this.onend?.()},10)}stop(){this.onend?.()}abort(){this.onend?.()}}
  Object.defineProperty(window,'SpeechRecognition',{value:R,configurable:true});Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>['ar-SA','en-US','fil-PH','am-ET','bn-BD'].map(lang=>({lang,localService:true})),cancel(){},speak(u){window.__qaSpoken=u.text;u.onstart?.();u.onend?.()}}});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class U{constructor(text){this.text=text}}});
 });
 await openTools(page);await page.getByRole('checkbox',{name:'أوافق على استخدام ميزة الميكروفون المحلي لعبارات افتراضية فقط'}).check();
 const samples={ar:'شكرًا لك.',en:'Thank you.',tl:'Salamat po.',am:'አመሰግናለሁ።',bn:'আপনাকে ধন্যবাদ।'};
 for(const source of Object.keys(samples)){const target=source==='ar'?'en':'ar';await page.getByRole('combobox',{name:'من',exact:true}).selectOption(source);await page.getByRole('combobox',{name:'إلى',exact:true}).selectOption(target);await page.evaluate(s=>window.__qaSpeech(s),samples[source]);await page.getByRole('button',{name:'تسجيل صوت محلي تجريبي'}).click();await expect(page.getByLabel('نص تجريبي')).toHaveValue(samples[source]);await page.getByRole('button',{name:'ترجمة',exact:true}).click();await expect(page.getByTestId('translation-result')).toHaveText(samples[target]);await page.getByRole('button',{name:'استمع بصوت محلي'}).click();expect(await page.evaluate(()=>window.__qaSpoken)).toBe(samples[target]);}
});
test('real WebRTC synthetic connection on mobile emulation',async({page},info)=>{
 await openTools(page);await noOverflow(page);
 const caps=await page.evaluate(()=>({rtc:'RTCPeerConnection'in window,canvas:typeof HTMLCanvasElement.prototype.captureStream==='function'}));
 console.log(info.project.name,'WebRTC capabilities',caps);
 if(!caps.rtc){test.skip(true,'WebRTC unavailable in this engine');return}
 await page.getByRole('button',{name:'اختبار اتصال طرفين فورًا'}).click();
 await expect(page.getByTestId('peer-data')).toContainText('ناجح',{timeout:35000});
 if(caps.canvas){await expect(page.getByTestId('peer-video')).toContainText('تم الاستقبال',{timeout:30000})}
 await page.getByRole('button',{name:'إنهاء الاختبار'}).click();await expect(page.getByTestId('peer-status')).toContainText('تم إيقاف');
});


test('room consent gates and synthetic-only preview notice on mobile',async({page})=>{await openTools(page);const room=page.getByRole('region',{name:'غرف المقابلات التجريبية'});await expect(room.getByRole('button',{name:'إنشاء غرفة مقابلة'})).toBeDisabled();await room.getByRole('checkbox').check();await expect(room.getByRole('button',{name:'إنشاء غرفة مقابلة'})).toBeEnabled();await expect(room.getByTestId('room-connected')).toContainText('غير متصل');await noOverflow(page);});


test('local model engine: consent and no fabricated success, controls and worker contract',async({page})=>{await page.addInitScript(()=>{const Original=window.Worker;window.Worker=class extends EventTarget{constructor(url,options){super();if(!String(url).includes('gemat-voice-worker.mjs'))return new Original(url,options)}postMessage(m){queueMicrotask(()=>this.onmessage?.({data:{id:m.id,kind:'result',transcript:m.text??'heard wrong',translation:'TEST worker response only'}}))}terminate(){}}});await openTools(page);const engine=page.getByRole('region',{name:'ترجمة حرة'});await expect(engine.getByRole('button',{name:'ترجم',exact:true})).toBeDisabled();await engine.getByRole('checkbox').check();await engine.getByRole('button',{name:'نص',exact:true}).click();await engine.getByLabel('النص',{exact:true}).fill('GEMAT اختبار افتراضي');await engine.getByRole('button',{name:'ترجم',exact:true}).click();await expect(engine.getByTestId('local-engine-result')).toHaveText('TEST worker response only');await engine.getByRole('button',{name:'ملف صوتي'}).click();const wav=Buffer.alloc(44+32000);wav.write('RIFF',0);wav.writeUInt32LE(36+32000,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(32000,40);
 await engine.locator('input[type=file]').setInputFiles({name:'t.wav',mimeType:'audio/wav',buffer:wav});await engine.getByRole('button',{name:'ترجم',exact:true}).click();await expect(engine.getByTestId('local-engine-transcript')).toHaveText('heard wrong');await engine.getByRole('button',{name:'صحّح النص'}).click();await expect(engine.locator('textarea')).toHaveValue('heard wrong');await expect(engine.getByTestId('local-engine-result')).toHaveCount(0);await engine.getByRole('button',{name:'ترجم',exact:true}).click();await expect(engine.getByTestId('local-engine-result')).toBeVisible();await engine.getByRole('button',{name:'امسح'}).click();await expect(engine.getByTestId('local-engine-result')).toHaveCount(0);await noOverflow(page)});
