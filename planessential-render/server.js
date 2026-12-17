const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { AsyncLocalStorage } = require('node:async_hooks');

const PORT = process.env.PORT || 3000;
const MODE = process.env.APP_MODE === 'admin' ? 'admin' : 'client';
const PUBLIC = path.join(__dirname, 'public');
const DATABASE_URL = process.env.DATABASE_URL || '';
const STATE_ID = 'planessential';
const responseContext = new AsyncLocalStorage();
const id = (p='id') => p + '_' + crypto.randomBytes(6).toString('hex');
const code = () => crypto.randomBytes(4).toString('hex');
const now = () => new Date().toISOString();
const hash = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');

const packsSeed = [
  {id:'pack10', guests:10, price:3},{id:'pack50', guests:50, price:12},
  {id:'pack100', guests:100, price:20},{id:'pack200', guests:200, price:35},
  {id:'pack350', guests:350, price:50},{id:'pack500', guests:500, price:65},
  {id:'pack1000', guests:1000, price:100}
];
const templatesSeed = [
  ['Wedding Free','Wedding',0,0],['Rose Gold','Wedding',25,150],['Khmer Gold','Wedding',20,100],
  ['Pastel Bloom','Wedding',15,100],['Royal Navy','Wedding',25,150],['Garden Green','Wedding',20,100],
  ['Lotus Pink','Wedding',25,150],['Simple White','Wedding',15,100],
  ['Engagement Pink','Engagement',15,100],['Engagement Gold','Engagement',20,100],
  ['Housewarming Home','Housewarming',15,100],['Birthday Party','Birthday',15,100],
  ['Anniversary Love','Anniversary',20,100],['Festival Joy','Festival',15,100]
].map((t,i)=>({id:'tpl'+(i+1),name:t[0],category:t[1],price:t[2],bonusGuests:t[3],active:true,free:t[2]===0}));

function seedAdmin(){
  const clients=[
    {id:'client1',name:'Demo Client Sokha',email:'sokha@example.com',phone:'012 345 678',status:'active',guestLimit:70,createdAt:now()},
    {id:'client2',name:'Demo Client Dara',email:'dara@example.com',phone:'098 765 432',status:'active',guestLimit:20,createdAt:now()},
    {id:'client3',name:'Demo Client Malis',email:'malis@example.com',phone:'011 222 333',status:'active',guestLimit:120,createdAt:now()},
    {id:'client4',name:'Demo Client Vuthy',email:'vuthy@example.com',phone:'010 555 666',status:'suspended',guestLimit:20,createdAt:now()}
  ];
  const events=[
    {id:'event1',clientId:'client1',ownerId:'client1',name:'Sokha & Dara Wedding',type:'Wedding',groom:'Dara',bride:'Sokha',date:'2026-12-20',mealTime:'17:00',venue:'Phnom Penh',description:'Demo event',guestLimit:70,templateId:'tpl2',templateName:'Rose Gold',createdAt:now()},
    {id:'event2',clientId:'client2',ownerId:'client2',name:'Dara Engagement',type:'Engagement',groom:'Dara',bride:'Nita',date:'2026-12-25',mealTime:'17:00',venue:'Siem Reap',description:'Demo event',guestLimit:20,templateId:'tpl1',templateName:'Wedding Free',createdAt:now()},
    {id:'event3',clientId:'client3',ownerId:'client3',name:'Malis Housewarming',type:'Housewarming',groom:'',bride:'Malis',date:'2027-01-05',mealTime:'11:00',venue:'Battambang',description:'Demo event',guestLimit:120,templateId:'tpl11',templateName:'Housewarming Home',createdAt:now()}
  ];
  const guests=[
    {id:'guest1',eventId:'event1',name:'Demo Guest Chan',nickname:'Chan',phone:'012000001',invited:2,group:"Groom's family",tag:'Family',note:'',status:'confirmed',wish:'Congratulations!',inviteCode:'demochan'},
    {id:'guest2',eventId:'event1',name:'Demo Guest Bopha',nickname:'',phone:'012000002',invited:1,group:"Bride's family",tag:'Friend',note:'Vegetarian',status:'pending',wish:'',inviteCode:'demobopha'},
    {id:'guest3',eventId:'event2',name:'Demo Guest Rithy',nickname:'',phone:'012000003',invited:1,group:'Friends',tag:'VIP',note:'',status:'declined',wish:'Sorry, cannot come',inviteCode:'demorithy'}
  ];
  return {users:clients.map(c=>({id:c.id,name:c.name,email:c.email,phone:c.phone,status:c.status,guestLimit:c.guestLimit,passwordHash:'',provider:'demo',createdAt:c.createdAt})),clients,events,guests,
    expenses:[{id:'exp1',eventId:'event1',name:'Hall',budget:1000,note:'Demo',payments:[{id:'pay1',description:'Deposit',date:'2026-12-08',amount:300}]}],
    gifts:[{id:'gift1',eventId:'event1',guestId:'guest1',guestName:'Demo Guest Chan',amountUsd:50,amountKhr:0,note:'Demo gift'}],
    requests:[
      {id:'req1',clientId:'client1',ownerId:'client1',eventId:'event1',type:'guest_pack',label:'+10 guests',amount:3,guests:10,status:'pending',method:'KHQR',createdAt:now()},
      {id:'req2',clientId:'client2',ownerId:'client2',eventId:'event2',type:'template',label:'Rose Gold',templateId:'tpl2',amount:25,bonusGuests:150,status:'pending',method:'ABA',createdAt:now()},
      {id:'req3',clientId:'client3',ownerId:'client3',eventId:'event3',type:'guest_pack',label:'+50 guests',amount:12,guests:50,status:'approved',method:'Wing',createdAt:now()}
    ],
    templates:structuredClone(templatesSeed),packs:structuredClone(packsSeed),
    sessions:{},pendingCodes:{},
    settings:{adminName:'Admin',adminEmail:'admin@planessential.local',telegram:'https://t.me/planessential',facebook:'https://facebook.com',exchangeRate:4000,freeGuestLimit:20}
  };
}

function normalizeState(input){
  const seed=seedAdmin();
  const state={...seed,...(input&&typeof input==='object'?input:{})};
  for(const key of ['users','clients','events','guests','expenses','gifts','requests','templates','packs']){
    if(!Array.isArray(state[key])) state[key]=structuredClone(seed[key]||[]);
  }
  state.settings={...seed.settings,...(state.settings||{})};
  if(!state.sessions||typeof state.sessions!=='object'||Array.isArray(state.sessions)) state.sessions={};
  if(!state.pendingCodes||typeof state.pendingCodes!=='object'||Array.isArray(state.pendingCodes)) state.pendingCodes={};
  for(const user of state.users){
    if(user.id==='admin') continue;
    if(!state.clients.some(c=>c.id===user.id)){
      state.clients.push({id:user.id,name:user.name||'Client',email:user.email||'',phone:user.phone||'',status:user.status||'active',guestLimit:+user.guestLimit||state.settings.freeGuestLimit||20,createdAt:user.createdAt||now()});
    }
  }
  for(const client of state.clients){
    if(!state.users.some(u=>u.id===client.id)){
      state.users.push({id:client.id,name:client.name,email:client.email||'',phone:client.phone||'',status:client.status||'active',guestLimit:+client.guestLimit||state.settings.freeGuestLimit||20,passwordHash:'',provider:'demo',createdAt:client.createdAt||now()});
    }
  }
  for(const ev of state.events){ev.ownerId=ev.ownerId||ev.clientId;ev.clientId=ev.clientId||ev.ownerId;}
  for(const r of state.requests){r.ownerId=r.ownerId||r.clientId;r.clientId=r.clientId||r.ownerId;}
  return state;
}
let db=normalizeState(seedAdmin());
let pool=null;
if(DATABASE_URL){
  const {Pool}=require('pg');
  let ssl=false;
  try{
    const u=new URL(DATABASE_URL);
    if(u.searchParams.get('sslmode')==='require'||/\.render\.com$/i.test(u.hostname)) ssl={rejectUnauthorized:false};
  }catch{ssl={rejectUnauthorized:false};}
  pool=new Pool({connectionString:DATABASE_URL,ssl,max:5});
  pool.on('error',(err)=>console.error('PostgreSQL pool error:',err));
}
async function initDatabase(){
  if(!pool){
    console.log('DATABASE_URL is not set; using in-memory demo data. Data will reset on restart.');
    return;
  }
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    await client.query(`CREATE TABLE IF NOT EXISTS app_state (
      id TEXT PRIMARY KEY,
      state JSONB NOT NULL,
      version BIGINT NOT NULL DEFAULT 1,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
    const inserted=await client.query(
      'INSERT INTO app_state (id,state) VALUES ($1,$2::jsonb) ON CONFLICT (id) DO NOTHING RETURNING id',
      [STATE_ID,JSON.stringify(db)]
    );
    const result=await client.query('SELECT state,version FROM app_state WHERE id=$1',[STATE_ID]);
    db=normalizeState(result.rows[0].state);
    await client.query('COMMIT');
    console.log(`PostgreSQL connected; shared PlanEssential state ${inserted.rowCount?'seeded':'loaded'} (version ${result.rows[0].version}).`);
  }catch(err){
    await client.query('ROLLBACK').catch(()=>{});
    throw err;
  }finally{client.release();}
}
function syncClientFromUser(user){
  let client=db.clients.find(c=>c.id===user.id);
  if(!client){
    client={id:user.id,name:user.name,email:user.email||'',phone:user.phone||'',status:user.status||'active',guestLimit:+user.guestLimit||db.settings.freeGuestLimit||20,createdAt:user.createdAt||now()};
    db.clients.push(client);
  }else{
    client.name=user.name;client.email=user.email||client.email||'';client.phone=user.phone||client.phone||'';
    if(user.status)client.status=user.status;
    if(user.guestLimit!==undefined)client.guestLimit=+user.guestLimit;
  }
  return client;
}

function writeResponse(res,status,data,type='application/json'){
  const body = type==='application/json' ? JSON.stringify(data) : data;
  res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});
  res.end(body);
}
function send(res,status,data,type='application/json'){
  const ctx=responseContext.getStore();
  if(ctx&&ctx.bufferResponse){ctx.buffered={status,data,type};return;}
  writeResponse(res,status,data,type);
}
function body(req){return new Promise((resolve)=>{let s='';req.on('data',c=>s+=c);req.on('end',()=>{try{resolve(s?JSON.parse(s):{})}catch{resolve({})}})});}
function auth(req){
  const t=(req.headers.authorization||'').replace('Bearer ','');
  const s=db.sessions[t]; return s||null;
}
function requireUser(req,res){
  const s=auth(req); if(!s){send(res,401,{error:'Please sign in'});return null;}
  if(MODE==='client'){const u=db.users.find(x=>x.id===s.userId); if(!u){send(res,401,{error:'Please sign in'});return null;} if(u.status==='suspended'){send(res,403,{error:'This client account is suspended by Admin'});return null;} return u;}
  return s;
}
function publicUser(u){return {id:u.id,name:u.name,email:u.email,phone:u.phone||'',provider:u.provider||'email'};}
function eventBundle(ev){
  return {...ev,
    guests:db.guests.filter(g=>g.eventId===ev.id),
    expenses:db.expenses.filter(e=>e.eventId===ev.id),
    gifts:db.gifts.filter(g=>g.eventId===ev.id),
    requests:(db.requests||[]).filter(r=>r.eventId===ev.id)
  };
}
function makeSession(userId,role){const t=crypto.randomBytes(24).toString('hex');db.sessions[t]={userId,role,createdAt:now()};return t;}

async function api(req,res,url){
  const p=url.pathname, m=req.method;
  if(p==='/api/health') return send(res,200,{ok:true,mode:MODE,service:'planessential-'+MODE,database:pool?'postgres':'memory',time:now()});
  if(p==='/api/bootstrap'){
    const s=auth(req); let user=null;
    if(s&&MODE==='client'){const u=db.users.find(x=>x.id===s.userId); if(u)user=publicUser(u);}
    if(s&&MODE==='admin') user={id:'admin',name:db.settings.adminName,email:db.settings.adminEmail,role:'admin'};
    return send(res,200,{mode:MODE,user,packs:db.packs,templates:db.templates,settings:db.settings,note:pool?'Data is stored in shared PostgreSQL.':'Demo data is in memory and resets when the server restarts.'});
  }
  const b = m==='GET'?{}:await body(req);

  if(MODE==='client'){
    if(p==='/api/auth/register/start'&&m==='POST'){
      const email=String(b.email||'').trim().toLowerCase();
      if(!email.includes('@')) return send(res,400,{error:'Enter a valid email'});
      const c=String(Math.floor(100000+Math.random()*900000));
      db.pendingCodes[email]=c;
      return send(res,200,{ok:true,email,devCode:c,message:'Demo mode: use this confirmation code. No real email is sent.'});
    }
    if(p==='/api/auth/register/complete'&&m==='POST'){
      const email=String(b.email||'').trim().toLowerCase();
      if(db.pendingCodes[email]!==String(b.code||'')) return send(res,400,{error:'Confirmation code is incorrect'});
      if(!b.name||String(b.password||'').length<6) return send(res,400,{error:'Enter name and password at least 6 characters'});
      let u=db.users.find(x=>x.email===email);
      if(!u){u={id:id('user'),name:b.name,email,phone:b.phone||'',passwordHash:hash(b.password),provider:'email',createdAt:now()};db.users.push(u);}
      else {u.name=b.name;u.passwordHash=hash(b.password);}
      syncClientFromUser(u);
      delete db.pendingCodes[email];
      return send(res,200,{token:makeSession(u.id,'client'),user:publicUser(u)});
    }
    if(p==='/api/auth/login'&&m==='POST'){
      if(b.provider==='google'||b.provider==='telegram'){
        const identifier=String(b.identifier||'').trim();
        const name=String(b.name||identifier||'Client').trim();
        if(!identifier) return send(res,400,{error:'Enter your '+(b.provider==='google'?'Gmail':'Telegram username')});
        let u=db.users.find(x=>x.email===identifier.toLowerCase()||x.phone===identifier);
        if(!u){u={id:id('user'),name,email:identifier.includes('@')?identifier.toLowerCase():'',phone:identifier.includes('@')?'':identifier,passwordHash:'',provider:b.provider,createdAt:now()};db.users.push(u);}
        syncClientFromUser(u);
        return send(res,200,{token:makeSession(u.id,'client'),user:publicUser(u),note:'Local demo entry, not verified OAuth.'});
      }
      const identifier=String(b.identifier||'').trim().toLowerCase();
      const u=db.users.find(x=>(x.email===identifier||x.phone===identifier)&&x.passwordHash===hash(b.password||''));
      if(!u) return send(res,401,{error:'Phone/email or password is incorrect. Register first if you are new.'});
      return send(res,200,{token:makeSession(u.id,'client'),user:publicUser(u)});
    }
    if(p.startsWith('/api/invite/')){
      const inviteCode=decodeURIComponent(p.split('/')[3]||'');
      const guest=db.guests.find(g=>g.inviteCode===inviteCode);
      if(!guest) return send(res,404,{error:'Invitation not found'});
      const ev=db.events.find(e=>e.id===guest.eventId);
      if(m==='GET') return send(res,200,{event:ev,guest});
      if(m==='POST'&&p.endsWith('/rsvp')){
        guest.status=b.status==='declined'?'declined':'confirmed';
        guest.wish=String(b.wish||'');
        return send(res,200,{ok:true,guest});
      }
    }
    const user=requireUser(req,res); if(!user)return;
    if(p==='/api/me') return send(res,200,{user:publicUser(user)});
    if(p==='/api/events'&&m==='GET') return send(res,200,{events:db.events.filter(e=>e.ownerId===user.id).map(eventBundle)});
    if(p==='/api/events'&&m==='POST'){
      if(!b.name||!b.groom||!b.bride||!b.date) return send(res,400,{error:'Event name, groom, bride and date are required'});
      const ev={id:id('event'),ownerId:user.id,clientId:user.id,name:b.name,type:b.type||'Wedding',groom:b.groom,bride:b.bride,date:b.date,mealTime:b.mealTime||'17:00',venue:b.venue||'',description:b.description||'',agenda:Array.isArray(b.agenda)?b.agenda:[],cover:b.cover||'',guestLimit:+db.settings.freeGuestLimit||20,templateId:'tpl1',templateName:'Wedding Free',templateSettings:{mainColor:'#bd4f74',backgroundColor:'#fff7fa',accentColor:'#e8a7bd',music:'Music2',message:'',mapsUrl:'',khqrUsd:'',khqrKhr:''},createdAt:now()};
      db.events.push(ev); return send(res,201,{event:eventBundle(ev),message:'Event created successfully'});
    }
    const evMatch=p.match(/^\/api\/events\/([^/]+)(?:\/(guests|expenses|gifts|requests|scan))?$/);
    if(evMatch){
      const ev=db.events.find(e=>e.id===evMatch[1]&&e.ownerId===user.id);
      if(!ev) return send(res,404,{error:'Event not found'});
      const sub=evMatch[2];
      if(!sub&&m==='GET') return send(res,200,{event:eventBundle(ev)});
      if(!sub&&m==='PUT'){Object.assign(ev,{name:b.name??ev.name,groom:b.groom??ev.groom,bride:b.bride??ev.bride,date:b.date??ev.date,mealTime:b.mealTime??ev.mealTime,venue:b.venue??ev.venue,description:b.description??ev.description,agenda:b.agenda??ev.agenda,cover:b.cover??ev.cover,templateSettings:{...ev.templateSettings,...(b.templateSettings||{})}});return send(res,200,{event:eventBundle(ev)});}
      if(sub==='guests'&&m==='POST'){
        if(!b.name) return send(res,400,{error:'Guest name is required'});
        const used=db.guests.filter(g=>g.eventId===ev.id).reduce((s,g)=>s+(+g.invited||1),0);
        if(used+(+b.invited||1)>ev.guestLimit) return send(res,400,{error:'Guest limit reached. Buy a guest pack or contact Admin.'});
        const guest={id:id('guest'),eventId:ev.id,name:b.name,nickname:b.nickname||'',phone:b.phone||'',invited:+b.invited||1,group:b.group||'',tag:b.tag||'',note:b.note||'',status:'pending',wish:'',inviteCode:code()};
        db.guests.push(guest); return send(res,201,{guest,event:eventBundle(ev)});
      }
      if(sub==='expenses'&&m==='POST'){
        if(!b.name) return send(res,400,{error:'Expense name is required'});
        const exp={id:id('expense'),eventId:ev.id,name:b.name,budget:+b.budget||0,note:b.note||'',payments:Array.isArray(b.payments)?b.payments.map(x=>({id:id('payment'),description:x.description||'',date:x.date||'',amount:+x.amount||0})):[]};
        db.expenses.push(exp); return send(res,201,{expense:exp,event:eventBundle(ev)});
      }
      if(sub==='gifts'&&m==='POST'){
        const guest=db.guests.find(g=>g.id===b.guestId&&g.eventId===ev.id);
        const gift={id:id('gift'),eventId:ev.id,guestId:b.guestId||'',guestName:guest?guest.name:(b.guestName||''),amountUsd:+b.amountUsd||0,amountKhr:+b.amountKhr||0,note:b.note||''};
        db.gifts.push(gift); return send(res,201,{gift,event:eventBundle(ev)});
      }
      if(sub==='requests'&&m==='POST'){
        const reqObj={id:id('request'),ownerId:user.id,clientId:user.id,eventId:ev.id,type:b.type,label:b.label,amount:+b.amount||0,guests:+b.guests||0,templateId:b.templateId||'',bonusGuests:+b.bonusGuests||0,status:'pending',method:b.method||'KHQR',createdAt:now()};
        db.requests.push(reqObj); return send(res,201,{request:reqObj,event:eventBundle(ev),message:'Request sent to Admin for approval. No live payment was taken.'});
      }
      if(sub==='scan'&&m==='POST'){
        const raw=String(b.code||''); const inviteCode=raw.split('/').filter(Boolean).pop();
        const guest=db.guests.find(g=>g.eventId===ev.id&&g.inviteCode===inviteCode);
        if(!guest) return send(res,404,{error:'Guest QR/link not found for this event'});
        return send(res,200,{guest,event:ev});
      }
    }
    const guestMatch=p.match(/^\/api\/guests\/([^/]+)$/);
    if(guestMatch){
      const guest=db.guests.find(g=>g.id===guestMatch[1]);
      const ev=guest&&db.events.find(e=>e.id===guest.eventId&&e.ownerId===user.id);
      if(!guest||!ev) return send(res,404,{error:'Guest not found'});
      if(m==='PUT'){Object.assign(guest,{name:b.name??guest.name,nickname:b.nickname??guest.nickname,phone:b.phone??guest.phone,invited:+b.invited||guest.invited,group:b.group??guest.group,tag:b.tag??guest.tag,note:b.note??guest.note});return send(res,200,{guest,event:eventBundle(ev)});}
      if(m==='DELETE'){db.guests=db.guests.filter(g=>g.id!==guest.id);return send(res,200,{ok:true,event:eventBundle(ev)});}
    }
  }

  if(MODE==='admin'){
    if(p==='/api/admin/login'&&m==='POST'){
      if(b.demo || (b.email==='admin@planessential.local'&&b.password==='admin123')){
        return send(res,200,{token:makeSession('admin','admin'),user:{id:'admin',name:db.settings.adminName,email:db.settings.adminEmail,role:'admin'}});
      }
      return send(res,401,{error:'Admin email or password is incorrect'});
    }
    const s=requireUser(req,res); if(!s)return;
    if(p==='/api/admin/backup'&&m==='GET'){
      return send(res,200,{exportedAt:now(),app:'planessential',state:db});
    }
    if(p==='/api/admin/data'&&m==='GET'){
      const events=db.events.map(ev=>({...eventBundle(ev),client:db.clients.find(c=>c.id===ev.clientId)}));
      return send(res,200,{clients:db.clients,events,guests:db.guests,expenses:db.expenses,gifts:db.gifts,requests:db.requests,templates:db.templates,packs:db.packs,settings:db.settings});
    }
    let mm=p.match(/^\/api\/admin\/clients\/([^/]+)\/(adjust|suspend)$/);
    if(mm&&m==='POST'){
      const c=db.clients.find(x=>x.id===mm[1]); if(!c)return send(res,404,{error:'Client not found'});
      if(mm[2]==='adjust'){c.guestLimit=Math.max(0,(+c.guestLimit||0)+(+b.guests||0));db.events.filter(e=>e.clientId===c.id||e.ownerId===c.id).forEach(e=>e.guestLimit=c.guestLimit); const u=db.users.find(x=>x.id===c.id); if(u)u.guestLimit=c.guestLimit;}
      if(mm[2]==='suspend'){c.status=c.status==='suspended'?'active':'suspended'; const u=db.users.find(x=>x.id===c.id); if(u)u.status=c.status;}
      return send(res,200,{client:c});
    }
    if(p==='/api/admin/clients'&&m==='POST'){
      const c={id:id('client'),name:b.name||'New Client',email:b.email||'',phone:b.phone||'',status:'active',guestLimit:+b.guestLimit||20,createdAt:now()};
      db.clients.push(c);db.users.push({id:c.id,name:c.name,email:c.email,phone:c.phone,status:c.status,guestLimit:c.guestLimit,passwordHash:'',provider:'demo',createdAt:c.createdAt});return send(res,201,{client:c});
    }
    mm=p.match(/^\/api\/admin\/requests\/([^/]+)\/(approve|reject)$/);
    if(mm&&m==='POST'){
      const r=db.requests.find(x=>x.id===mm[1]); if(!r)return send(res,404,{error:'Request not found'});
      r.status=mm[2]==='approve'?'approved':'rejected'; r.method=b.method||r.method||'KHQR'; r.note=b.note||'';
      if(r.status==='approved'){
        const ev=db.events.find(e=>e.id===r.eventId); const c=db.clients.find(x=>x.id===(r.clientId||r.ownerId));
        if(r.type==='guest_pack'){const add=+r.guests||0; if(ev)ev.guestLimit+=add; if(c)c.guestLimit+=add;}
        if(r.type==='template'&&ev){ev.templateId=r.templateId;ev.templateName=r.label;ev.guestLimit+=(+r.bonusGuests||0); if(c)c.guestLimit+=(+r.bonusGuests||0);}
      }
      return send(res,200,{request:r});
    }
    if(p==='/api/admin/templates'&&m==='POST'){
      const t={id:id('tpl'),name:b.name||'New Template',category:b.category||'Wedding',price:+b.price||0,bonusGuests:+b.bonusGuests||0,active:true,free:(+b.price||0)===0};
      db.templates.push(t);return send(res,201,{template:t});
    }
    mm=p.match(/^\/api\/admin\/templates\/([^/]+)$/);
    if(mm&&m==='PUT'){const t=db.templates.find(x=>x.id===mm[1]);if(!t)return send(res,404,{error:'Template not found'});Object.assign(t,{price:b.price!==undefined?+b.price:t.price,bonusGuests:b.bonusGuests!==undefined?+b.bonusGuests:t.bonusGuests,active:b.active!==undefined?!!b.active:t.active});return send(res,200,{template:t});}
    if(p==='/api/admin/packs'&&m==='PUT'){db.packs=Array.isArray(b.packs)?b.packs:db.packs;return send(res,200,{packs:db.packs});}
    if(p==='/api/admin/settings'&&m==='PUT'){Object.assign(db.settings,b);db.settings.exchangeRate=+db.settings.exchangeRate||4000;db.settings.freeGuestLimit=+db.settings.freeGuestLimit||20;return send(res,200,{settings:db.settings});}
  }
  return send(res,404,{error:'Not found'});
}

async function apiWithDatabase(req,res,url){
  if(!pool) return api(req,res,url);
  const client=await pool.connect();
  const ctx={bufferResponse:true,buffered:null};
  try{
    await client.query('BEGIN');
    const result=await client.query('SELECT state FROM app_state WHERE id=$1 FOR UPDATE',[STATE_ID]);
    if(!result.rows.length) throw new Error('Shared app_state row is missing');
    db=normalizeState(result.rows[0].state);
    await responseContext.run(ctx,()=>api(req,res,url));
    if(!ctx.buffered) throw new Error('API handler did not produce a response');
    if(req.method!=='GET'&&ctx.buffered.status<400){
      await client.query(
        'UPDATE app_state SET state=$1::jsonb,version=version+1,updated_at=now() WHERE id=$2',
        [JSON.stringify(db),STATE_ID]
      );
    }
    await client.query('COMMIT');
    writeResponse(res,ctx.buffered.status,ctx.buffered.data,ctx.buffered.type);
  }catch(err){
    await client.query('ROLLBACK').catch(()=>{});
    throw err;
  }finally{client.release();}
}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  try{
    if(url.pathname.startsWith('/api/')) return await apiWithDatabase(req,res,url);
    let file=url.pathname==='/'?'index.html':url.pathname.slice(1);
    if(!['index.html','app.js','styles.css'].includes(file)) file='index.html';
    const full=path.join(PUBLIC,file);
    const type=file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html';
    let content=fs.readFileSync(full,'utf8');
    if(file==='index.html') content=content.replace('__APP_MODE__',MODE);
    return send(res,200,content,type);
  }catch(e){console.error(e);return send(res,500,{error:'Server error'});}
});
initDatabase().then(()=>{
  server.listen(PORT,'0.0.0.0',()=>console.log(`PlanEssential ${MODE} listening on http://0.0.0.0:${PORT}`));
}).catch((err)=>{
  console.error('Failed to initialize PostgreSQL from DATABASE_URL. Refusing to start with volatile fallback data.',err);
  process.exit(1);
});
