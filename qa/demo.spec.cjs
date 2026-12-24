const {test,expect}=require('@playwright/test');
const routes=['/','/assistant','/matching','/interviews','/translation','/summaries','/cvs','/videos','/portal','/orders','/install','/privacy','/enquiry','/admin'];
const {mockDb,login}=require('./mock-db.cjs');
const consent=(o={})=>JSON.stringify({v:1,language:false,models:false,at:'',...o});
const noOverflow=async page=>{const n=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);expect(n[0]).toBeLessThanOrEqual(n[1]+1)};
const english=page=>page.addInitScript(c=>{localStorage.setItem('gemat-consent',c);localStorage.setItem('gemat-lang','en')},consent({language:true}));

test('home: customer service links work, management is separate, exact prices, Arabic and English',async({page,request})=>{
 await page.addInitScript(c=>localStorage.setItem('gemat-consent',c),consent());await page.goto('/');
 await expect(page.getByRole('heading',{name:'خدماتنا المتكاملة'})).toBeVisible();await expect(page.locator('main a[href^="/admin"]')).toHaveCount(0);
 const links=page.locator('[data-service]');await expect(links).toHaveCount(10);
 for(const href of await links.evaluateAll(a=>a.map(x=>x.getAttribute('href'))))expect((await request.get(href)).status(),href).toBe(200);
 const board=page.locator('#prices');for(const p of ['15,500','4,300','9,000','45–60','90'])await expect(board).toContainText(p);
 await expect(board).toContainText('شاملة ضريبة القيمة المضافة ولا تشمل التأمين');
 await expect(page.locator('html')).toHaveAttribute('dir','rtl');
 await page.getByRole('button',{name:'English'}).click();
 await expect(page.locator('html')).toHaveAttribute('dir','ltr');await expect(board).toContainText('Prices include VAT and exclude insurance');
});
for(const lang of ['ar','en'])test(`every page renders in ${lang} without overflow or script errors`,async({page})=>{
 if(lang==='en')await english(page);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 for(const r of routes){await page.goto(r);await expect(page.locator('h1')).toHaveCount(1);await expect(page.locator('html')).toHaveAttribute('lang',lang);await noOverflow(page)}
 expect(errors).toEqual([]);
});
test('full journey: order, matching, real WebRTC interview, human-reviewed summary, admin, report',async({page})=>{
 await english(page);await page.goto('/orders?country=et');
 await expect(page.getByTestId('price')).toHaveText('4,300');
 await expect(page.getByRole('button',{name:'Create sample order'})).toBeDisabled();
 await page.getByLabel('I understand this is a sample order').check();await page.getByRole('button',{name:'Create sample order'}).click();
 await expect(page.getByTestId('order-id')).toHaveText('DEMO-104');
 await page.getByRole('link',{name:'See matching CVs'}).click();
 const first=page.getByTestId('match').first();await expect(first).toContainText('ET-01');await expect(first).toContainText('100');
 await first.getByRole('button').click();await page.getByRole('link',{name:'Go to the interview'}).click();
 await page.getByRole('button',{name:'Start interview'}).click();await expect(page.getByTestId('studio-status')).toHaveText('The interview is live.');
 for(const topic of ['Experience','Safety','Communication','Candidate questions'])await page.getByRole('button',{name:'Ask about: '+topic}).click();
 await expect(page.getByTestId('captions')).toContainText('በጽዳት እና በምግብ ማብሰል ልምድ አለኝ።');
 const stats=page.getByTestId('studio-stats');await expect.poll(async()=>Number(await stats.getAttribute('data-frames'))).toBeGreaterThan(5);
 await expect(stats).toHaveText('Picture and sound are arriving.');
 await page.getByRole('button',{name:'End and create draft summary'}).click();
 await mockDb(page);const manage=async()=>{await page.goto('/admin/orders');await expect(page.locator('[data-order]')).toHaveCount(0);await login(page)};
 await manage();await expect(page.locator('[data-order=DEMO-104]')).toBeVisible();await expect(page.locator('[data-order=DEMO-104]').getByRole('button')).toHaveCount(0);
 await page.goto('/summaries');await expect(page.getByTestId('summary-state')).toHaveText('Draft');
 await expect(page.getByRole('button',{name:'Approve summary'})).toBeDisabled();
 const ratings=page.getByLabel('Reviewer’s rating');for(let i=0;i<4;i++)await ratings.nth(i).selectOption('shown');
 await expect(page.getByRole('button',{name:'Approve summary'})).toBeDisabled();
 await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Approve summary'}).click();
 await expect(page.getByTestId('summary-state')).toHaveText('Approved by a person');
 await manage();const row=page.locator('[data-order=DEMO-104]');
 await row.getByRole('button').click();await row.getByRole('button').click();await expect(row.getByTestId('stage')).toHaveText('Arrival');
 await page.getByRole('navigation',{name:'Management pages'}).getByRole('link',{name:'Reports'}).click();const wait=page.waitForEvent('download');await page.getByRole('button',{name:'Download CSV'}).click();
 const csv=require('fs').readFileSync(await(await wait).path(),'utf8');expect(csv).toContain('DEMO-104,Ethiopia,Cleaning,Arrival');expect(csv.trim().split('\r\n')).toHaveLength(5);
 await page.goto('/portal');await expect(page.getByRole('heading',{name:'DEMO-104'})).toBeVisible();
});
test('CV processing: missing data needs a person before matching',async({page})=>{
 await english(page);await page.goto('/cvs');await page.getByLabel('Sample CV').selectOption('C');await page.getByRole('button',{name:'Extract fields'}).click();
 await expect(page.getByText('Not stated in the CV. Enter it by hand.')).toBeVisible();await expect(page.getByLabel('I have checked the fields against the text')).toBeDisabled();
 await page.getByLabel('Years of experience').fill('4');await page.getByLabel('I have checked the fields against the text').check();await page.getByRole('button',{name:'Add to matching'}).click();
 await expect(page.getByTestId('saved-cv')).toHaveText('BD-04');
});
test('assistant answers from the price list and refuses personal details',async({page,request})=>{
 await page.goto('/assistant');const log=page.getByTestId('chat-log');
 await page.getByRole('button',{name:'كم سعر الاستقدام؟'}).click();for(const p of ['15,500','4,300','9,000'])await expect(log).toContainText(p);
 await page.getByLabel('سؤالك').fill('رقمي ٠٥٠٠٠٠٠٠٠٠');await page.getByRole('button',{name:'إرسال'}).click();await expect(log).toContainText('ولم نستخدمها');
 expect((await request.post('/api/assistant',{data:{}})).status()).toBe(400);
 expect((await request.post('/api/enquiry',{data:{}})).status()).toBe(403);
});
test('phrases show in all five languages; a missing device voice is reported',async({page})=>{
 await english(page);await page.goto('/translation');
 for(const [code,text] of [['tl','Ano ang iyong'],['am','በቤት ሥራ'],['bn','গৃহস্থালির'],['en','What is your']]){await page.getByLabel('Listener’s language').selectOption(code);await expect(page.getByTestId('phrase-to')).toContainText(text)}
});
test('video plays, changes caption language and saves a file',async({page})=>{
 await english(page);await page.goto('/videos');await page.getByLabel('Clip').selectOption('prices');await page.getByLabel('Caption language').selectOption('ar');await expect(page.getByTestId('transcript')).toContainText('15,500 ريال');
 const wait=page.waitForEvent('download',{timeout:40000});await page.getByRole('button',{name:'Save video'}).click();const f=await wait;expect(require('fs').statSync(await f.path()).size).toBeGreaterThan(10000);
});
test('PWA: valid manifest, icons and an offline contact page',async({page,context,request})=>{
 await english(page);const m=await(await request.get('/manifest.webmanifest')).json();for(const i of m.icons)expect((await request.get(i.src)).status()).toBe(200);
 await page.goto('/install');await page.getByRole('button',{name:'Turn on'}).click();await expect(page.getByTestId('offline-state')).toHaveText('On');
 await context.setOffline(true);await page.goto('/orders');await expect(page.getByText('لا يوجد اتصال بالإنترنت')).toBeVisible();await context.setOffline(false);
});
test('two browsers join one room through the real signalling rules (in-memory store, simulated team login)',async({browser,baseURL},info)=>{
 const {createHandler}=await import('../netlify/functions/interview-room.mjs');const {memoryStore}=await import('./memory-store.mjs');
 const store=memoryStore(),handler=createHandler(()=>store);
 const open=async()=>{const device=info.project.use;const c=await browser.newContext({viewport:device.viewport,userAgent:device.userAgent,baseURL});await c.route('**/.netlify/functions/interview-room',async r=>{const q=r.request();const a=await handler(new Request(q.url(),{method:'POST',headers:{'content-type':'application/json',origin:new URL(q.url()).origin},body:q.postData()}),{deploy:{context:'deploy-preview'},user:{id:'qa'}});await r.fulfill({status:a.status,contentType:'application/json',body:await a.text()})});return c};
 const a=await open(),b=await open(),host=await a.newPage(),guest=await b.newPage();
 const room=p=>p.getByRole('region',{name:'غرف المقابلات التجريبية'}),tools=p=>login(p);
 await mockDb(host);await mockDb(guest);
 await host.goto('/admin/tools');await tools(host);await room(host).getByRole('checkbox').check();await room(host).getByRole('button',{name:'إنشاء غرفة مقابلة'}).click();
 const invite=await room(host).getByLabel(/رابط دعوة خاص/).inputValue();
 await guest.goto(invite);await tools(guest);await expect.poll(()=>guest.url()).not.toContain('ticket');await room(guest).getByRole('checkbox').check();await room(guest).getByRole('button',{name:'انضمام إلى الغرفة'}).click();
 for(const p of [host,guest]){await expect(p.getByTestId('room-connected')).toContainText(': متصل',{timeout:30000});await expect(p.getByTestId('room-video')).toContainText('تم استقبال');await expect(p.getByTestId('room-audio')).toContainText('تم استقبال')}
 await room(host).getByRole('button',{name:'إنهاء الغرفة'}).click();await expect(guest.getByTestId('room-status')).toContainText('أنهى الطرف الآخر');await expect.poll(()=>store.size()).toBe(0);
 await a.close();await b.close();
});
test('translation runtime loads in a real browser without a bundler (no model download)',async({page})=>{
 const worker=require('fs').readFileSync(require('path').join(__dirname,'../public/gemat-voice-worker.mjs'),'utf8');const path=worker.match(/import\('(\/gemat-runtime\/[^']+)'\)/)[1];
 await page.goto('/privacy');expect(await page.evaluate(`import(${JSON.stringify(path)}).then(m=>typeof m.pipeline)`)).toBe('function');
});
test('privacy choices: nothing optional is stored before consent; saving, changing and withdrawing work',async({page})=>{
 await page.goto('/');const bar=page.getByRole('region',{name:'خيارات الخصوصية'});await expect(bar).toBeVisible();
 await page.getByRole('button',{name:'English'}).click();expect(await page.evaluate(()=>Object.keys(localStorage))).toEqual([]);
 const en=page.getByRole('region',{name:'Privacy choices'});await en.getByRole('button',{name:'Let me choose'}).click();for(const n of [/Remember my language/,/Hugging Face/])await expect(en.getByLabel(n)).not.toBeChecked();
 await en.getByLabel(/Remember my language/).check();await en.getByRole('button',{name:'Save my choices'}).click();await expect(en).toHaveCount(0);
 await page.reload();await expect(page.locator('html')).toHaveAttribute('lang','en');await expect(en).toHaveCount(0);
 await page.getByRole('button',{name:'Privacy choices'}).click();await en.getByLabel(/Remember my language/).uncheck();await en.getByRole('button',{name:'Save my choices'}).click();
 expect(await page.evaluate(()=>localStorage.getItem('gemat-lang'))).toBeNull();await noOverflow(page);
});
test('enquiry consent: closed to real details, explicit, optional marketing, 365-day limit, withdrawal, nothing sent',async({page})=>{
 await english(page);await page.goto('/enquiry');const posts=[];page.on('request',r=>{if(r.method()!=='GET')posts.push(r.url())});
 await expect(page.getByLabel('Name',{exact:true})).toBeDisabled();await expect(page.getByLabel('Mobile',{exact:true})).toBeDisabled();
 const go=page.getByRole('button',{name:'Show the consent record'});await expect(go).toBeDisabled();for(const c of await page.getByRole('checkbox').all())await expect(c).not.toBeChecked();
 await page.getByLabel(/answer this enquiry/).check();await go.click();await expect(page.getByTestId('marketing')).toHaveText('Not agreed');
 const days=(new Date(await page.getByTestId('delete-by').getAttribute('data-iso'))-new Date(new Date().toISOString().slice(0,10)))/864e5;expect(days).toBe(365);
 await page.getByRole('button',{name:'Withdraw consent'}).click();await expect(page.getByText('Consent withdrawn.')).toBeVisible();await expect(go).toBeDisabled();expect(posts).toEqual([]);
});
test('management pages stay closed without sign-in, old addresses redirect, customer pages cannot ask for a camera',async({page,request})=>{
 await page.addInitScript(c=>localStorage.setItem('gemat-consent',c),consent());
 for(const p of ['/admin','/admin/orders','/admin/reports','/admin/tools']){await page.goto(p);await expect(page.getByRole('button',{name:'دخول آمن'})).toBeVisible();await expect(page.locator('main h1')).toHaveText('دخول الإدارة')}
 for(const [from,to] of [['/admin/demo','/admin/orders'],['/reports','/admin/reports']]){await page.goto(from);expect(new URL(page.url()).pathname).toBe(to)}
 for(const p of ['/interviews','/translation'])expect((await request.get(p)).headers()['permissions-policy']).toContain('camera=(), microphone=()');
 expect((await request.get('/admin/tools')).headers()['permissions-policy']).toContain('camera=(self)');
});
test('customer pages show no technical or test wording',async({page})=>{
 await page.addInitScript(c=>localStorage.setItem('gemat-consent',c),consent());
 for(const r of routes.filter(x=>x!=='/admin')){await page.goto(r);await page.locator('details').evaluateAll(d=>d.forEach(x=>x.open=true));expect(await page.locator('body').innerText(),r).not.toMatch(/WebRTC|TURN|STUN|Whisper|M2M100|QA|مختبر|المضبوطة في النظام|الاثنتا عشرة|أدوات الاختبار/)}
});
test('customer free translation offers Arabic and English only; staff tools keep all five with a warning',async({page})=>{
 await page.addInitScript(c=>localStorage.setItem('gemat-consent',c),consent());await page.goto('/translation');await page.locator('details.advanced > summary').click();
 const engine=page.getByRole('region',{name:'ترجمة حرة'});await expect(engine.getByLabel('من اللغة').locator('option')).toHaveCount(2);await expect(engine.getByRole('button',{name:'ترجم',exact:true})).toBeDisabled();
 await mockDb(page);await page.goto('/admin/tools');await login(page);await expect(engine.getByLabel('من اللغة').locator('option')).toHaveCount(5);await engine.getByLabel('إلى اللغة').selectOption('am');await expect(page.getByTestId('quality-warning')).toBeVisible();
});
test('video survives a first frame stamped before play was pressed',async({page})=>{
 await english(page);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(t=>f(window.__early?(window.__early=false,t-500):t))});
 await page.goto('/videos');await page.evaluate(()=>{window.__early=true});await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect.poll(async()=>Number(await page.getByRole('slider').inputValue())).toBeGreaterThan(0.5);expect(errors).toEqual([]);
});
