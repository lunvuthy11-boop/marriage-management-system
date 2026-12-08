const MODE=window.APP_MODE||'client';
let lang=localStorage.getItem('pe-lang')||'km';
let token=localStorage.getItem('pe-token-'+MODE)||'';
let state={user:null,packs:[],templates:[],settings:{},events:[],event:null,tab:'dashboard',view:'home',admin:null,adminView:'dashboard',invite:null,regEmail:'',regCode:''};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+Number(n||0).toFixed(2);
const L={
km:{features:'លក្ខណៈពិសេស',how:'របៀបប្រើ',pricing:'តម្លៃ',faq:'សំណួរ',contact:'ទំនាក់ទំនង',signin:'ចូលគណនី',register:'ចុះឈ្មោះ',registerEmail:'ចុះឈ្មោះដោយអ៊ីមែល',heroTitle:'ធៀបអញ្ជើញឌីជីថលសម្រាប់អាពាហ៍ពិពាហ៍ និងកម្មវិធីរបស់អ្នក',heroText:'បង្កើតកម្មវិធី ឌីហ្សាញធៀប គ្រប់គ្រងភ្ញៀវ RSVP ការចំណាយ និងចំណងដៃ ក្នុងកន្លែងតែមួយ។',startFree:'ចាប់ផ្តើមឥតគិតថ្លៃ',freeGuests:'ភ្ញៀវឥតគិតថ្លៃ 20 នាក់',guestPacks:'កញ្ចប់ភ្ញៀវបន្ថែម',templates:'គំរូធៀប',back:'ត្រឡប់ក្រោយ',createEvent:'បង្កើតកម្មវិធី',yourEvents:'កម្មវិធីរបស់អ្នក',logout:'ចាកចេញ',support:'ជំនួយ',demoNote:'ទិន្នន័យសាកល្បងត្រូវបានរក្សាទុកក្នុង Database។',loginTitle:'ចូលគណនី',phoneEmail:'លេខទូរស័ព្ទ ឬ អ៊ីមែល',password:'លេខសម្ងាត់',forgot:'ភ្លេចលេខសម្ងាត់?',registerHere:'ចុះឈ្មោះនៅទីនេះ',email:'អ៊ីមែល',sendCode:'ផ្ញើកូដ',code:'កូដបញ្ជាក់',name:'ឈ្មោះ',phone:'លេខទូរស័ព្ទ',createAccount:'បង្កើតគណនី',google:'ចូលតាមរយៈ Google',telegram:'ចូលតាមរយៈ Telegram',gmail:'Gmail',telegramUser:'ឈ្មោះអ្នកប្រើ Telegram',continue:'បន្ត',dashboard:'ផ្ទាំងព័ត៌មាន',guests:'បញ្ជីភ្ញៀវ',expenses:'ចំណាយ',gifts:'ចំណងដៃ',template:'គំរូធៀប',addTemplate:'បន្ថែមគំរូ',addGuest:'បន្ថែមភ្ញៀវ',guestName:'ឈ្មោះភ្ញៀវ',nickname:'ឈ្មោះហៅក្រៅ',numberInvited:'ចំនួនភ្ញៀវដែលអញ្ជើញ',tag:'ស្លាក',group:'ក្រុម',note:'កំណត់ចំណាំ',create:'បង្កើត',cancel:'បោះបង់',save:'រក្សាទុក',edit:'កែប្រែ',del:'លុប',status:'ស្ថានភាព',wish:'សារជូនពរ',attend:'ចូលរួម',decline:'បដិសេធ',sendWish:'ផ្ញើសារ',scan:'ស្កេន QR',addExpense:'បន្ថែមចំណាយ',expenseName:'ឈ្មោះចំណាយ',budget:'ថវិការ ($)',deposit:'ប្រាក់កក់ / បង់រំលោះ',addGift:'បន្ថែមចំណងដៃ',amountUsd:'ចំនួនទឹកប្រាក់ USD',amountKhr:'ចំនួនទឹកប្រាក់រៀល',buy:'ទិញ',pending:'កំពុងរង់ចាំ Admin អនុម័ត',clients:'អតិថិជន',events:'កម្មវិធី',requests:'សំណើ / ការទូទាត់',settings:'ការកំណត់',approve:'អនុម័ត',reject:'បដិសេធ',demoAdmin:'Demo Admin',adminLogin:'ចូលជា Admin',totalClients:'អតិថិជនសរុប',totalEvents:'កម្មវិធីសរុប',totalGuests:'ភ្ញៀវសរុប',pendingRequests:'សំណើកំពុងរង់ចាំ',search:'ស្វែងរក',actions:'សកម្មភាព',owner:'ម្ចាស់',date:'កាលបរិច្ឆេទ',venue:'ទីតាំង',limit:'កំណត់ភ្ញៀវ',method:'វិធីទូទាត់'},
en:{features:'Features',how:'How to use',pricing:'Pricing',faq:'FAQ',contact:'Contact',signin:'Sign in',register:'Register',registerEmail:'Register with email',heroTitle:'Digital invitations for your wedding and events',heroText:'Create events, design invitations, manage guests, RSVP, expenses and wedding gifts in one place.',startFree:'Start free',freeGuests:'20 free guests',guestPacks:'Guest packs',templates:'Templates',back:'Back',createEvent:'Create event',yourEvents:'Your events',logout:'Log out',support:'Support',demoNote:'Test data is saved in the database.',loginTitle:'Sign in',phoneEmail:'Phone or email',password:'Password',forgot:'Forgot password?',registerHere:'Register here',email:'Email',sendCode:'Send code',code:'Confirmation code',name:'Name',phone:'Phone number',createAccount:'Create account',google:'Continue with Google',telegram:'Continue with Telegram',gmail:'Gmail',telegramUser:'Telegram username',continue:'Continue',dashboard:'Dashboard',guests:'Guests',expenses:'Expenses',gifts:'Wedding Gift',template:'Template',addTemplate:'Add Template',addGuest:'Add guest',guestName:'Guest name',nickname:'Nickname',numberInvited:'Number invited',tag:'Tag',group:'Group',note:'Note',create:'Create',cancel:'Cancel',save:'Save',edit:'Edit',del:'Delete',status:'Status',wish:'Wish message',attend:'Attend',decline:'Decline',sendWish:'Send message',scan:'Scan QR',addExpense:'Add expense',expenseName:'Expense name',budget:'Budget ($)',deposit:'Deposit / instalment',addGift:'Add gift',amountUsd:'Amount USD',amountKhr:'Amount riel',buy:'Buy',pending:'Pending Admin approval',clients:'Clients',events:'Events',requests:'Requests / Payments',settings:'Settings',approve:'Approve',reject:'Reject',demoAdmin:'Demo Admin',adminLogin:'Admin sign in',totalClients:'Total clients',totalEvents:'Total events',totalGuests:'Total guests',pendingRequests:'Pending requests',search:'Search',actions:'Actions',owner:'Owner',date:'Date',venue:'Venue',limit:'Guest limit',method:'Payment method'}
};
const t=k=>(L[lang]&&L[lang][k])||L.en[k]||k;
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3200);}
async function api(path,opts={}){
  const r=await fetch(path,{...opts,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(opts.headers||{})}});
  const data=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(data.error||'Request failed');
  return data;
}
function setLang(x){lang=x;localStorage.setItem('pe-lang',x);document.documentElement.lang=x==='km'?'km':'en';render();}
function langToggle(){return `<span class="lang"><button class="${lang==='en'?'active':''}" onclick="setLang('en')">EN</button><button class="${lang==='km'?'active':''}" onclick="setLang('km')">ខ្មែរ</button></span>`;}
function header(){
  if(MODE==='admin') return `<div class="top"><div class="topin"><div class="brand">PlanEssential Admin</div>${state.user?`<nav class="nav"><a href="#" onclick="adminGo('dashboard');return false">${t('dashboard')}</a><a href="#" onclick="adminGo('clients');return false">${t('clients')}</a><a href="#" onclick="adminGo('events');return false">${t('events')}</a><a href="#" onclick="adminGo('requests');return false">${t('requests')}</a><a href="#" onclick="adminGo('templates');return false">${t('templates')}</a><a href="#" onclick="adminGo('pricing');return false">${t('pricing')}</a><a href="#" onclick="adminGo('settings');return false">${t('settings')}</a></nav>`:''}${langToggle()}${state.user?`<button class="btn secondary small" onclick="logout()">${t('logout')}</button>`:''}</div></div>`;
  return `<div class="top"><div class="topin"><div class="brand">PlanEssential</div><nav class="nav"><a href="#features">${t('features')}</a><a href="#how">${t('how')}</a><a href="#pricing">${t('pricing')}</a><a href="#faq">${t('faq')}</a><a href="#contact">${t('contact')}</a></nav>${langToggle()}${state.user?`<button class="btn small" onclick="go('app')">${t('yourEvents')}</button><button class="btn secondary small" onclick="logout()">${t('logout')}</button>`:`<button class="btn secondary small" onclick="go('login')">${t('signin')}</button><button class="btn small" onclick="go('register')">${t('register')}</button>`}</div></div>`;
}
function go(view){state.view=view;render();window.scrollTo(0,0);}
function logout(){token='';localStorage.removeItem('pe-token-'+MODE);state.user=null;state.event=null;state.view='home';render();}
function qrSvg(text){
  let h=0;for(const c of text)h=(h*31+c.charCodeAt(0))>>>0;let cells='';
  for(let y=0;y<21;y++)for(let x=0;x<21;x++){h=(h*1103515245+12345)>>>0;const corner=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);const on=corner?((x===0||x===6||y===0||y===6||(x>1&&x<5&&y>1&&y<5)||(x>14&&x<18&&y>1&&y<5)||(x>1&&x<5&&y>14&&y<18))):(h%3===0);if(on)cells+=`<rect x="${x}" y="${y}" width="1" height="1"/>`;}
  return `<div class="qr"><svg viewBox="0 0 21 21" fill="#3a2430">${cells}</svg></div>`;
}

function clientHome(){
  const feat=lang==='km'?['បង្កើតកម្មវិធី','ឌីហ្សាញធៀប','បញ្ជីភ្ញៀវ','តំណអញ្ជើញ និង QR សម្រាប់ភ្ញៀវម្នាក់ៗ','RSVP','ការចំណាយ','ចំណងដៃ / KHQR','ស្កេន QR']:['Create event','Design invitation','Guest list','Per-guest invitation link and QR ticket','RSVP','Expenses','Wedding gifts / KHQR','Scan QR'];
  const steps=lang==='km'?['ចុះឈ្មោះដោយអ៊ីមែល','បង្កើតកម្មវិធី','ឌីហ្សាញធៀប','បន្ថែមភ្ញៀវ និងផ្ញើតំណ','ភ្ញៀវឆ្លើយ RSVP','គ្រប់គ្រងចំណាយ និងចំណងដៃ']:['Register with email','Create event','Design invitation','Add guests and send links','Guests RSVP','Manage expenses and gifts'];
  return `${header()}<section class="hero"><h1>${t('heroTitle')}</h1><p>${t('heroText')}</p><div class="row" style="justify-content:center"><button class="btn" onclick="go('register')">${t('registerEmail')}</button><button class="btn secondary" onclick="go('login')">${t('signin')}</button></div><p class="help">${t('demoNote')}</p></section>
  <main class="wrap"><section id="features" class="section"><h2>${t('features')}</h2><div class="grid">${feat.map(f=>`<div class="card"><h3>${esc(f)}</h3><p class="muted">${lang==='km'?'ងាយស្រួលប្រើនៅលើទូរស័ព្ទ និងកុំព្យូទ័រ។':'Easy to use on phone and computer.'}</p></div>`).join('')}</div></section>
  <section id="how" class="section"><h2>${t('how')}</h2><div class="grid">${steps.map((s,i)=>`<div class="card"><span class="badge">${i+1}</span><h3>${esc(s)}</h3></div>`).join('')}</div></section>
  <section id="pricing" class="section"><h2>${t('pricing')}</h2><div class="grid"><div class="card"><h3>${t('startFree')}</h3><div class="price">$0</div><p class="muted">${t('freeGuests')}</p></div><div class="card"><h3>${t('guestPacks')}</h3>${state.packs.map(p=>`<p>+${p.guests} ${lang==='km'?'ភ្ញៀវ':'guests'} — ${money(p.price)}</p>`).join('')}</div><div class="card"><h3>${t('templates')}</h3><div class="price">$15–$25</div><p class="muted">${lang==='km'?'ជាមួយភ្ញៀវបន្ថែម +100 / +150':'With +100 / +150 bonus guests'}</p></div></div></section>
  <section id="faq" class="section"><h2>${t('faq')}</h2><div class="card"><h3>RSVP ${lang==='km'?'មានន័យថាម៉េច?':'what does it mean?'}</h3><p class="muted">${lang==='km'?'ភ្ញៀវឆ្លើយថាចូលរួម ឬបដិសេធ។':'Guests reply Attend or Decline.'}</p></div></section>
  <section id="contact" class="section"><h2>${t('contact')}</h2><div class="card" style="text-align:center"><a class="btn secondary" href="https://t.me/planessential" target="_blank">Telegram</a> <a class="btn secondary" href="https://facebook.com" target="_blank">Facebook</a></div></section></main>
  <a class="btn support" href="https://t.me/planessential" target="_blank">${t('support')}</a>`;
}
function clientLogin(){
  return `<main class="wrap"><div class="card form" style="margin-top:48px"><div style="text-align:center"><div class="brand" style="margin:0;font-size:30px">PlanEssential</div><h2>${t('loginTitle')}</h2></div>
  <button class="btn secondary" style="width:100%;margin:8px 0" onclick="providerLogin('telegram')">${t('telegram')}</button>
  <button class="btn secondary" style="width:100%;margin:8px 0" onclick="providerLogin('google')">${t('google')}</button>
  <div id="providerBox"></div>
  <form onsubmit="emailLogin(event)"><label>${t('phoneEmail')}</label><input id="loginId" required><label>${t('password')}</label><input id="loginPass" type="password" required><p><a href="#" onclick="toast('${lang==='km'?'សូមទាក់ទង Admin ដើម្បីកំណត់លេខសម្ងាត់ឡើងវិញ':'Contact Admin to reset your password'}');return false">${t('forgot')}</a></p><button class="btn" style="width:100%">${t('signin')}</button></form>
  <p class="muted">${t('registerHere')}: <a href="#" onclick="go('register');return false">${t('register')}</a></p>
  <div style="text-align:center;margin-top:18px">${langToggle()}<p class="help">1.2.3 - Nov, 2026</p></div></div></main>`;
}
function providerLogin(provider){
  $('#providerBox').innerHTML=`<form class="card" style="margin:12px 0" onsubmit="providerSubmit(event,'${provider}')"><label>${t('name')}</label><input id="provName" required><label>${provider==='google'?t('gmail'):t('telegramUser')}</label><input id="provId" required><p class="help">${lang==='km'?'ការចូលសាកល្បងក្នុងស្រុក មិនមែន OAuth ពិតទេ។':'Local demo entry, not verified OAuth.'}</p><button class="btn" style="width:100%">${t('continue')}</button><button type="button" class="btn ghost" style="width:100%;margin-top:8px" onclick="document.getElementById('providerBox').innerHTML=''">← ${t('back')}</button></form>`;
}
async function providerSubmit(e,provider){e.preventDefault();try{const d=await api('/api/auth/login',{method:'POST',body:JSON.stringify({provider,name:$('#provName').value,identifier:$('#provId').value})});saveLogin(d);}catch(err){toast(err.message)}}
async function emailLogin(e){e.preventDefault();try{const d=await api('/api/auth/login',{method:'POST',body:JSON.stringify({identifier:$('#loginId').value,password:$('#loginPass').value})});saveLogin(d);}catch(err){toast(err.message)}}
function saveLogin(d){token=d.token;localStorage.setItem('pe-token-'+MODE,token);state.user=d.user;state.view='app';loadEvents();}
function clientRegister(){
  return `<main class="wrap"><div class="card form" style="margin-top:48px"><div style="text-align:center"><div class="brand" style="margin:0;font-size:30px">PlanEssential</div><h2>${t('registerEmail')}</h2></div>
  <form onsubmit="registerStart(event)"><label>${t('email')}</label><input id="regEmail" type="email" required value="${esc(state.regEmail)}"><button class="btn" style="width:100%;margin-top:14px">${t('sendCode')}</button></form>
  ${state.regCode?`<div class="card" style="margin-top:16px"><p class="muted">${lang==='km'?'របៀបសាកល្បង៖ កូដរបស់អ្នកគឺ':'Demo mode: your code is'} <b>${esc(state.regCode)}</b></p><form onsubmit="registerComplete(event)"><label>${t('code')}</label><input id="regCode" required><label>${t('name')}</label><input id="regName" required><label>${t('phone')}</label><input id="regPhone"><label>${t('password')}</label><input id="regPass" type="password" required minlength="6"><button class="btn" style="width:100%;margin-top:14px">${t('createAccount')}</button></form></div>`:''}
  <div style="text-align:center;margin-top:18px">${langToggle()}</div></div></main>`;
}
async function registerStart(e){e.preventDefault();try{const d=await api('/api/auth/register/start',{method:'POST',body:JSON.stringify({email:$('#regEmail').value})});state.regEmail=d.email;state.regCode=d.devCode;render();toast(d.message);}catch(err){toast(err.message)}}
async function registerComplete(e){e.preventDefault();try{const d=await api('/api/auth/register/complete',{method:'POST',body:JSON.stringify({email:state.regEmail,code:$('#regCode').value,name:$('#regName').value,phone:$('#regPhone').value,password:$('#regPass').value})});state.regCode='';saveLogin(d);}catch(err){toast(err.message)}}
async function loadEvents(){try{const d=await api('/api/events');state.events=d.events;state.view='app';render();}catch(err){toast(err.message);state.view='login';render();}}
function clientApp(){
  if(state.event) return eventDetail(state.event);
  return `${header()}<main class="wrap"><div class="row"><h2>${t('yourEvents')}</h2><span class="spacer"></span><button class="btn" onclick="go('create')">+ ${t('createEvent')}</button></div>
  <p class="muted">${esc(state.user?.name||'')} · ${t('demoNote')}</p>
  ${state.events.length?`<div class="grid">${state.events.map(ev=>`<div class="card"><h3>${esc(ev.name)}</h3><p class="muted">${esc(ev.groom)} & ${esc(ev.bride)}<br>${esc(ev.date)} ${esc(ev.mealTime)}<br>${esc(ev.venue)}</p><button class="btn" onclick="openEvent('${ev.id}')">${lang==='km'?'បើក':'Open'}</button></div>`).join('')}</div>`:`<div class="card" style="text-align:center"><h3>${lang==='km'?'មិនទាន់មានកម្មវិធី':'No events yet'}</h3><button class="btn" onclick="go('create')">+ ${t('createEvent')}</button></div>`}
  </main>`;
}
function openEvent(id){state.event=state.events.find(e=>e.id===id);state.tab='dashboard';render();}
function createEventView(){
  const ph=lang==='km'?{name:'ឧ. អាពាហ៍ពិពាហ៍ សុខា និង ដារ៉ា',groom:'ឧ. ដារ៉ា',bride:'ឧ. សុខា',venue:'ឧ. សាលមង្គលការ ភ្នំពេញ',desc:'ឧ. សូមអញ្ជើញចូលរួមថ្ងៃអាពាហ៍ពិពាហ៍របស់យើង',agenda:'ឧ. ភ្ញៀវមកដល់'}:{name:"e.g. Sokha & Dara's Wedding",groom:'e.g. Dara',bride:'e.g. Sokha',venue:'e.g. Wedding hall, Phnom Penh',desc:'e.g. Please join us to celebrate our wedding day',agenda:'e.g. Guest arrival'};
  const types=['Wedding','Engagement','Housewarming','Birthday','Wedding anniversary','Festival'];
  return `${header()}<main class="wrap"><div class="card form" style="max-width:820px"><button class="btn ghost small" onclick="go('app')">← ${t('back')}</button><h2>${t('createEvent')}</h2>
  <form onsubmit="submitEvent(event)">
  <label>${lang==='km'?'ក្របរូបភាពនៃកម្មវិធី':'Cover image'}</label><input id="evCover" type="file" accept="image/*" onchange="coverPreview(event)"><div id="coverBox"></div>
  <label>${lang==='km'?'ឈ្មោះកម្មវិធី':'Event name'} *</label><input id="evName" required placeholder="${ph.name}">
  <label>${lang==='km'?'ជ្រើសរើសប្រភេទគំរូ':'Template / event type'} *</label><select id="evType">${types.map(x=>`<option>${x}</option>`).join('')}</select>
  <div class="two"><div><label>${lang==='km'?'កូនប្រុសនាម':'Groom name'} *</label><input id="evGroom" required placeholder="${ph.groom}"></div><div><label>${lang==='km'?'កូនស្រីនាម':'Bride name'} *</label><input id="evBride" required placeholder="${ph.bride}"></div></div>
  <div class="two"><div><label>${lang==='km'?'កាលបរិច្ឆេទចាប់ផ្តើមកម្មវិធី':'Event start date'} *</label><input id="evDate" type="date" required></div><div><label>${lang==='km'?'ម៉ោងពិសារភោជនាអាហារ':'Meal time'} *</label><input id="evMeal" type="time" value="17:00" required></div></div>
  <label>${lang==='km'?'ទីតាំងប្រារព្ធពិធី (អាចបំពេញពេលក្រោយបាន)':'Venue (can fill later)'}</label><input id="evVenue" placeholder="${ph.venue}">
  <label>${lang==='km'?'ពិពណ៌នា (មិនចាំបាច់)':'Description (optional)'}</label><textarea id="evDesc" placeholder="${ph.desc}"></textarea>
  <details style="margin-top:16px"><summary><b>${lang==='km'?'របៀបវារៈកម្មវិធី':'Event agenda'}</b></summary><div class="two"><div><label>${lang==='km'?'ថ្ងៃរបៀបវារៈ':'Agenda date'}</label><input id="agDate" type="date"></div><div><label>${lang==='km'?'ម៉ោង':'Time'}</label><input id="agTime" type="time" value="07:00"></div></div><label>${lang==='km'?'ឈ្មោះកម្មវិធីក្នុងរបៀបវារៈ':'Agenda item name'}</label><input id="agName" placeholder="${ph.agenda}"></details>
  <div class="row" style="margin-top:20px"><button type="button" class="btn secondary" onclick="go('app')">${t('back')}</button><span class="spacer"></span><button class="btn">${t('create')}</button></div></form></div></main>`;
}
let coverData='';
function coverPreview(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{coverData=r.result;$('#coverBox').innerHTML=`<img src="${coverData}" style="max-width:100%;border-radius:16px;margin-top:10px"><button type="button" class="btn ghost small" onclick="coverData='';document.querySelector('#coverBox').innerHTML=''">×</button>`};r.readAsDataURL(f);}
async function submitEvent(e){e.preventDefault();const agenda=$('#agName').value?[{date:$('#agDate').value,time:$('#agTime').value,name:$('#agName').value}]:[];
  try{const d=await api('/api/events',{method:'POST',body:JSON.stringify({name:$('#evName').value,type:$('#evType').value,groom:$('#evGroom').value,bride:$('#evBride').value,date:$('#evDate').value,mealTime:$('#evMeal').value,venue:$('#evVenue').value,description:$('#evDesc').value,agenda,cover:coverData})});
  state.events.push(d.event);state.event=d.event;state.tab='dashboard';state.view='app';toast(d.message);render();}catch(err){toast(err.message)}}

function totals(ev){
  const planned=ev.guests.reduce((s,g)=>s+(+g.invited||1),0);
  const confirmed=ev.guests.filter(g=>g.status==='confirmed').reduce((s,g)=>s+(+g.invited||1),0);
  const giftUsd=ev.gifts.reduce((s,g)=>s+(+g.amountUsd||0)+((+g.amountKhr||0)/4000),0);
  const budget=ev.expenses.reduce((s,e)=>s+(+e.budget||0),0);
  const actual=ev.expenses.reduce((s,e)=>s+e.payments.reduce((a,p)=>a+(+p.amount||0),0),0);
  return {planned,confirmed,giftUsd,budget,actual,profit:giftUsd-actual};
}
function eventDetail(ev){
  const tabs=[['dashboard',t('dashboard')],['guests',t('guests')],['expenses',t('expenses')],['gifts',t('gifts')],['template',t('template')],['addTemplate',t('addTemplate')]];
  let content='';
  if(state.tab==='dashboard') content=dashboardTab(ev);
  if(state.tab==='guests') content=guestsTab(ev);
  if(state.tab==='expenses') content=expensesTab(ev);
  if(state.tab==='gifts') content=giftsTab(ev);
  if(state.tab==='template') content=templateTab(ev);
  if(state.tab==='addTemplate') content=addTemplateTab(ev);
  return `${header()}<main class="wrap"><button class="btn ghost small" onclick="state.event=null;loadEvents()">← ${t('yourEvents')}</button><h2>${esc(ev.name)}</h2><p class="muted">${esc(ev.groom)} & ${esc(ev.bride)} · ${esc(ev.date)} ${esc(ev.mealTime)} · ${esc(ev.venue)}</p>
  <div class="tabs">${tabs.map(x=>`<button class="tab ${state.tab===x[0]?'active':''}" onclick="state.tab='${x[0]}';render()">${x[1]}</button>`).join('')}</div>${content}</main>
  <a class="btn support" href="https://t.me/planessential" target="_blank">${t('support')}</a>`;
}
function dashboardTab(ev){const x=totals(ev);return `<div class="grid">
  <div class="card"><h3>${lang==='km'?'ភ្ញៀវដែលបានគ្រោង':'Planned guests'}</h3><div class="price">${x.planned} / ${ev.guestLimit}</div></div>
  <div class="card"><h3>${lang==='km'?'បញ្ជាក់ថានឹងចូលរួម':'Confirmed that will attend'}</h3><div class="price">${x.confirmed}</div></div>
  <div class="card"><h3>${lang==='km'?'ចំណូលចំណងដៃ':'Gift Income'}</h3><div class="price">${money(x.giftUsd)}</div><p class="muted">${Math.round(x.giftUsd*4000).toLocaleString()} ៛ · 1 USD = 4000 KHR</p></div>
  <div class="card"><h3>${lang==='km'?'ចំណេញ / ខាត':'Profit and loss'}</h3><div class="price">${money(x.profit)}</div></div>
  <div class="card"><h3>${t('expenses')}</h3><div class="price">${money(x.actual)} / ${money(x.budget)}</div><p class="muted">${x.budget?Math.round(x.actual/x.budget*100):0}%</p></div>
  <div class="card"><h3>${lang==='km'?'ស្ថានភាពភ្ញៀវ':'Guest Status'}</h3><p>${t('attend')}: ${ev.guests.filter(g=>g.status==='confirmed').length}<br>${lang==='km'?'មិនទាន់ឆ្លើយតប':'Pending'}: ${ev.guests.filter(g=>g.status==='pending').length}<br>${t('decline')}: ${ev.guests.filter(g=>g.status==='declined').length}</p></div></div>`;}
function guestsTab(ev){
  const used=ev.guests.reduce((s,g)=>s+(+g.invited||1),0);
  return `<div class="row"><h3>${lang==='km'?'ការគ្រប់គ្រងភ្ញៀវ':'Guest management'}</h3><span class="badge">${used} / ${ev.guestLimit}</span><span class="spacer"></span><button class="btn secondary small" onclick="state.tab='addTemplate';render()">${lang==='km'?'ថែមចំនួនភ្ញៀវ':'Add guest count'}</button></div>
  <div class="card"><h3>${t('addGuest')}</h3><p class="muted">${lang==='km'?'មានតែឈ្មោះភ្ញៀវប៉ុណ្ណោះដែលត្រូវការ។ ឈ្មោះហៅក្រៅ លេខទូរស័ព្ទ ស្លាក ក្រុម និងកំណត់ចំណាំ អាចទុកទទេបាន។':'Only Guest name is required. Nickname, Phone, Tag, Group and Note are optional.'}</p>
  <form onsubmit="addGuest(event)"><div class="two"><div><label>${t('guestName')} *</label><input id="gName" required><div class="help">${lang==='km'?'ឈ្មោះដែលបង្ហាញលើធៀប':'Name shown on the invitation'}</div></div><div><label>${t('nickname')}</label><input id="gNick"></div></div>
  <div class="two"><div><label>${t('phone')}</label><input id="gPhone"></div><div><label>${t('numberInvited')}</label><input id="gInvited" type="number" min="1" value="1"><div class="help">${lang==='km'?'1 = ភ្ញៀវតែម្នាក់, 2 = ភ្ញៀវ + ម្នាក់ទៀត':'1 = only this guest, 2 = guest + one more person'}</div></div></div>
  <div class="two"><div><label>${t('tag')}</label><input id="gTag"><div class="help">${lang==='km'?'ឧទាហរណ៍នៅខាងក្រៅ៖ គ្រួសារ មិត្តភក្តិ VIP':'Label such as Family, Friend, VIP'}</div></div><div><label>${t('group')}</label><input id="gGroup"><div class="help">${lang==='km'?'គ្រួសារខាងប្រុស ឬខាងស្រី':'Groom family or Bride family'}</div></div></div>
  <label>${t('note')}</label><textarea id="gNote"></textarea><button class="btn" style="margin-top:14px">${t('create')}</button></form></div>
  <div style="overflow:auto;margin-top:16px"><table><tr><th>${t('guestName')}</th><th>${t('status')}</th><th>${t('wish')}</th><th>${t('actions')}</th></tr>
  ${ev.guests.map(g=>`<tr><td><b>${esc(g.name)}</b><br><span class="muted">${esc(g.nickname)} ${esc(g.phone)} · ${g.invited}</span><div id="guest-${g.id}"></div></td><td><span class="badge ${g.status==='confirmed'?'ok':g.status==='declined'?'warn':''}">${esc(g.status)}</span></td><td>${esc(g.wish)}</td>
  <td><div class="row"><button class="btn secondary small" title="Invitation link" onclick="showGuestLink('${g.id}')">➤</button><button class="btn secondary small" title="QR ticket" onclick="showGuestQr('${g.id}')">QR</button><span style="position:relative"><button class="btn secondary small" onclick="toggleMenu('${g.id}')">⋮</button><span id="menu-${g.id}" style="display:none;position:absolute;right:0;top:38px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:8px;z-index:5;min-width:150px"><button class="btn ghost small" style="width:100%" onclick="editGuest('${g.id}')">${t('edit')} ${lang==='km'?'ភ្ញៀវ':'guest'}</button><button class="btn ghost small" style="width:100%" onclick="deleteGuest('${g.id}')">${t('del')} ${lang==='km'?'ភ្ញៀវ':'guest'}</button></span></span></div></td></tr>`).join('')||`<tr><td colspan="4" class="muted">${lang==='km'?'មិនទាន់មានភ្ញៀវ':'No guests yet'}</td></tr>`}</table></div>`;
}
function toggleMenu(id){const el=document.getElementById('menu-'+id);el.style.display=el.style.display==='none'?'block':'none';}
async function refreshEvent(d){if(d.event){state.event=d.event;const i=state.events.findIndex(e=>e.id===d.event.id);if(i>=0)state.events[i]=d.event;}render();}
async function addGuest(e){e.preventDefault();try{const d=await api(`/api/events/${state.event.id}/guests`,{method:'POST',body:JSON.stringify({name:$('#gName').value,nickname:$('#gNick').value,phone:$('#gPhone').value,invited:$('#gInvited').value,tag:$('#gTag').value,group:$('#gGroup').value,note:$('#gNote').value})});await refreshEvent(d);toast(lang==='km'?'បានបន្ថែមភ្ញៀវ':'Guest added');}catch(err){toast(err.message)}}
function guestById(id){return state.event.guests.find(g=>g.id===id);}
function showGuestLink(id){const g=guestById(id);const link=location.origin+'/invite/'+g.inviteCode;document.getElementById('guest-'+id).innerHTML=`<div class="card" style="margin-top:10px"><b>${lang==='km'?'តំណអញ្ជើញ':'Invitation link'}</b><p style="word-break:break-all">${esc(link)}</p><button class="btn small" onclick="navigator.clipboard&&navigator.clipboard.writeText('${link}');toast('Copied')">${lang==='km'?'ចម្លងតំណ':'Copy link'}</button> <a class="btn secondary small" href="${link}" target="_blank">${lang==='km'?'បើក':'Open'}</a></div>`;}
function showGuestQr(id){const g=guestById(id);const link=location.origin+'/invite/'+g.inviteCode;document.getElementById('guest-'+id).innerHTML=`<div class="card" style="margin-top:10px;text-align:center"><h3>${lang==='km'?'សំបុត្រឌីជីថល':'Digital ticket'}</h3><p>${esc(state.event.name)}<br><b>${esc(g.name)}</b><br>${esc(state.event.date)} ${esc(state.event.mealTime)}</p>${qrSvg(link)}<p class="help">${lang==='km'?'សូមបង្ហាញកូដ QR នេះនៅច្រកចូល':'Show this QR at the entrance'}<br>${esc(g.inviteCode)}</p></div>`;}
async function editGuest(id){const g=guestById(id);const name=prompt(t('guestName'),g.name);if(!name)return;try{const d=await api('/api/guests/'+id,{method:'PUT',body:JSON.stringify({...g,name})});await refreshEvent(d);}catch(err){toast(err.message)}}
async function deleteGuest(id){if(!confirm(lang==='km'?'លុបភ្ញៀវនេះ?':'Delete this guest?'))return;try{const d=await api('/api/guests/'+id,{method:'DELETE'});await refreshEvent(d);}catch(err){toast(err.message)}}
function expensesTab(ev){return `<div class="card"><h3>${t('addExpense')}</h3><form onsubmit="addExpense(event)"><div class="two"><div><label>${t('expenseName')} *</label><input id="exName" required></div><div><label>${t('budget')}</label><input id="exBudget" type="number" step="0.01"></div></div><label>${t('note')}</label><textarea id="exNote"></textarea><div class="two"><div><label>${t('deposit')} ($)</label><input id="exDeposit" type="number" step="0.01"></div><div><label>${t('date')}</label><input id="exDate" type="date"></div></div><button class="btn" style="margin-top:14px">${t('create')}</button></form></div>
<div style="overflow:auto;margin-top:16px"><table><tr><th>${t('expenseName')}</th><th>${t('budget')}</th><th>${lang==='km'?'បានបង់':'Actual'}</th><th>${lang==='km'?'នៅសល់':'Remaining'}</th><th>${t('status')}</th></tr>${ev.expenses.map(e=>{const actual=e.payments.reduce((s,p)=>s+p.amount,0);return `<tr><td>${esc(e.name)}<br><span class="muted">${esc(e.note)}</span></td><td>${money(e.budget)}</td><td>${money(actual)}</td><td>${money(e.budget-actual)}</td><td>${actual>=e.budget&&e.budget?'Paid':actual?'Partly paid':'Unpaid'}</td></tr>`}).join('')}</table></div>`;}
async function addExpense(e){e.preventDefault();const dep=+$('#exDeposit').value||0;try{const d=await api(`/api/events/${state.event.id}/expenses`,{method:'POST',body:JSON.stringify({name:$('#exName').value,budget:$('#exBudget').value,note:$('#exNote').value,payments:dep?[{description:'Deposit',date:$('#exDate').value,amount:dep}]:[]})});await refreshEvent(d);}catch(err){toast(err.message)}}
function giftsTab(ev){const x=totals(ev);return `<div class="grid"><div class="card"><h3>${t('gifts')}</h3><div class="price">${money(x.giftUsd)}</div><p class="muted">${Math.round(x.giftUsd*4000).toLocaleString()} ៛</p></div>
<div class="card"><h3>${t('scan')}</h3><form onsubmit="scanGuest(event)"><label>${lang==='km'?'បិទភ្ជាប់តំណ ឬកូដ QR':'Paste invitation link or code'}</label><input id="scanCode"><button class="btn" style="margin-top:12px">${t('scan')}</button></form><div id="scanResult"></div></div></div>
<div class="card" style="margin-top:16px"><h3>${t('addGift')}</h3><form onsubmit="addGift(event)"><label>${t('guestName')}</label><select id="giftGuest">${ev.guests.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select><div class="two"><div><label>${t('amountUsd')}</label><input id="giftUsd" type="number" step="0.01"></div><div><label>${t('amountKhr')}</label><input id="giftKhr" type="number" step="1"></div></div><label>${t('note')}</label><textarea id="giftNote"></textarea><button class="btn" style="margin-top:14px">${t('create')}</button></form></div>
<div style="overflow:auto;margin-top:16px"><table><tr><th>${t('guestName')}</th><th>USD</th><th>KHR</th><th>${t('note')}</th></tr>${ev.gifts.map(g=>`<tr><td>${esc(g.guestName)}</td><td>${money(g.amountUsd)}</td><td>${Number(g.amountKhr||0).toLocaleString()} ៛</td><td>${esc(g.note)}</td></tr>`).join('')}</table></div>`;}
async function addGift(e){e.preventDefault();try{const d=await api(`/api/events/${state.event.id}/gifts`,{method:'POST',body:JSON.stringify({guestId:$('#giftGuest').value,amountUsd:$('#giftUsd').value,amountKhr:$('#giftKhr').value,note:$('#giftNote').value})});await refreshEvent(d);}catch(err){toast(err.message)}}
async function scanGuest(e){e.preventDefault();try{const d=await api(`/api/events/${state.event.id}/scan`,{method:'POST',body:JSON.stringify({code:$('#scanCode').value})});$('#scanResult').innerHTML=`<div class="card" style="margin-top:12px"><b>${esc(d.guest.name)}</b><p class="muted">${esc(d.event.name)} · ${d.guest.invited} · ${esc(d.guest.status)}</p><button class="btn small" onclick="document.querySelector('#giftGuest').value='${d.guest.id}';toast('${esc(d.guest.name)}')">${t('addGift')}</button></div>`;}catch(err){toast(err.message)}}
function templateTab(ev){const s=ev.templateSettings||{};return `<div class="grid"><div class="card invite"><p class="muted">${esc(ev.templateName)}</p><div class="names">${esc(ev.groom)} & ${esc(ev.bride)}</div><p>${esc(ev.date)} ${esc(ev.mealTime)}<br>${esc(ev.venue)}</p><p>${esc(s.message||ev.description||'')}</p></div>
<div class="card"><h3>${lang==='km'?'កែប្រែគំរូ':'Edit template'}</h3><form onsubmit="saveTemplate(event)"><div class="two"><div><label>${lang==='km'?'ពណ៌ចម្បង':'Main colour'}</label><input id="tplMain" type="color" value="${esc(s.mainColor||'#bd4f74')}"></div><div><label>${lang==='km'?'ពណ៌ផ្ទៃខាងក្រោយ':'Background colour'}</label><input id="tplBg" type="color" value="${esc(s.backgroundColor||'#fff7fa')}"></div></div>
<label>${lang==='km'?'តន្ត្រីផ្ទៃខាងក្រោយ':'Background music'}</label><select id="tplMusic"><option>Music2</option><option>Music1</option><option>None</option></select>
<label>${lang==='km'?'សារអញ្ជើញ':'Invitation message'}</label><textarea id="tplMsg">${esc(s.message||'')}</textarea>
<label>Google Maps URL</label><input id="tplMap" value="${esc(s.mapsUrl||'')}">
<label>KHQR USD</label><input type="file" accept="image/*"><label>KHQR KHR</label><input type="file" accept="image/*">
<button class="btn" style="margin-top:14px">${t('save')}</button></form></div></div>`;}
async function saveTemplate(e){e.preventDefault();try{const d=await api('/api/events/'+state.event.id,{method:'PUT',body:JSON.stringify({templateSettings:{mainColor:$('#tplMain').value,backgroundColor:$('#tplBg').value,music:$('#tplMusic').value,message:$('#tplMsg').value,mapsUrl:$('#tplMap').value}})});await refreshEvent(d);toast(lang==='km'?'បានរក្សាទុក':'Saved');}catch(err){toast(err.message)}}
function addTemplateTab(ev){const cats=['Wedding','Engagement','Housewarming','Birthday','Anniversary','Festival'];
return `<h3>${t('addTemplate')} <span class="badge">1 / 10</span></h3><div class="card"><h3>${t('guestPacks')}</h3><div class="grid">${state.packs.map(p=>`<div class="card"><b>+${p.guests}</b><div class="price">${money(p.price)}</div><button class="btn small" onclick="requestPack('${p.id}')">${t('buy')}</button></div>`).join('')}</div><p class="help">${t('pending')}</p></div>
${cats.map(cat=>`<h3>${cat}</h3><div class="grid">${state.templates.filter(x=>x.category===cat).map(x=>`<div class="card"><h3>${esc(x.name)}</h3><p class="muted">${x.price?money(x.price)+' +'+x.bonusGuests+' guests':lang==='km'?'ឥតគិតថ្លៃ':'Free'}</p>${x.price?`<button class="btn small" onclick="requestTemplate('${x.id}')">${t('buy')} ${money(x.price)}</button>`:`<span class="badge ok">${lang==='km'?'កំពុងប្រើ':'In use'}</span>`}</div>`).join('')}</div>`).join('')}`;}
async function requestPack(id){const p=state.packs.find(x=>x.id===id);try{const d=await api(`/api/events/${state.event.id}/requests`,{method:'POST',body:JSON.stringify({type:'guest_pack',label:'+'+p.guests+' guests',amount:p.price,guests:p.guests,method:'KHQR'})});await refreshEvent(d);toast(d.message);}catch(err){toast(err.message)}}
async function requestTemplate(id){const x=state.templates.find(tpl=>tpl.id===id);try{const d=await api(`/api/events/${state.event.id}/requests`,{method:'POST',body:JSON.stringify({type:'template',label:x.name,amount:x.price,templateId:x.id,bonusGuests:x.bonusGuests,method:'KHQR'})});await refreshEvent(d);toast(d.message);}catch(err){toast(err.message)}}
function inviteView(){
  const {event:ev,guest:g}=state.invite;
  return `${header()}<main class="wrap"><div class="card invite"><p class="muted">${lang==='km'?'សូមគោរពអញ្ជើញ':'Respectfully invite'}</p><div class="names">${esc(ev.groom)} & ${esc(ev.bride)}</div><h2>${esc(ev.name)}</h2><p><b>${esc(g.name)}</b> · ${g.invited}</p><p>${esc(ev.date)} ${esc(ev.mealTime)}<br>${esc(ev.venue)}</p><p class="muted">${esc(ev.description||'')}</p>
  ${(ev.agenda||[]).map(a=>`<p>${esc(a.date)} ${esc(a.time)} — ${esc(a.name)}</p>`).join('')}
  ${ev.venue?`<p><a class="btn secondary" target="_blank" href="https://www.google.com/maps/search/${encodeURIComponent(ev.venue)}">Google Map</a></p>`:''}
  <hr><h3>${lang==='km'?'បញ្ជាក់ពីវត្តមានអ្នក':'Confirm your attendance'}</h3><form onsubmit="submitRsvp(event)"><div class="row" style="justify-content:center"><button type="button" class="btn" onclick="rsvpStatus='confirmed';toast('${t('attend')}')">✓ ${t('attend')}</button><button type="button" class="btn secondary" onclick="rsvpStatus='declined';toast('${t('decline')}')">✗ ${t('decline')}</button></div><label>${t('wish')}</label><textarea id="rsvpWish">${esc(g.wish||'')}</textarea><button class="btn" style="margin-top:14px">${t('sendWish')}</button></form>
  <p class="help">KHQR · PlanEssential</p></div></main>`;
}
let rsvpStatus='confirmed';
async function submitRsvp(e){e.preventDefault();const code=location.pathname.split('/').pop();try{const d=await api('/api/invite/'+code+'/rsvp',{method:'POST',body:JSON.stringify({status:rsvpStatus,wish:$('#rsvpWish').value})});state.invite.guest=d.guest;toast(lang==='km'?'បានផ្ញើសារជូនពរដោយជោគជ័យ':'Wish sent successfully');render();}catch(err){toast(err.message)}}

function adminLogin(){
  return `${header()}<main class="wrap"><div class="card form"><h2>${t('adminLogin')}</h2><button class="btn" style="width:100%" onclick="adminDemo()">${t('demoAdmin')}</button>
  <form onsubmit="adminSubmit(event)"><label>${t('email')}</label><input id="adminEmail" type="email" required><label>${t('password')}</label><input id="adminPass" type="password" required><button class="btn secondary" style="width:100%;margin-top:14px">${t('signin')}</button></form>
  <p class="help">Demo: admin@planessential.local / admin123</p><div style="text-align:center;margin-top:18px">${langToggle()}</div></div></main>`;
}
async function adminDemo(){try{const d=await api('/api/admin/login',{method:'POST',body:JSON.stringify({demo:true})});token=d.token;localStorage.setItem('pe-token-admin',token);state.user=d.user;await loadAdmin();}catch(e){toast(e.message)}}
async function adminSubmit(e){e.preventDefault();try{const d=await api('/api/admin/login',{method:'POST',body:JSON.stringify({email:$('#adminEmail').value,password:$('#adminPass').value})});token=d.token;localStorage.setItem('pe-token-admin',token);state.user=d.user;await loadAdmin();}catch(err){toast(err.message)}}
async function loadAdmin(){try{state.admin=await api('/api/admin/data');state.view='admin';render();}catch(e){state.user=null;render();}}
function adminGo(view){state.adminView=view;render();}
function adminApp(){
  const a=state.admin; if(!a) return adminLogin();
  let content='';
  if(state.adminView==='dashboard'){
    const gift=a.gifts.reduce((s,g)=>s+g.amountUsd+g.amountKhr/4000,0);
    content=`<div class="grid"><div class="card"><h3>${t('totalClients')}</h3><div class="price">${a.clients.length}</div></div><div class="card"><h3>${t('totalEvents')}</h3><div class="price">${a.events.length}</div></div><div class="card"><h3>${t('totalGuests')}</h3><div class="price">${a.guests.length}</div></div><div class="card"><h3>${t('pendingRequests')}</h3><div class="price">${a.requests.filter(r=>r.status==='pending').length}</div></div><div class="card"><h3>${t('gifts')}</h3><div class="price">${money(gift)}</div></div></div>
    <h3>${t('requests')}</h3>${requestsTable(a.requests.slice(0,5))}`;
  }
  if(state.adminView==='clients') content=`<div class="card"><h3>${t('clients')}</h3><form onsubmit="addClient(event)"><div class="two"><div><label>${t('name')}</label><input id="cName" required></div><div><label>${t('email')}</label><input id="cEmail" type="email"></div></div><button class="btn" style="margin-top:12px">${t('create')}</button></form></div>
  <div style="overflow:auto;margin-top:16px"><table><tr><th>${t('name')}</th><th>${t('email')}</th><th>${t('limit')}</th><th>${t('status')}</th><th>${t('actions')}</th></tr>${a.clients.map(c=>`<tr><td><b>${esc(c.name)}</b><br><span class="muted">Demo</span></td><td>${esc(c.email)}<br>${esc(c.phone)}</td><td>${c.guestLimit}</td><td><span class="badge ${c.status==='active'?'ok':'warn'}">${esc(c.status)}</span></td><td><button class="btn secondary small" onclick="adjustClient('${c.id}')">+10</button> <button class="btn ghost small" onclick="suspendClient('${c.id}')">${c.status==='suspended'?'Reactivate':'Suspend'}</button></td></tr>`).join('')}</table></div>`;
  if(state.adminView==='events') content=`<div style="overflow:auto"><table><tr><th>${t('events')}</th><th>${t('owner')}</th><th>${t('date')}</th><th>${t('guests')}</th><th>${t('gifts')}</th><th>${t('expenses')}</th><th>${t('template')}</th></tr>${a.events.map(ev=>`<tr><td><b>${esc(ev.name)}</b><br><span class="muted">${esc(ev.type)} · ${esc(ev.venue)}</span><details><summary>${t('guests')}</summary>${ev.guests.map(g=>`<p>${esc(g.name)} · ${esc(g.status)} · ${esc(g.wish)}</p>`).join('')||'<p class="muted">-</p>'}</details></td><td>${esc(ev.client?.name||'')}</td><td>${esc(ev.date)} ${esc(ev.mealTime)}</td><td>${ev.guests.length} / ${ev.guestLimit}</td><td>${money(ev.gifts.reduce((s,g)=>s+g.amountUsd+g.amountKhr/4000,0))}</td><td>${money(ev.expenses.reduce((s,e)=>s+e.payments.reduce((x,p)=>x+p.amount,0),0))}</td><td>${esc(ev.templateName)}</td></tr>`).join('')}</table></div>`;
  if(state.adminView==='requests') content=requestsTable(a.requests);
  if(state.adminView==='templates') content=`<div class="card"><h3>${t('templates')}</h3><form onsubmit="addTemplateAdmin(event)"><div class="two"><div><label>${t('name')}</label><input id="tplName" required></div><div><label>${lang==='km'?'ប្រភេទ':'Category'}</label><select id="tplCat"><option>Wedding</option><option>Engagement</option><option>Housewarming</option><option>Birthday</option><option>Anniversary</option><option>Festival</option></select></div></div><div class="two"><div><label>${t('pricing')} ($)</label><input id="tplPrice" type="number" step="0.01"></div><div><label>Bonus guests</label><input id="tplBonus" type="number"></div></div><button class="btn" style="margin-top:12px">${t('create')}</button></form></div><div class="grid" style="margin-top:16px">${a.templates.map(x=>`<div class="card"><h3>${esc(x.name)}</h3><p class="muted">${esc(x.category)} · ${money(x.price)} · +${x.bonusGuests}</p><button class="btn secondary small" onclick="toggleTemplate('${x.id}',${!x.active})">${x.active?'Deactivate':'Activate'}</button></div>`).join('')}</div>`;
  if(state.adminView==='pricing') content=`<div class="card"><h3>${t('guestPacks')}</h3><p class="muted">${t('freeGuests')}: ${a.settings.freeGuestLimit}</p>${a.packs.map((p,i)=>`<div class="two"><div><label>+ guests</label><input id="packGuests${i}" type="number" value="${p.guests}"></div><div><label>Price ($)</label><input id="packPrice${i}" type="number" step="0.01" value="${p.price}"></div></div>`).join('')}<button class="btn" style="margin-top:14px" onclick="savePacks()">${t('save')}</button></div>`;
  if(state.adminView==='settings') content=`<div class="card form"><h3>${t('settings')}</h3><form onsubmit="saveSettings(event)"><label>${t('name')}</label><input id="setName" value="${esc(a.settings.adminName)}"><label>${t('email')}</label><input id="setEmail" value="${esc(a.settings.adminEmail)}"><label>Telegram</label><input id="setTelegram" value="${esc(a.settings.telegram)}"><label>Facebook</label><input id="setFacebook" value="${esc(a.settings.facebook)}"><label>1 USD = KHR</label><input id="setRate" type="number" value="${a.settings.exchangeRate}"><label>${t('freeGuests')}</label><input id="setFree" type="number" value="${a.settings.freeGuestLimit}"><button class="btn" style="margin-top:14px">${t('save')}</button></form></div>`;
  return `${header()}<main class="wrap"><p class="muted">${t('demoNote')} ${lang==='km'?'Admin និង Client មានទិន្នន័យដាច់ដោយឡែក មិនទាន់ sync ផ្ទាល់ទេ។':'Admin and Client have separate data and do not live-sync yet.'}</p>${content}</main>`;
}
function requestsTable(reqs){
  const a=state.admin;
  return `<div style="overflow:auto"><table><tr><th>${t('requests')}</th><th>${t('clients')}</th><th>${t('events')}</th><th>${t('pricing')}</th><th>${t('method')}</th><th>${t('status')}</th><th>${t('actions')}</th></tr>${reqs.map(r=>{const c=a.clients.find(x=>x.id===r.clientId);const ev=a.events.find(x=>x.id===r.eventId);return `<tr><td><b>${esc(r.label)}</b><br><span class="muted">${esc(r.type)}</span></td><td>${esc(c?.name||'')}</td><td>${esc(ev?.name||'')}</td><td>${money(r.amount)}</td><td><select id="method-${r.id}">${['ABA','Wing','KHQR','Cash','Other'].map(m=>`<option ${r.method===m?'selected':''}>${m}</option>`).join('')}</select></td><td><span class="badge ${r.status==='approved'?'ok':r.status==='pending'?'warn':''}">${esc(r.status)}</span></td><td>${r.status==='pending'?`<button class="btn small" onclick="decideRequest('${r.id}','approve')">${t('approve')}</button> <button class="btn ghost small" onclick="decideRequest('${r.id}','reject')">${t('reject')}</button>`:''}</td></tr>`}).join('')}</table></div>`;
}
async function decideRequest(id,action){try{await api(`/api/admin/requests/${id}/${action}`,{method:'POST',body:JSON.stringify({method:document.getElementById('method-'+id)?.value})});await loadAdmin();}catch(e){toast(e.message)}}
async function addClient(e){e.preventDefault();try{await api('/api/admin/clients',{method:'POST',body:JSON.stringify({name:$('#cName').value,email:$('#cEmail').value})});await loadAdmin();}catch(err){toast(err.message)}}
async function adjustClient(id){try{await api(`/api/admin/clients/${id}/adjust`,{method:'POST',body:JSON.stringify({guests:10})});await loadAdmin();}catch(e){toast(e.message)}}
async function suspendClient(id){try{await api(`/api/admin/clients/${id}/suspend`,{method:'POST',body:'{}'});await loadAdmin();}catch(e){toast(e.message)}}
async function addTemplateAdmin(e){e.preventDefault();try{await api('/api/admin/templates',{method:'POST',body:JSON.stringify({name:$('#tplName').value,category:$('#tplCat').value,price:$('#tplPrice').value,bonusGuests:$('#tplBonus').value})});await loadAdmin();}catch(err){toast(err.message)}}
async function toggleTemplate(id,active){try{await api('/api/admin/templates/'+id,{method:'PUT',body:JSON.stringify({active})});await loadAdmin();}catch(e){toast(e.message)}}
async function savePacks(){const packs=state.admin.packs.map((p,i)=>({id:p.id,guests:+document.getElementById('packGuests'+i).value,price:+document.getElementById('packPrice'+i).value}));try{await api('/api/admin/packs',{method:'PUT',body:JSON.stringify({packs})});await loadAdmin();toast('Saved');}catch(e){toast(e.message)}}
async function saveSettings(e){e.preventDefault();try{await api('/api/admin/settings',{method:'PUT',body:JSON.stringify({adminName:$('#setName').value,adminEmail:$('#setEmail').value,telegram:$('#setTelegram').value,facebook:$('#setFacebook').value,exchangeRate:$('#setRate').value,freeGuestLimit:$('#setFree').value})});await loadAdmin();toast('Saved');}catch(err){toast(err.message)}}

function render(){
  document.documentElement.lang=lang==='km'?'km':'en';
  document.title=MODE==='admin'?'PlanEssential Admin':'PlanEssential';
  let html='';
  if(MODE==='admin') html=state.user?adminApp():adminLogin();
  else if(location.pathname.startsWith('/invite/')&&state.invite) html=inviteView();
  else if(state.view==='login') html=clientLogin();
  else if(state.view==='register') html=clientRegister();
  else if(state.view==='create') html=createEventView();
  else if(state.view==='app'&&state.user) html=clientApp();
  else html=clientHome();
  $('#app').innerHTML=html;
}
async function init(){
  try{
    const d=await api('/api/bootstrap');
    state.user=d.user;state.packs=d.packs;state.templates=d.templates;state.settings=d.settings;
    if(MODE==='client'&&location.pathname.startsWith('/invite/')){
      state.invite=await api('/api/invite/'+location.pathname.split('/').pop());
    }else if(MODE==='client'&&state.user){
      const ev=await api('/api/events');state.events=ev.events;state.view='app';
    }else if(MODE==='admin'&&state.user){
      state.admin=await api('/api/admin/data');state.view='admin';
    }
  }catch(e){console.warn(e);}
  render();
}
init();
