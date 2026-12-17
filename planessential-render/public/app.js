const MODE=window.APP_MODE||'client';
let lang=localStorage.getItem('pe-lang')||'km';
let token=localStorage.getItem('pe-token-'+MODE)||'';
let state={user:null,packs:[],templates:[],settings:{},events:[],event:null,tab:'dashboard',view:'home',admin:null,adminView:'dashboard',adminEventId:null,adminEventTab:'summary',invite:null,regEmail:'',regCode:''};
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
  if(MODE==='admin') return `<div class="top admin-top"><div class="topin"><div class="brand admin-brand"><span class="heart-mini">♡</span><span>PlanEssential <small>Admin</small></span></div>${langToggle()}${state.user?`<span class="admin-user-chip">${esc(state.user.name||'Admin')}</span><button class="btn secondary small" onclick="logout()">${t('logout')}</button>`:''}</div></div>`;
  return `<div class="top"><div class="topin"><div class="brand">PlanEssential</div><nav class="nav"><a href="#features">${t('features')}</a><a href="#how">${t('how')}</a><a href="#pricing">${t('pricing')}</a><a href="#faq">${t('faq')}</a><a href="#contact">${t('contact')}</a></nav>${langToggle()}${state.user?`<button class="btn small" onclick="go('app')">${t('yourEvents')}</button><button class="btn secondary small" onclick="logout()">${t('logout')}</button>`:`<button class="btn secondary small" onclick="go('login')">${t('signin')}</button><button class="btn small" onclick="go('register')">${t('register')}</button>`}</div></div>`;
}
function go(view){state.view=view;render();window.scrollTo(0,0);}
function logout(){token='';localStorage.removeItem('pe-token-'+MODE);state.user=null;state.event=null;state.admin=null;state.adminView='dashboard';state.adminEventId=null;state.view='home';render();}
function qrSvg(text){
  let h=0;for(const c of text)h=(h*31+c.charCodeAt(0))>>>0;let cells='';
  for(let y=0;y<21;y++)for(let x=0;x<21;x++){h=(h*1103515245+12345)>>>0;const corner=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);const on=corner?((x===0||x===6||y===0||y===6||(x>1&&x<5&&y>1&&y<5)||(x>14&&x<18&&y>1&&y<5)||(x>1&&x<5&&y>14&&y<18))):(h%3===0);if(on)cells+=`<rect x="${x}" y="${y}" width="1" height="1"/>`;}
  return `<div class="qr"><svg viewBox="0 0 21 21" fill="#3a2430">${cells}</svg></div>`;
}


const IMG={
 hero:'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80',
 roses:'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
 couple:'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
 bride:'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
 table:'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
 party:'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
 rings:'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
 garden:'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80'
};
const IMG_LIST=[IMG.hero,IMG.roses,IMG.couple,IMG.bride,IMG.table,IMG.party,IMG.rings,IMG.garden];
function pic(seed=0){const n=Math.abs([...String(seed)].reduce((a,c)=>a+c.charCodeAt(0),0));return IMG_LIST[n%IMG_LIST.length];}
function templatePic(x,i=0){const key=((x&&x.name)||'')+' '+((x&&x.category)||'');if(/rose|pastel|lotus/i.test(key))return IMG.roses;if(/khmer|gold|royal/i.test(key))return IMG.rings;if(/garden|green/i.test(key))return IMG.garden;if(/house|home/i.test(key))return IMG.table;if(/birthday|festival|party/i.test(key))return IMG.party;if(/engage/i.test(key))return IMG.couple;return pic(key||i);}
function eventPic(ev,i=0){return ev&&ev.cover?ev.cover:pic((ev&&ev.id)||(ev&&ev.name)||i);}
function authShell(title,inner,extra=''){
 return `<main class="auth-page"><div class="auth-card">
 <button type="button" class="back-pill" onclick="go('home')">← ${t('back')}</button>
 <div class="auth-picture"><img src="${IMG.roses}" alt="PlanEssential wedding roses"><span class="heart-logo">♡</span></div>
 <div class="auth-body"><div class="auth-brand">PlanEssential</div><p class="auth-subtitle">${lang==='km'?'ធៀបអញ្ជើញឌីជីថលសម្រាប់កម្មវិធីរបស់អ្នក':'Digital invitations for your special event'}</p><h2>${title}</h2>${inner}${extra}
 <div class="auth-footer">${langToggle()}<p class="help">1.2.3 - Nov, 2026</p></div></div></div></main>`;
}

function clientHome(){
  const feat=lang==='km'?[
    ['បង្កើតកម្មវិធី','បញ្ចូលឈ្មោះកូនប្រុស កូនស្រី ថ្ងៃ ម៉ោង និងទីតាំងក្នុងទម្រង់តែមួយ។','✦',IMG.hero],
    ['ឌីហ្សាញធៀប','ជ្រើសគំរូស្រស់ៗ កែពណ៌ សារ រូបភាព និងតន្ត្រីឱ្យសមនឹងកម្មវិធី។','♡',IMG.roses],
    ['បញ្ជីភ្ញៀវ','គ្រប់គ្រងឈ្មោះភ្ញៀវ ចំនួនអញ្ជើញ ក្រុម និងស្ថានភាពយ៉ាងងាយ។','☰',IMG.table],
    ['តំណអញ្ជើញ និង QR','ភ្ញៀវម្នាក់ៗមានតំណ និងសំបុត្រ QR ផ្ទាល់ខ្លួនសម្រាប់ផ្ញើតាម Telegram។','▦',IMG.couple],
    ['RSVP','ភ្ញៀវឆ្លើយថាចូលរួម ឬបដិសេធ ព្រមទាំងផ្ញើសារជូនពរបានភ្លាមៗ។','✓',IMG.bride],
    ['ការចំណាយ','កត់ថវិកា ប្រាក់កក់ និងប្រាក់នៅសល់ ដើម្បីដឹងចំណាយពិតប្រាកដ។','◈',IMG.party],
    ['ចំណងដៃ / KHQR','កត់ចំណងដៃជា USD និងរៀល ហើយមើលសរុបក្នុងផ្ទាំងតែមួយ។','♥',IMG.rings],
    ['ស្កេន QR','ស្កេន ឬបិទភ្ជាប់កូដភ្ញៀវ ដើម្បីបញ្ជាក់វត្តមាន និងកត់ចំណងដៃរហ័ស។','◎',IMG.garden]
  ]:[
    ['Create event','Add couple names, date, meal time and venue in one simple form.','✦',IMG.hero],
    ['Design invitation','Choose beautiful templates and edit colours, message, photos and music.','♡',IMG.roses],
    ['Guest list','Manage guest names, party size, groups and status with ease.','☰',IMG.table],
    ['Invitation link & QR','Every guest gets a personal link and QR ticket to share by Telegram.','▦',IMG.couple],
    ['RSVP','Guests reply Attend or Decline and send a wish message instantly.','✓',IMG.bride],
    ['Expenses','Track budget, deposits and remaining balance clearly.','◈',IMG.party],
    ['Wedding gifts / KHQR','Record gifts in USD and riel and see totals in one dashboard.','♥',IMG.rings],
    ['Scan QR','Scan or paste a guest code to check in and record gifts quickly.','◎',IMG.garden]
  ];
  const steps=lang==='km'?['ចុះឈ្មោះដោយអ៊ីមែល','បង្កើតកម្មវិធី','ឌីហ្សាញធៀប','បន្ថែមភ្ញៀវ និងផ្ញើតំណ','ភ្ញៀវឆ្លើយ RSVP','គ្រប់គ្រងចំណាយ និងចំណងដៃ']:['Register with email','Create event','Design invitation','Add guests and send links','Guests RSVP','Manage expenses and gifts'];
  const shownTemplates=(state.templates&&state.templates.length?state.templates.slice(0,4):[{name:'Rose Gold',category:'Wedding',price:25,bonusGuests:150},{name:'Khmer Gold',category:'Wedding',price:20,bonusGuests:100},{name:'Pastel Bloom',category:'Wedding',price:15,bonusGuests:100},{name:'Garden Green',category:'Wedding',price:20,bonusGuests:100}]);
  return `${header()}<section class="hero"><div class="hero-inner"><div class="hero-copy"><span class="eyebrow">PlanEssential · ${lang==='km'?'ធៀបឌីជីថល':'Digital invitation'}</span><h1>${t('heroTitle')}</h1><p>${t('heroText')}</p><div class="row hero-actions"><button class="btn" onclick="go('register')">${t('registerEmail')}</button><button class="btn secondary" onclick="go('login')">${t('signin')}</button></div><div class="hero-stats"><span><b>20</b>${lang==='km'?'ភ្ញៀវឥតគិតថ្លៃ':'free guests'}</span><span><b>QR</b>${lang==='km'?'សំបុត្រភ្ញៀវ':'guest ticket'}</span><span><b>KHQR</b>${lang==='km'?'ចំណងដៃ':'wedding gifts'}</span></div><p class="help">${t('demoNote')}</p></div><div class="hero-photo"><img src="${IMG.hero}" alt="Wedding couple"><div class="hero-photo-card"><img src="${IMG.roses}" alt="Pink roses"><div><b>${lang==='km'?'ធៀបស្រស់សម្រាប់ថ្ងៃពិសេស':'A beautiful invitation for your day'}</b><span>RSVP · QR · KHQR</span></div></div></div></div></section>
  <main class="wrap"><section id="features" class="section"><p class="section-kicker">PlanEssential</p><h2>${t('features')}</h2><div class="grid feature-grid">${feat.map(f=>`<article class="card picture-card"><div class="card-picture"><img src="${f[3]}" alt="${esc(f[0])}" loading="lazy"><span class="feature-icon">${f[2]}</span></div><div class="picture-card-body"><h3>${esc(f[0])}</h3><p class="muted">${esc(f[1])}</p></div></article>`).join('')}</div></section>
  <section class="section template-showcase"><p class="section-kicker">${t('templates')}</p><h2>${lang==='km'?'គំរូធៀបពេញនិយម':'Popular invitation templates'}</h2><div class="grid template-grid">${shownTemplates.map((x,i)=>`<article class="card picture-card template-card"><div class="card-picture tall"><img src="${templatePic(x,i)}" alt="${esc(x.name)}" loading="lazy"><span class="template-badge">${x.price?money(x.price):(lang==='km'?'ឥតគិតថ្លៃ':'Free')}</span></div><div class="picture-card-body"><h3>${esc(x.name)}</h3><p class="muted">${esc(x.category||'Wedding')}${x.bonusGuests?' · +'+x.bonusGuests+' '+(lang==='km'?'ភ្ញៀវ':'guests'):''}</p><button class="btn secondary small" onclick="go('register')">${lang==='km'?'ប្រើគំរូនេះ':'Use this template'}</button></div></article>`).join('')}</div></section>
  <section id="how" class="section"><p class="section-kicker">PlanEssential</p><h2>${t('how')}</h2><div class="how-banner"><img src="${IMG.table}" alt="Wedding table"><div><h3>${lang==='km'?'ពីការបង្កើតកម្មវិធី ដល់ថ្ងៃពិធី':'From creating your event to the wedding day'}</h3><p>${lang==='km'?'រៀបចំធៀប ភ្ញៀវ RSVP ចំណាយ និងចំណងដៃក្នុងកន្លែងតែមួយ។':'Prepare invitations, guests, RSVP, expenses and gifts in one place.'}</p></div></div><div class="grid steps-grid">${steps.map((s,i)=>`<div class="card step-card"><span class="step-number">${i+1}</span><h3>${esc(s)}</h3></div>`).join('')}</div></section>
  <section id="pricing" class="section"><p class="section-kicker">PlanEssential</p><h2>${t('pricing')}</h2><div class="grid pricing-grid"><div class="card price-card featured-price"><span class="badge">${lang==='km'?'ចាប់ផ្តើម':'Start'}</span><h3>${t('startFree')}</h3><div class="price">$0</div><p class="muted">${t('freeGuests')}</p><button class="btn" onclick="go('register')">${t('register')}</button></div><div class="card price-card"><h3>${t('guestPacks')}</h3>${state.packs.map(p=>`<p class="pack-row"><span>+${p.guests} ${lang==='km'?'ភ្ញៀវ':'guests'}</span><b>${money(p.price)}</b></p>`).join('')}</div><div class="card price-card"><h3>${t('templates')}</h3><div class="price">$15–$25</div><p class="muted">${lang==='km'?'ជាមួយភ្ញៀវបន្ថែម +100 / +150':'With +100 / +150 bonus guests'}</p><button class="btn secondary" onclick="go('register')">${lang==='km'?'មើលគំរូ':'View templates'}</button></div></div></section>
  <section id="faq" class="section"><p class="section-kicker">FAQ</p><h2>${t('faq')}</h2><div class="grid faq-grid"><div class="card"><h3>RSVP ${lang==='km'?'មានន័យថាម៉េច?':'what does it mean?'}</h3><p class="muted">${lang==='km'?'ភ្ញៀវឆ្លើយថាចូលរួម ឬបដិសេធ។':'Guests reply Attend or Decline.'}</p></div><div class="card"><h3>${lang==='km'?'ភ្ញៀវត្រូវបង្កើតគណនីទេ?':'Do guests need an account?'}</h3><p class="muted">${lang==='km'?'មិនចាំបាច់ទេ ភ្ញៀវបើកតំណ ឬស្កេន QR បានភ្លាម។':'No. Guests simply open their link or scan their QR ticket.'}</p></div><div class="card"><h3>${lang==='km'?'អាចបន្ថែមភ្ញៀវបានទេ?':'Can I add more guests?'}</h3><p class="muted">${lang==='km'?'បាន ដោយទិញកញ្ចប់ភ្ញៀវបន្ថែម ឬគំរូដែលមានភ្ញៀវបន្ថែម។':'Yes, with guest packs or templates that include bonus guests.'}</p></div></div></section>
  <section id="contact" class="section"><div class="contact-banner"><img src="${IMG.couple}" alt="Wedding couple hands"><div><h2>${t('contact')}</h2><p>${lang==='km'?'ត្រូវការជំនួយ? ទាក់ទងយើងតាម Telegram ឬ Facebook។':'Need help? Contact us on Telegram or Facebook.'}</p><div class="row"><a class="btn" href="https://t.me/planessential" target="_blank">Telegram</a><a class="btn secondary" href="https://facebook.com" target="_blank">Facebook</a></div></div></div></section></main>
  <a class="btn support" href="https://t.me/planessential" target="_blank">${t('support')}</a>`;
}
function clientLogin(){
  return authShell(t('loginTitle'),`
  <button class="btn provider-btn" onclick="providerLogin('telegram')"><span class="provider-icon telegram-icon">➤</span>${t('telegram')}</button>
  <button class="btn provider-btn" onclick="providerLogin('google')"><span class="provider-icon google-icon">G</span>${t('google')}</button>
  <div id="providerBox"></div>
  <div class="auth-divider"><span>${lang==='km'?'ឬ':'or'}</span></div>
  <form onsubmit="emailLogin(event)"><label>${t('phoneEmail')}</label><input id="loginId" required autocomplete="username"><label>${t('password')}</label><input id="loginPass" type="password" required autocomplete="current-password"><p class="forgot-row"><a href="#" onclick="toast('${lang==='km'?'សូមទាក់ទង Admin ដើម្បីកំណត់លេខសម្ងាត់ឡើងវិញ':'Contact Admin to reset your password'}');return false">${t('forgot')}</a></p><button class="btn auth-submit">${t('signin')}</button></form>
  <p class="muted auth-switch">${t('registerHere')}: <a href="#" onclick="go('register');return false">${t('register')}</a></p>`);
}
function providerLogin(provider){
  $('#providerBox').innerHTML=`<form class="provider-card" onsubmit="providerSubmit(event,'${provider}')"><label>${t('name')}</label><input id="provName" required><label>${provider==='google'?t('gmail'):t('telegramUser')}</label><input id="provId" required><p class="help">${lang==='km'?'ការចូលសាកល្បងក្នុងស្រុក មិនមែន OAuth ពិតទេ។':'Local demo entry, not verified OAuth.'}</p><button class="btn" style="width:100%">${t('continue')}</button><button type="button" class="btn ghost" style="width:100%;margin-top:8px" onclick="document.getElementById('providerBox').innerHTML=''">← ${t('back')}</button></form>`;
}
async function providerSubmit(e,provider){e.preventDefault();try{const d=await api('/api/auth/login',{method:'POST',body:JSON.stringify({provider,name:$('#provName').value,identifier:$('#provId').value})});saveLogin(d);}catch(err){toast(err.message)}}
async function emailLogin(e){e.preventDefault();try{const d=await api('/api/auth/login',{method:'POST',body:JSON.stringify({identifier:$('#loginId').value,password:$('#loginPass').value})});saveLogin(d);}catch(err){toast(err.message)}}
function saveLogin(d){token=d.token;localStorage.setItem('pe-token-'+MODE,token);state.user=d.user;state.view='app';loadEvents();}
function clientRegister(){
  return authShell(t('registerEmail'),`
  <form onsubmit="registerStart(event)"><label>${t('email')}</label><input id="regEmail" type="email" required autocomplete="email" value="${esc(state.regEmail)}"><button class="btn auth-submit" style="margin-top:14px">${t('sendCode')}</button></form>
  ${state.regCode?`<div class="provider-card" style="margin-top:16px"><p class="muted">${lang==='km'?'របៀបសាកល្បង៖ កូដរបស់អ្នកគឺ':'Demo mode: your code is'} <b>${esc(state.regCode)}</b></p><form onsubmit="registerComplete(event)"><label>${t('code')}</label><input id="regCode" required><label>${t('name')}</label><input id="regName" required autocomplete="name"><label>${t('phone')}</label><input id="regPhone" autocomplete="tel"><label>${t('password')}</label><input id="regPass" type="password" required minlength="6" autocomplete="new-password"><button class="btn auth-submit" style="margin-top:14px">${t('createAccount')}</button></form></div>`:''}
  <p class="muted auth-switch">${lang==='km'?'មានគណនីរួចហើយ?':'Already have an account?'} <a href="#" onclick="go('login');return false">${t('signin')}</a></p>`);
}
async function registerStart(e){e.preventDefault();try{const d=await api('/api/auth/register/start',{method:'POST',body:JSON.stringify({email:$('#regEmail').value})});state.regEmail=d.email;state.regCode=d.devCode;render();toast(d.message);}catch(err){toast(err.message)}}
async function registerComplete(e){e.preventDefault();try{const d=await api('/api/auth/register/complete',{method:'POST',body:JSON.stringify({email:state.regEmail,code:$('#regCode').value,name:$('#regName').value,phone:$('#regPhone').value,password:$('#regPass').value})});state.regCode='';saveLogin(d);}catch(err){toast(err.message)}}
async function loadEvents(){try{const d=await api('/api/events');state.events=d.events;state.view='app';render();}catch(err){toast(err.message);state.view='login';render();}}
function clientApp(){
  if(state.event) return eventDetail(state.event);
  return `${header()}<main class="wrap"><section class="inside-banner"><img src="${IMG.hero}" alt="Wedding"><div><p class="section-kicker">${esc(state.user?.name||'PlanEssential')}</p><h2>${t('yourEvents')}</h2><p>${t('demoNote')}</p><button class="btn" onclick="go('create')">+ ${t('createEvent')}</button></div></section>
  ${state.events.length?`<div class="grid event-grid">${state.events.map((ev,i)=>`<article class="card picture-card event-card"><div class="card-picture"><img src="${eventPic(ev,i)}" alt="${esc(ev.name)}" loading="lazy"><span class="template-badge">${esc(ev.type||'Wedding')}</span></div><div class="picture-card-body"><h3>${esc(ev.name)}</h3><p class="muted">${esc(ev.groom)} & ${esc(ev.bride)}<br>${esc(ev.date)} ${esc(ev.mealTime)}<br>${esc(ev.venue)}</p><button class="btn" onclick="openEvent('${ev.id}')">${lang==='km'?'បើក':'Open'}</button></div></article>`).join('')}</div>`:`<div class="card empty-event"><img src="${IMG.roses}" alt="Pink roses"><h3>${lang==='km'?'មិនទាន់មានកម្មវិធី':'No events yet'}</h3><p class="muted">${lang==='km'?'បង្កើតកម្មវិធីដំបូងរបស់អ្នក ដើម្បីចាប់ផ្តើមធៀបឌីជីថល។':'Create your first event to start your digital invitation.'}</p><button class="btn" onclick="go('create')">+ ${t('createEvent')}</button></div>`}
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
  return `${header()}<main class="wrap"><button class="btn ghost small" onclick="state.event=null;loadEvents()">← ${t('yourEvents')}</button><section class="event-banner"><img src="${eventPic(ev)}" alt="${esc(ev.name)}"><div><span class="badge">${esc(ev.templateName||ev.type||'Wedding')}</span><h2>${esc(ev.name)}</h2><p>${esc(ev.groom)} & ${esc(ev.bride)} · ${esc(ev.date)} ${esc(ev.mealTime)} · ${esc(ev.venue)}</p></div></section>
  <div class="tabs">${tabs.map(x=>`<button class="tab ${state.tab===x[0]?'active':''}" onclick="state.tab='${x[0]}';render()">${x[1]}</button>`).join('')}</div>${content}</main>
  <a class="btn support" href="https://t.me/planessential" target="_blank">${t('support')}</a>`;
}
function dashboardTab(ev){const x=totals(ev);return `<div class="grid stat-grid">
  <div class="card stat-card"><span class="stat-icon">☰</span><h3>${lang==='km'?'ភ្ញៀវដែលបានគ្រោង':'Planned guests'}</h3><div class="price">${x.planned} / ${ev.guestLimit}</div></div>
  <div class="card stat-card"><span class="stat-icon">✓</span><h3>${lang==='km'?'បញ្ជាក់ថានឹងចូលរួម':'Confirmed that will attend'}</h3><div class="price">${x.confirmed}</div></div>
  <div class="card stat-card"><span class="stat-icon">♥</span><h3>${lang==='km'?'ចំណូលចំណងដៃ':'Gift Income'}</h3><div class="price">${money(x.giftUsd)}</div><p class="muted">${Math.round(x.giftUsd*4000).toLocaleString()} ៛ · 1 USD = 4000 KHR</p></div>
  <div class="card stat-card"><span class="stat-icon">◈</span><h3>${lang==='km'?'ចំណេញ / ខាត':'Profit and loss'}</h3><div class="price">${money(x.profit)}</div></div>
  <div class="card stat-card"><span class="stat-icon">$</span><h3>${t('expenses')}</h3><div class="price">${money(x.actual)} / ${money(x.budget)}</div><div class="progress"><span style="width:${x.budget?Math.min(100,Math.round(x.actual/x.budget*100)):0}%"></span></div><p class="muted">${x.budget?Math.round(x.actual/x.budget*100):0}%</p></div>
  <div class="card stat-card"><span class="stat-icon">◎</span><h3>${lang==='km'?'ស្ថានភាពភ្ញៀវ':'Guest Status'}</h3><p>${t('attend')}: ${ev.guests.filter(g=>g.status==='confirmed').length}<br>${lang==='km'?'មិនទាន់ឆ្លើយតប':'Pending'}: ${ev.guests.filter(g=>g.status==='pending').length}<br>${t('decline')}: ${ev.guests.filter(g=>g.status==='declined').length}</p></div></div>`;}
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
function templateTab(ev){const s=ev.templateSettings||{};return `<div class="grid"><div class="card invite pictured-invite"><img class="invite-picture" src="${eventPic(ev)}" alt="${esc(ev.name)}"><p class="muted">${esc(ev.templateName)}</p><div class="names">${esc(ev.groom)} & ${esc(ev.bride)}</div><p>${esc(ev.date)} ${esc(ev.mealTime)}<br>${esc(ev.venue)}</p><p>${esc(s.message||ev.description||'')}</p></div>
<div class="card"><h3>${lang==='km'?'កែប្រែគំរូ':'Edit template'}</h3><form onsubmit="saveTemplate(event)"><div class="two"><div><label>${lang==='km'?'ពណ៌ចម្បង':'Main colour'}</label><input id="tplMain" type="color" value="${esc(s.mainColor||'#bd4f74')}"></div><div><label>${lang==='km'?'ពណ៌ផ្ទៃខាងក្រោយ':'Background colour'}</label><input id="tplBg" type="color" value="${esc(s.backgroundColor||'#fff7fa')}"></div></div>
<label>${lang==='km'?'តន្ត្រីផ្ទៃខាងក្រោយ':'Background music'}</label><select id="tplMusic"><option>Music2</option><option>Music1</option><option>None</option></select>
<label>${lang==='km'?'សារអញ្ជើញ':'Invitation message'}</label><textarea id="tplMsg">${esc(s.message||'')}</textarea>
<label>Google Maps URL</label><input id="tplMap" value="${esc(s.mapsUrl||'')}">
<label>KHQR USD</label><input type="file" accept="image/*"><label>KHQR KHR</label><input type="file" accept="image/*">
<button class="btn" style="margin-top:14px">${t('save')}</button></form></div></div>`;}
async function saveTemplate(e){e.preventDefault();try{const d=await api('/api/events/'+state.event.id,{method:'PUT',body:JSON.stringify({templateSettings:{mainColor:$('#tplMain').value,backgroundColor:$('#tplBg').value,music:$('#tplMusic').value,message:$('#tplMsg').value,mapsUrl:$('#tplMap').value}})});await refreshEvent(d);toast(lang==='km'?'បានរក្សាទុក':'Saved');}catch(err){toast(err.message)}}
function addTemplateTab(ev){const cats=['Wedding','Engagement','Housewarming','Birthday','Anniversary','Festival'];
return `<h3>${t('addTemplate')} <span class="badge">1 / 10</span></h3><div class="card"><h3>${t('guestPacks')}</h3><div class="grid">${state.packs.map(p=>`<div class="card"><b>+${p.guests}</b><div class="price">${money(p.price)}</div><button class="btn small" onclick="requestPack('${p.id}')">${t('buy')}</button></div>`).join('')}</div><p class="help">${t('pending')}</p></div>
${cats.map(cat=>`<h3>${cat}</h3><div class="grid">${state.templates.filter(x=>x.category===cat).map((x,i)=>`<article class="card picture-card template-card"><div class="card-picture tall"><img src="${templatePic(x,i)}" alt="${esc(x.name)}" loading="lazy"><span class="template-badge">${x.price?money(x.price):(lang==='km'?'ឥតគិតថ្លៃ':'Free')}</span></div><div class="picture-card-body"><h3>${esc(x.name)}</h3><p class="muted">${x.price?money(x.price)+' +'+x.bonusGuests+' guests':lang==='km'?'ឥតគិតថ្លៃ':'Free'}</p>${x.price?`<button class="btn small" onclick="requestTemplate('${x.id}')">${t('buy')} ${money(x.price)}</button>`:`<span class="badge ok">${lang==='km'?'កំពុងប្រើ':'In use'}</span>`}</div></article>`).join('')}</div>`).join('')}`;}
async function requestPack(id){const p=state.packs.find(x=>x.id===id);try{const d=await api(`/api/events/${state.event.id}/requests`,{method:'POST',body:JSON.stringify({type:'guest_pack',label:'+'+p.guests+' guests',amount:p.price,guests:p.guests,method:'KHQR'})});await refreshEvent(d);toast(d.message);}catch(err){toast(err.message)}}
async function requestTemplate(id){const x=state.templates.find(tpl=>tpl.id===id);try{const d=await api(`/api/events/${state.event.id}/requests`,{method:'POST',body:JSON.stringify({type:'template',label:x.name,amount:x.price,templateId:x.id,bonusGuests:x.bonusGuests,method:'KHQR'})});await refreshEvent(d);toast(d.message);}catch(err){toast(err.message)}}
function inviteView(){
  const {event:ev,guest:g}=state.invite;
  return `${header()}<main class="wrap"><div class="card invite pictured-invite"><img class="invite-picture" src="${eventPic(ev)}" alt="${esc(ev.name)}"><p class="muted">${lang==='km'?'សូមគោរពអញ្ជើញ':'Respectfully invite'}</p><div class="names">${esc(ev.groom)} & ${esc(ev.bride)}</div><h2>${esc(ev.name)}</h2><p><b>${esc(g.name)}</b> · ${g.invited}</p><p>${esc(ev.date)} ${esc(ev.mealTime)}<br>${esc(ev.venue)}</p><p class="muted">${esc(ev.description||'')}</p>
  ${(ev.agenda||[]).map(a=>`<p>${esc(a.date)} ${esc(a.time)} — ${esc(a.name)}</p>`).join('')}
  ${ev.venue?`<p><a class="btn secondary" target="_blank" href="https://www.google.com/maps/search/${encodeURIComponent(ev.venue)}">Google Map</a></p>`:''}
  <hr><h3>${lang==='km'?'បញ្ជាក់ពីវត្តមានអ្នក':'Confirm your attendance'}</h3><form onsubmit="submitRsvp(event)"><div class="row" style="justify-content:center"><button type="button" class="btn" onclick="rsvpStatus='confirmed';toast('${t('attend')}')">✓ ${t('attend')}</button><button type="button" class="btn secondary" onclick="rsvpStatus='declined';toast('${t('decline')}')">✗ ${t('decline')}</button></div><label>${t('wish')}</label><textarea id="rsvpWish">${esc(g.wish||'')}</textarea><button class="btn" style="margin-top:14px">${t('sendWish')}</button></form>
  <p class="help">KHQR · PlanEssential</p></div></main>`;
}
let rsvpStatus='confirmed';
async function submitRsvp(e){e.preventDefault();const code=location.pathname.split('/').pop();try{const d=await api('/api/invite/'+code+'/rsvp',{method:'POST',body:JSON.stringify({status:rsvpStatus,wish:$('#rsvpWish').value})});state.invite.guest=d.guest;toast(lang==='km'?'បានផ្ញើសារជូនពរដោយជោគជ័យ':'Wish sent successfully');render();}catch(err){toast(err.message)}}

function adminLogin(){
  return `<main class="auth-page admin-auth-page"><div class="auth-card">
  <div class="auth-picture"><img src="${IMG.roses}" alt="PlanEssential wedding roses"><span class="heart-logo">♡</span></div>
  <div class="auth-body"><div class="auth-brand">PlanEssential</div><p class="auth-subtitle">${lang==='km'?'ប្រព័ន្ធគ្រប់គ្រងសម្រាប់ Admin':'Admin management system'}</p><h2>${t('adminLogin')}</h2>
  <button class="btn auth-submit" onclick="adminDemo()">${t('demoAdmin')}</button>
  <div class="auth-divider"><span>${lang==='km'?'ឬ':'or'}</span></div>
  <form onsubmit="adminSubmit(event)"><label>${t('email')}</label><input id="adminEmail" type="email" required autocomplete="username"><label>${t('password')}</label><input id="adminPass" type="password" required autocomplete="current-password"><button class="btn secondary auth-submit" style="margin-top:16px">${t('signin')}</button></form>
  <p class="help admin-demo-note">Demo: admin@planessential.local / admin123</p>
  <div class="auth-footer">${langToggle()}<p class="help">1.2.3 - Nov, 2026</p></div></div></div></main>`;
}
async function adminDemo(){try{const d=await api('/api/admin/login',{method:'POST',body:JSON.stringify({demo:true})});token=d.token;localStorage.setItem('pe-token-admin',token);state.user=d.user;await loadAdmin();}catch(e){toast(e.message)}}
async function adminSubmit(e){e.preventDefault();try{const d=await api('/api/admin/login',{method:'POST',body:JSON.stringify({email:$('#adminEmail').value,password:$('#adminPass').value})});token=d.token;localStorage.setItem('pe-token-admin',token);state.user=d.user;await loadAdmin();}catch(err){toast(err.message)}}
async function loadAdmin(){try{state.admin=await api('/api/admin/data');state.view='admin';render();}catch(e){state.user=null;render();}}
function adminGo(view){state.adminView=view;state.adminEventId=null;state.adminEventTab='summary';render();window.scrollTo(0,0);}
function openAdminEvent(id){state.adminEventId=id;state.adminEventTab='summary';render();window.scrollTo(0,0);}
function adminEventGo(tab){state.adminEventTab=tab;render();}
function adminNavItems(){return [
  ['dashboard','⌂',t('dashboard')],['clients','☰',t('clients')],['events','✦',t('events')],
  ['requests','◈',t('requests')],['templates','♡',t('templates')],['pricing','$',t('pricing')],['settings','⚙',t('settings')]
];}
function adminSidebar(){
  return `<aside class="admin-sidebar"><div class="admin-side-picture"><img src="${IMG.couple}" alt="Wedding couple"><div><span class="heart-mini">♡</span><b>PlanEssential</b><small>Admin System</small></div></div>
  <nav class="admin-nav">${adminNavItems().map(x=>`<button class="${state.adminView===x[0]?'active':''}" onclick="adminGo('${x[0]}')"><span>${x[1]}</span>${x[2]}</button>`).join('')}</nav>
  <div class="admin-side-note"><b>${lang==='km'?'ទិន្នន័យរួម':'Shared data'}</b><p>${t('demoNote')}</p></div></aside>`;
}
function adminBanner(title,subtitle,img){
  return `<section class="admin-banner"><img src="${img}" alt=""><div><p class="section-kicker">PlanEssential Admin</p><h2>${title}</h2><p>${subtitle}</p></div></section>`;
}
function adminStat(icon,label,value,sub,img){
  return `<article class="card admin-stat-card"><div class="admin-stat-picture"><img src="${img}" alt="" loading="lazy"><span class="stat-icon">${icon}</span></div><div class="admin-stat-body"><h3>${label}</h3><div class="price">${value}</div><p class="muted">${sub}</p></div></article>`;
}
function avatarText(name){return esc(String(name||'P').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'P');}
function adminEventDetail(a,ev){
  const tabs=[['summary',lang==='km'?'សង្ខេប':'Summary'],['guests',t('guests')],['expenses',t('expenses')],['gifts',t('gifts')],['template',t('template')]];
  const giftTotal=ev.gifts.reduce((s,g)=>s+(+g.amountUsd||0)+((+g.amountKhr||0)/4000),0);
  const expenseTotal=ev.expenses.reduce((s,e)=>s+e.payments.reduce((x,p)=>x+(+p.amount||0),0),0);
  let body='';
  if(state.adminEventTab==='summary') body=`<div class="grid stat-grid">
    ${adminStat('☰',t('guests'),`${ev.guests.length} / ${ev.guestLimit}`,lang==='km'?'ភ្ញៀវក្នុងកម្មវិធី':'Guests in this event',IMG.table)}
    ${adminStat('♥',t('gifts'),money(giftTotal),lang==='km'?'ចំណងដៃសរុប':'Total wedding gifts',IMG.rings)}
    ${adminStat('$',t('expenses'),money(expenseTotal),lang==='km'?'បានបង់សរុប':'Total paid',IMG.party)}
    ${adminStat('♡',t('template'),esc(ev.templateName||'-'),esc(ev.type||'Wedding'),templatePic({name:ev.templateName,category:ev.type}))}
    </div><div class="card admin-detail-card"><h3>${esc(ev.name)}</h3><p class="muted">${esc(ev.groom||'')} ${ev.groom&&ev.bride?'&':''} ${esc(ev.bride||'')}<br>${esc(ev.date)} ${esc(ev.mealTime)} · ${esc(ev.venue)}<br>${t('owner')}: ${esc(ev.client?.name||'')}</p><p>${esc(ev.description||'')}</p></div>`;
  if(state.adminEventTab==='guests') body=`<div class="card table-card"><div class="table-scroll"><table><tr><th>${t('guestName')}</th><th>${t('phone')}</th><th>${t('numberInvited')}</th><th>${t('status')}</th><th>${t('wish')}</th></tr>${ev.guests.map(g=>`<tr><td><span class="avatar">${avatarText(g.name)}</span><b>${esc(g.name)}</b><br><span class="muted">${esc(g.nickname||'')} ${esc(g.group||'')} ${esc(g.tag||'')}</span></td><td>${esc(g.phone||'')}</td><td>${g.invited||1}</td><td><span class="badge ${g.status==='confirmed'?'ok':g.status==='declined'?'warn':''}">${esc(g.status)}</span></td><td>${esc(g.wish||'')}</td></tr>`).join('')||`<tr><td colspan="5" class="muted">${lang==='km'?'មិនទាន់មានភ្ញៀវ':'No guests yet'}</td></tr>`}</table></div></div>`;
  if(state.adminEventTab==='expenses') body=`<div class="card table-card"><div class="table-scroll"><table><tr><th>${t('expenseName')}</th><th>${t('budget')}</th><th>${lang==='km'?'បានបង់':'Paid'}</th><th>${lang==='km'?'នៅសល់':'Remaining'}</th><th>${t('note')}</th></tr>${ev.expenses.map(e=>{const paid=e.payments.reduce((s,p)=>s+(+p.amount||0),0);return `<tr><td><b>${esc(e.name)}</b></td><td>${money(e.budget)}</td><td>${money(paid)}</td><td>${money((+e.budget||0)-paid)}</td><td>${esc(e.note||'')}</td></tr>`}).join('')||`<tr><td colspan="5" class="muted">${lang==='km'?'មិនទាន់មានចំណាយ':'No expenses yet'}</td></tr>`}</table></div></div>`;
  if(state.adminEventTab==='gifts') body=`<div class="card table-card"><div class="table-scroll"><table><tr><th>${t('guestName')}</th><th>USD</th><th>KHR</th><th>${t('note')}</th></tr>${ev.gifts.map(g=>`<tr><td><span class="avatar">${avatarText(g.guestName)}</span><b>${esc(g.guestName)}</b></td><td>${money(g.amountUsd)}</td><td>${Number(g.amountKhr||0).toLocaleString()} ៛</td><td>${esc(g.note||'')}</td></tr>`).join('')||`<tr><td colspan="4" class="muted">${lang==='km'?'មិនទាន់មានចំណងដៃ':'No gifts yet'}</td></tr>`}</table></div></div>`;
  if(state.adminEventTab==='template') body=`<article class="card picture-card template-card admin-template-detail"><div class="card-picture tall"><img src="${templatePic({name:ev.templateName,category:ev.type})}" alt="${esc(ev.templateName||'Template')}"><span class="template-badge">${esc(ev.type||'Wedding')}</span></div><div class="picture-card-body"><h3>${esc(ev.templateName||'-')}</h3><p class="muted">${esc(ev.name)} · ${esc(ev.date)} · ${esc(ev.venue)}</p><span class="badge ok">${lang==='km'?'កំពុងប្រើ':'In use'}</span></div></article>`;
  return `<button class="btn ghost small admin-back" onclick="state.adminEventId=null;render()">← ${t('back')} · ${t('events')}</button>
  <section class="event-banner admin-event-banner"><img src="${eventPic(ev)}" alt="${esc(ev.name)}"><div><span class="badge">${esc(ev.templateName||ev.type||'Wedding')}</span><h2>${esc(ev.name)}</h2><p>${esc(ev.groom||'')} ${ev.groom&&ev.bride?'&':''} ${esc(ev.bride||'')} · ${esc(ev.date)} ${esc(ev.mealTime)} · ${esc(ev.venue)}<br>${t('owner')}: ${esc(ev.client?.name||'')}</p></div></section>
  <div class="tabs admin-tabs">${tabs.map(x=>`<button class="tab ${state.adminEventTab===x[0]?'active':''}" onclick="adminEventGo('${x[0]}')">${x[1]}</button>`).join('')}</div>${body}`;
}
function adminApp(){
  const a=state.admin; if(!a) return adminLogin();
  let content='';
  const banners={
    dashboard:[t('dashboard'),lang==='km'?'មើលអតិថិជន កម្មវិធី ភ្ញៀវ និងសំណើទាំងអស់':'Clients, events, guests and requests at a glance',IMG.hero],
    clients:[t('clients'),lang==='km'?'គ្រប់គ្រងគណនីអតិថិជន និងកំណត់ភ្ញៀវ':'Manage client accounts and guest limits',IMG.couple],
    events:[t('events'),lang==='km'?'បើកកម្មវិធីនីមួយៗ ដើម្បីមើលភ្ញៀវ ចំណាយ ចំណងដៃ និងគំរូ':'Open an event to view guests, expenses, gifts and template',IMG.table],
    requests:[t('requests'),lang==='km'?'អនុម័តកញ្ចប់ភ្ញៀវ និងគំរូធៀប':'Approve guest packs and invitation templates',IMG.rings],
    templates:[t('templates'),lang==='km'?'គ្រប់គ្រងគំរូធៀបសម្រាប់អតិថិជន':'Manage invitation templates for clients',IMG.roses],
    pricing:[t('pricing'),lang==='km'?'កំណត់តម្លៃកញ្ចប់ភ្ញៀវបន្ថែម':'Set guest-pack pricing',IMG.garden],
    settings:[t('settings'),lang==='km'?'ព័ត៌មាន Admin ទំនាក់ទំនង និងអត្រាប្តូរប្រាក់':'Admin profile, contacts and exchange rate',IMG.bride]
  };
  if(state.adminView==='dashboard'){
    const gift=a.gifts.reduce((s,g)=>s+(+g.amountUsd||0)+((+g.amountKhr||0)/4000),0);
    content=`<div class="grid stat-grid admin-stat-grid">
    ${adminStat('☰',t('totalClients'),a.clients.length,lang==='km'?'គណនីអតិថិជន':'Client accounts',IMG.couple)}
    ${adminStat('✦',t('totalEvents'),a.events.length,lang==='km'?'កម្មវិធីទាំងអស់':'All events',IMG.hero)}
    ${adminStat('◎',t('totalGuests'),a.guests.length,lang==='km'?'ភ្ញៀវទាំងអស់':'All guests',IMG.table)}
    ${adminStat('◈',t('pendingRequests'),a.requests.filter(r=>r.status==='pending').length,lang==='km'?'រង់ចាំ Admin អនុម័ត':'Waiting for Admin approval',IMG.rings)}
    ${adminStat('♥',t('gifts'),money(gift),lang==='km'?'ចំណងដៃសរុប':'Total wedding gifts',IMG.roses)}
    </div>
    <div class="admin-section-head"><h3>${lang==='km'?'កម្មវិធីថ្មីៗ':'Recent events'}</h3><button class="btn secondary small" onclick="adminGo('events')">${t('events')} →</button></div>
    <div class="grid event-grid">${a.events.slice(0,3).map((ev,i)=>`<article class="card picture-card event-card"><div class="card-picture"><img src="${eventPic(ev,i)}" alt="${esc(ev.name)}" loading="lazy"><span class="template-badge">${esc(ev.type||'Wedding')}</span></div><div class="picture-card-body"><h3>${esc(ev.name)}</h3><p class="muted">${esc(ev.client?.name||'')}<br>${esc(ev.date)} · ${ev.guests.length} / ${ev.guestLimit} ${lang==='km'?'ភ្ញៀវ':'guests'}</p><button class="btn small" onclick="state.adminView='events';openAdminEvent('${ev.id}')">${lang==='km'?'បើក':'Open'}</button></div></article>`).join('')}</div>
    <div class="admin-section-head"><h3>${t('requests')}</h3><button class="btn secondary small" onclick="adminGo('requests')">${lang==='km'?'មើលទាំងអស់':'View all'} →</button></div>${requestsTable(a.requests.slice(0,5))}`;
  }
  if(state.adminView==='clients') content=`<div class="card admin-form-card"><img src="${IMG.couple}" alt=""><div><h3>${lang==='km'?'បន្ថែមអតិថិជន':'Add client'}</h3><form onsubmit="addClient(event)"><div class="two"><div><label>${t('name')}</label><input id="cName" required></div><div><label>${t('email')}</label><input id="cEmail" type="email"></div></div><button class="btn" style="margin-top:12px">${t('create')}</button></form></div></div>
  <div class="grid admin-client-grid">${a.clients.map((c,i)=>`<article class="card admin-client-card"><div class="admin-client-picture"><img src="${pic(c.id||i)}" alt="" loading="lazy"><span class="avatar large">${avatarText(c.name)}</span></div><div class="picture-card-body"><div class="row"><h3>${esc(c.name)}</h3><span class="spacer"></span><span class="badge ${c.status==='active'?'ok':'warn'}">${esc(c.status)}</span></div><p class="muted">${esc(c.email)}<br>${esc(c.phone||'')}<br>${t('limit')}: <b>${c.guestLimit}</b> ${lang==='km'?'ភ្ញៀវ':'guests'}</p><div class="row"><button class="btn secondary small" onclick="adjustClient('${c.id}')">+10 ${lang==='km'?'ភ្ញៀវ':'guests'}</button><button class="btn ghost small" onclick="suspendClient('${c.id}')">${c.status==='suspended'?(lang==='km'?'បើកវិញ':'Reactivate'):(lang==='km'?'ផ្អាក':'Suspend')}</button></div></div></article>`).join('')}</div>`;
  if(state.adminView==='events'){
    const ev=a.events.find(x=>x.id===state.adminEventId);
    content=ev?adminEventDetail(a,ev):`<div class="grid event-grid">${a.events.map((ev,i)=>`<article class="card picture-card event-card"><div class="card-picture"><img src="${eventPic(ev,i)}" alt="${esc(ev.name)}" loading="lazy"><span class="template-badge">${esc(ev.type||'Wedding')}</span></div><div class="picture-card-body"><h3>${esc(ev.name)}</h3><p class="muted">${esc(ev.groom||'')} ${ev.groom&&ev.bride?'&':''} ${esc(ev.bride||'')}<br>${t('owner')}: ${esc(ev.client?.name||'')}<br>${esc(ev.date)} ${esc(ev.mealTime)} · ${esc(ev.venue)}<br>${t('guests')}: ${ev.guests.length} / ${ev.guestLimit} · ${t('gifts')}: ${money(ev.gifts.reduce((s,g)=>s+(+g.amountUsd||0)+((+g.amountKhr||0)/4000),0))}<br>${t('template')}: ${esc(ev.templateName||'')}</p><button class="btn" onclick="openAdminEvent('${ev.id}')">${lang==='km'?'បើកកម្មវិធី':'Open event'}</button></div></article>`).join('')||`<div class="card empty-event"><img src="${IMG.roses}" alt=""><h3>${lang==='km'?'មិនទាន់មានកម្មវិធី':'No events yet'}</h3></div>`}</div>`;
  }
  if(state.adminView==='requests') content=requestsTable(a.requests);
  if(state.adminView==='templates') content=`<div class="card admin-form-card"><img src="${IMG.roses}" alt=""><div><h3>${lang==='km'?'បន្ថែមគំរូធៀប':'Add template'}</h3><form onsubmit="addTemplateAdmin(event)"><div class="two"><div><label>${t('name')}</label><input id="tplName" required></div><div><label>${lang==='km'?'ប្រភេទ':'Category'}</label><select id="tplCat"><option>Wedding</option><option>Engagement</option><option>Housewarming</option><option>Birthday</option><option>Anniversary</option><option>Festival</option></select></div></div><div class="two"><div><label>${t('pricing')} ($)</label><input id="tplPrice" type="number" step="0.01"></div><div><label>Bonus guests</label><input id="tplBonus" type="number"></div></div><button class="btn" style="margin-top:12px">${t('create')}</button></form></div></div>
  <div class="grid template-grid">${a.templates.map((x,i)=>`<article class="card picture-card template-card"><div class="card-picture tall"><img src="${templatePic(x,i)}" alt="${esc(x.name)}" loading="lazy"><span class="template-badge">${x.price?money(x.price):(lang==='km'?'ឥតគិតថ្លៃ':'Free')}</span></div><div class="picture-card-body"><div class="row"><h3>${esc(x.name)}</h3><span class="spacer"></span><span class="badge ${x.active?'ok':'warn'}">${x.active?(lang==='km'?'កំពុងប្រើ':'Active'):(lang==='km'?'បានបិទ':'Inactive')}</span></div><p class="muted">${esc(x.category)} · ${money(x.price)} · +${x.bonusGuests} ${lang==='km'?'ភ្ញៀវ':'guests'}</p><button class="btn secondary small" onclick="toggleTemplate('${x.id}',${!x.active})">${x.active?(lang==='km'?'បិទគំរូ':'Deactivate'):(lang==='km'?'បើកគំរូ':'Activate')}</button></div></article>`).join('')}</div>`;
  if(state.adminView==='pricing') content=`<div class="admin-section-head"><h3>${t('guestPacks')}</h3><span class="badge">${t('freeGuests')}: ${a.settings.freeGuestLimit}</span></div>
  <div class="grid admin-pack-grid">${a.packs.map((p,i)=>`<article class="card picture-card admin-pack-card"><div class="card-picture"><img src="${IMG_LIST[i%IMG_LIST.length]}" alt="" loading="lazy"><span class="template-badge">+${p.guests}</span></div><div class="picture-card-body"><h3>+${p.guests} ${lang==='km'?'ភ្ញៀវ':'guests'}</h3><label>+ guests</label><input id="packGuests${i}" type="number" value="${p.guests}"><label>Price ($)</label><input id="packPrice${i}" type="number" step="0.01" value="${p.price}"></div></article>`).join('')}</div>
  <div class="admin-save-row"><button class="btn" onclick="savePacks()">${t('save')}</button></div>`;
  if(state.adminView==='settings') content=`<div class="card admin-settings-card"><div class="admin-settings-picture"><img src="${IMG.bride}" alt=""><div><span class="heart-mini">♡</span><b>PlanEssential</b><small>Admin System</small></div></div><div class="admin-settings-body"><h3>${t('settings')}</h3><form onsubmit="saveSettings(event)"><div class="two"><div><label>${t('name')}</label><input id="setName" value="${esc(a.settings.adminName)}"></div><div><label>${t('email')}</label><input id="setEmail" value="${esc(a.settings.adminEmail)}"></div></div><div class="two"><div><label>Telegram</label><input id="setTelegram" value="${esc(a.settings.telegram)}"></div><div><label>Facebook</label><input id="setFacebook" value="${esc(a.settings.facebook)}"></div></div><div class="two"><div><label>1 USD = KHR</label><input id="setRate" type="number" value="${a.settings.exchangeRate}"></div><div><label>${t('freeGuests')}</label><input id="setFree" type="number" value="${a.settings.freeGuestLimit}"></div></div><button class="btn" style="margin-top:16px">${t('save')}</button></form></div></div>`;
  const b=banners[state.adminView]||banners.dashboard;
  return `${header()}<main class="admin-wrap">${adminSidebar()}<section class="admin-main">${adminBanner(b[0],b[1],b[2])}${content}</section></main>`;
}
function requestsTable(reqs){
  const a=state.admin;
  return `<div class="card table-card"><div class="table-scroll"><table><tr><th>${t('requests')}</th><th>${t('clients')}</th><th>${t('events')}</th><th>${t('pricing')}</th><th>${t('method')}</th><th>${t('status')}</th><th>${t('actions')}</th></tr>${reqs.map(r=>{const c=a.clients.find(x=>x.id===r.clientId);const ev=a.events.find(x=>x.id===r.eventId);return `<tr><td><b>${esc(r.label)}</b><br><span class="muted">${esc(r.type)}</span></td><td>${esc(c?.name||'')}</td><td>${esc(ev?.name||'')}</td><td>${money(r.amount)}</td><td><select id="method-${r.id}">${['ABA','Wing','KHQR','Cash','Other'].map(m=>`<option ${r.method===m?'selected':''}>${m}</option>`).join('')}</select></td><td><span class="badge ${r.status==='approved'?'ok':r.status==='pending'?'warn':''}">${esc(r.status)}</span></td><td>${r.status==='pending'?`<button class="btn small" onclick="decideRequest('${r.id}','approve')">${t('approve')}</button> <button class="btn ghost small" onclick="decideRequest('${r.id}','reject')">${t('reject')}</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="7" class="muted">${lang==='km'?'មិនទាន់មានសំណើ':'No requests yet'}</td></tr>`}</table></div></div>`;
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
