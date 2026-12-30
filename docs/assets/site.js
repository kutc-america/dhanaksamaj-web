'use strict';
(() => {
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const hi=document.documentElement.lang==='hi';
 // Language choice is local. Only an explicit preference can change a direct home visit.
 function editionChoice(saved,zone,language,direct){
   if(saved==='hi')return direct?'return-hi':'stay';
   if(saved==='en')return 'stay';
   return ['Asia/Kolkata','Asia/Calcutta'].includes(zone)||/^hi(?:-|$)/i.test(language)?'offer':'stay';
 }
 function setupEdition(){
   const alternate=$('.language a');
   if(!alternate||location.protocol!=='https:'||window.top!==window.self)return;
   const key='aido-language';
   const remember=lang=>{try{localStorage.setItem(key,lang)}catch{}};
   const choose=event=>{
     if(!event.defaultPrevented&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)
       remember(event.currentTarget.lang);
   };
   alternate.addEventListener('click',choose);
   if(hi)return;
   let saved='',zone='';
   try{saved=localStorage.getItem(key)}catch{}
   if(!saved)try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone}catch{}
   const direct=document.body.dataset.page==='home'&&location.pathname==='/'&&
     !location.hash&&!location.search&&!document.referrer&&
     window.performance?.getEntriesByType?.('navigation')?.[0]?.type==='navigate';
   const action=editionChoice(saved,zone,navigator.language||'',direct);
   if(action==='return-hi'){
     location.replace(alternate.href);
     return;
   }
   if(action!=='offer')return;
   try{if(sessionStorage.getItem('aido-offered-hi'))return}catch{}
   const offer=document.createElement('aside'),read=alternate.cloneNode(false),keep=document.createElement('button');
   offer.className='language-offer';
   offer.setAttribute('aria-label','Language preference');
   read.textContent='हिन्दी में पढ़ें';
   read.className='join';
   read.addEventListener('click',choose);
   keep.type='button';
   keep.textContent='Keep English';
   keep.onclick=()=>{
     remember('en');
     offer.remove();
     $('#main').focus({preventScroll:true});
   };
   offer.append(read,keep);
   $('#main').before(offer);
   try{sessionStorage.setItem('aido-offered-hi','1')}catch{}
   window.addEventListener('pageshow',()=>{try{if(localStorage.getItem(key))offer.remove()}catch{}});
 }
 setupEdition();
 const t=(en,hindi)=>hi?hindi:en;
 document.documentElement.classList.add('js');
 const fonts=$('link[data-fonts]');
 const lightData=navigator.connection?.saveData||['slow-2g','2g'].includes(navigator.connection?.effectiveType);
 if(fonts&&!lightData)fonts.media='all';
 if(lightData)all('img[loading="lazy"]').forEach(el=>el.setAttribute('fetchpriority','low'));
 const calendar=$('[data-calendar]'),community=$('[data-community-events]');
 if(calendar||community){
  function upcoming(){
   const now=new Date(Date.now()+330*60000).toISOString().slice(0,10);
   if(community){
    for(const item of community.querySelectorAll('li'))item.hidden=item.querySelector('time').dateTime<now;
    community.hidden=!community.querySelector('li:not([hidden])');
   }
   if(!calendar)return;
   for(const row of calendar.children)row.hidden=row.querySelector('time').dateTime<now;
   calendar.hidden=!calendar.querySelector('li:not([hidden])');
   $('[data-calendar-past]').hidden=!calendar.hidden;
  }
  upcoming();window.addEventListener('pageshow',upcoming);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)upcoming()});
 }
 const ticker=$('.ticker'),motion=$('.motion'),reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 let stopped=false;
 try{stopped=sessionStorage.getItem('aido-paused')==='true'}catch{}
 function motionState(){
   const still=reduce.matches&&!ticker.classList.contains('opt-in');
   ticker.classList.toggle('still',still);
   ticker.classList.toggle('paused',stopped);
   const label=still||stopped?t('Play Announcements','सूचनाएँ चलाएँ'):t('Pause Announcements','सूचनाएँ रोकें');
   motion.title=label;motion.setAttribute('aria-label',label);
 }
 motion.onclick=()=>{
  if(ticker.classList.contains('still')){ticker.classList.add('opt-in');stopped=false;$('.track').scrollLeft=0}
  else stopped=!stopped;
  try{sessionStorage.setItem('aido-paused',String(stopped))}catch{}
  motionState();
 };
 motionState();reduce.addEventListener?.('change',()=>{ticker.classList.remove('opt-in');motionState()});
 const bar=$('.bar'), menu=$('.menu'), about=$('.bar details');
 const menuText=()=>menu.setAttribute('aria-label',bar.classList.contains('open')?t('Close Menu','मेन्यू बंद करें'):t('Menu','मेन्यू'));
 const close=()=>{bar.classList.remove('open');menu.setAttribute('aria-expanded','false');about.open=false;menuText()};
 menu.onclick=()=>{if(bar.classList.contains('open'))close();else{bar.classList.add('open');menu.setAttribute('aria-expanded','true');menuText()}};
 // iPhone Mirroring can dispatch a click on the document before the tapped
 // link activates. Only an actual press outside the header dismisses it.
 document.addEventListener('pointerdown',event=>{
   if(!event.target.closest('header'))close();
   else if(!about.contains(event.target))about.open=false;
 });
 $('header').addEventListener('click',event=>{
   if(event.target.closest('a'))close();
 });
 document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&(bar.classList.contains('open')||about.open)){
    (about.open?$('summary'):menu).focus();
    if(about.open)about.open=false;else close();
   }
 });
 document.addEventListener('focusin',e=>{
  if(!about.contains(e.target))about.open=false;
  if(bar.classList.contains('open')&&!e.target.closest('header'))close();
 });
 window.matchMedia('(max-width:760px)').addEventListener?.('change',close);
 const hash=()=>location.hash.slice(1);
 // Retain folder links on the public site. Finder needs an explicit file on disk.
 if(location.protocol==='file:'){
  all('a[href]').forEach(a=>{
   if(a.getAttribute('href').startsWith('#'))return;
   const url=new URL(a.href);
   if(url.protocol==='file:'&&url.pathname.endsWith('/')){
    url.pathname+='index.html';a.href=url.href;
   }
  });
 }
 const checklist=all('.planner input');
 if(checklist.length){
  function updatePlan(){
   const values=checklist.map(el=>el.checked);
   $('.planfoot output').textContent=values.filter(Boolean).length+' / '+values.length+t(' complete',' पूरे');
   try{sessionStorage.setItem('aido_checklist',JSON.stringify(values))}catch{}
  }
  try{
   const saved=JSON.parse(sessionStorage.getItem('aido_checklist'));
   if(Array.isArray(saved))checklist.forEach((el,i)=>el.checked=saved[i]===true);
  }catch{}
  checklist.forEach(el=>el.onchange=updatePlan);
  $('.planfoot button').onclick=()=>{checklist.forEach(el=>el.checked=false);updatePlan()};
  updatePlan();
 }
 const normQuery=s=>s.normalize('NFD').toLowerCase().replace(/[\u093c]/g,'').trim();
 const normalDigit=d=>String(d.charCodeAt(0)-0x966);
 const searchWords=s=>normQuery(s).replace(/[०-९]/g,normalDigit)
   .replace(/['’]/g,'').replace(/[.,&·()—–-]+/g,' ').replace(/\s+/g,' ').trim();
 // Search equivalents only. Keep spellings and numbering from the original register.
 const variant=new Map(Object.entries({
  bagdi:'bagri',baagri:'bagri', 'बागरी':'बागडी', 'इंदोरा':'इन्दोरा',
  nugariya:'nugaria',ninaniya:'ninania',suraliya:'suralia',bamaniya:'bamania',
  kayat:'kayath',bhasodh:'bhasod',bhasor:'bhasod',khanagwal:'khangwal',
  mundariya:'mundaria',katariya:'kataria',tur:'toor',siwaan:'siwan',
  kiraar:'kirar', 'खुंडिया':'खुन्डिया','मुंदरिया':'मुन्दरिया'
 }));
 const lookupWords=s=>searchWords(s).split(' ').map(w=>variant.get(w)||w).join(' ');
 const familyQuery=s=>lookupWords(s).split(' ').filter(w=>!['gotra','gotras','gotre','gotr','gotar','गोत्र','गोतर'].includes(w)).join(' ');
 const names=all('.families li'),gq=$('#gotra-query');
 if(gq){
  const match=()=>{
   const q=familyQuery(gq.value);let total=0;
   names.forEach(item=>{
    item.hidden=!lookupWords(item.textContent).includes(q);
    if(!item.hidden)total++;
   });
   $('.lookup output').textContent=total?total+' / '+names.length:t('No match. Try a shorter spelling.','नाम नहीं मिला। कम अक्षरों से खोजें।');
  };
  gq.oninput=match;match();
  window.addEventListener('hashchange',()=>{if(/^gotra-\d+$/.test(hash())){gq.value='';match();document.getElementById(hash())?.scrollIntoView()}});
 }
 const finder=$('#finder'),query=$('#site-query'),matches=$('#matches'),launch=$('.launch-search');
 const assets=new URL('..',document.currentScript.src);
 let searchIndex;
 const extra={
  'section-meetings':'JP Nadda J P Nadda Amit Shah home minister cabinet BJP delegation Dhanak Samaj जेपी नड्डा अमित शाह गृह मंत्री प्रतिनिधिमंडल धानक समाज',
  'section-message-2014':'pm prime minister manmohan singh पीएम प्रधान मंत्री',
  'section-year-2001':'registration number NGO registered society certificate पंजीकरण प्रमाण पत्र',
  'section-year-2012':'blog archive blogspot 2 may मई ब्लॉग',
  'section-message':'president speech yogesh kirar राष्ट्रीय अध्यक्ष भाषण',
  'section-paper':'join aido membership form docx print आवेदन फॉर्म',
  'section-jobs':'job recruitment NCS SSC employment career sarkari naukri naukari bharti रोजगार नौकरी भर्ती',
  'section-education':'scholarship scholarships छात्रवृत्ति वजीफा chhatravritti vajifa post matric PMS SC',
  'section-calendar':'exam date pariksha bharti sarkari naukri परीक्षा भर्ती UPSC 2027 IAS CAPF calendar',
  'section-correspondence':'modi ke patra chitthi letters प्रधानमंत्री पत्र मोदी के पत्र',
  'section-gotra':'52 gotra gotre gotar gotr gotra list gotra suchi surname गोत्र सूची गोतर',
  'profile':'download organization profile brochure संस्था विवरण पीडीएफ डाउनलोड',
  'achievements':'recognition milestones 25 years registration 2001 2026 achievements उपलब्धियाँ सम्मान पंजीकरण रजत जयंती',
  'about':'about us founder dharam pal kirar history परिचय संस्थापक धर्मपाल किरार',
  'resources':'jobs career education sarkari naukri UPSC DIKSHA NCS NSP employment scholarships syllabus courses books पढ़ाई नौकरी छात्रवृत्ति',
  'records':'2001 2010 2014 letter manmohan singh प्रमाणपत्र डॉ मनमोहन सिंह archive dastavej dastavez दस्तावेज',
  'office-bearers':'leaders committee directory representatives पदाधिकारी संपर्क अध्यक्ष सदस्य सूची',
  'join-us':'application download pdf docx forms member join सदस्यता आवेदन फॉर्म फ़ॉर्म',
  'ancient-history':'52 gotra gotras gotre family names surnames गोत्र itihas itihaas ka itihas इतिहास का इतिहास',
  'post':'2010 2018 comments archive replies टिप्पणियाँ',
  'news':'पत्र समाचार press clippings newspapers manmohan singh 2014 prime minister letter मनमोहन सिंह प्रधानमंत्री',
  'contact':'mail email help phone number mobile सहायता संपर्क ईमेल फ़ोन नंबर मोबाइल',
  'donate':'payment receipt donation details भुगतान रसीद दान',
 };
 // Visitors also search by menu labels, common spellings and short names.
 const shortcuts={
  home:['Dhanak Samaj','dhanaksamaj','धनक समाज','धानक समाज','AIDO','A.I.D.O.','Home','मुखपृष्ठ','All India Dhanak Organization'],
  about:['About Us','परिचय'],memories:['Founder','Memories','संस्थापक','स्मृति में','Dharampal Kirar','धरम पाल किरार','धर्म पाल किरार'],
  'national-president':['President','National President','अध्यक्ष','राष्ट्रीय अध्यक्ष'],
  'office-bearers':['Office Bearers','Directory','निर्देशिका','पदाधिकारी'],
  'ancient-history':['History','इतिहास'], 'section-gotra':['Gotra','Gotras','52 Gotras','Gotra List','गोत्र','52 गोत्र','गोत्र सूची'],
  'section-faq':['FAQ','FAQs','सवाल','प्रश्न'], 'section-timeline':['Timeline','स्थापना','1982','Founding Year'],
  'section-year-2001':['Registration Number','Registration','S 38802','पंजीकरण','पंजीकरण संख्या'],
  'section-jobs':['Jobs','Job','नौकरी','रोजगार'], 'section-education':['Scholarships','Scholarship','छात्रवृत्ति'],
  'join-us':['Become a Member','Membership','Join','Join Us','सदस्य बनें','सदस्यता'],
  'section-paper':['Membership Fee','Membership Fees','Fee','Fees','सदस्यता शुल्क','शुल्क','Postal Address','डाक पता'],
  donate:['Donate','Donation','Donations','Contribute','दान','दान करें','सहयोग'],
  gallery:['Gallery','Photos','Photographs','तस्वीरें','फोटो'],video:['Videos','Video','वीडियो'],
  records:['Archive','Archives','अभिलेख'],news:['News','Press','समाचार'],
  blogs:['Blog','Blogs','ब्लॉग'],post:['Comments','Discussion','2010 Blog','Old Blog','मूल चर्चा','पुराना ब्लॉग','टिप्पणियाँ','चर्चा'],
  contact:['Contact','Contact Us','संपर्क','संपर्क करें']
 };
 const brandPrefix=/^(?:dha+nak ?sama+j|धा?नक समाज|aido|dhanak|धानक) /;
 const quick=Array.from(matches.children);
 const searchFeedback=$('#finder output'),retry=$('#retry-search');
 const topicsURL=new URL(document.currentScript.dataset.topics,document.currentScript.src);
 let loading=false,failed=false;
 function loadTopics(){
  if(loading||(!failed&&window.aidoTopics))return;
  loading=true;failed=false;
  const script=document.createElement('script');
  script.src=topicsURL.href;
  script.onload=script.onerror=()=>{
   loading=false;
   failed=!window.aidoTopics?.post||!window.aidoTopics?.['office-bearers'];
   if(failed)script.remove();
   // Read the current field, including edits made while the index loaded.
   if(finder.open)runSearch();
  };
  document.head.append(script);
 }
 retry.onclick=()=>{loadTopics();runSearch();query.focus()};
 matches.addEventListener('click',event=>{if(event.target.closest('a'))finder.close()});
 function runSearch(){
  const raw=lookupWords(query.value).replace(/\ba i d o\b/g,'aido');
  const trimmed=raw.replace(brandPrefix,'');
  const q=['dhanak samaj','धानक समाज','धनक समाज'].includes(raw)?raw:trimmed;
  const terms=q.split(/\s+/),seen=new Set();
  retry.hidden=!failed;
  if(!q||failed||!window.aidoTopics){
   if(matches.firstElementChild!==quick[0]){
    matches.replaceChildren(...quick);matches.scrollTop=0;
   }
   matches.dataset.count=0;
   searchFeedback.textContent=failed?t('Search is unavailable. Try again or use a link below.','खोज उपलब्ध नहीं है। फिर से कोशिश करें या नीचे दिए गए लिंक चुनें।'):
     q?t('Loading search results…','खोज के परिणाम लोड हो रहे हैं…'):t('Quick Links','उपयोगी लिंक');
   return;
  }
  matches.replaceChildren();matches.scrollTop=0;
  const scored=[];
  searchIndex??=Object.entries(window.aidoTopics).map(([key,pair])=>{
   const [path,name,desc]=pair[hi?1:0];
   const title=lookupWords(pair.map(r=>r[1]).join(' '));
   const aliases=key.startsWith('section-letter-')?
    (key==='section-letter-2020-11'?'Amit Shah अमित शाह गृह मंत्री home minister दीवाली':'Narendra Modi PM Prime Minister नरेंद्र मोदी नरेन्द्र मोदी प्रधानमंत्री')+' letter पत्र patra chitthi '+
    ({'2018-11':'दीवाली','2019-01':'Ayushman Bharat आयुष्मान भारत','2019-06':'chunav election elections','2021-01':'New Year नया साल नववर्ष'}[key.slice(-7)]||''):
    key.startsWith('section-region-')?'state president office bearers representative प्रदेश अध्यक्ष प्रतिनिधि':extra[key]||'';
   const names=[...pair.map(r=>r[1]),...(shortcuts[key]||[])].map(lookupWords);
   const text=names.join(' ')+' '+lookupWords(pair.map(r=>r[2]).join(' ')+' '+aliases);
   return {key,path,name,desc,title,text,names};
  });
  const exactLabel=searchIndex.some(item=>item.names.includes(q));
  for(const {key,path,name,desc,title,text,names} of searchIndex){
   if(!terms.every(w=>text.includes(w)))continue;
   // A short exact menu label can also occur inside an unrelated word.
   // For instance दान in मैदान should not bring up a venue for a donation search.
   if(exactLabel&&!(' '+text+' ').includes(' '+q+' ')&&!names.includes(raw))continue;
   if(key.startsWith('name-')&&(!terms.some(w=>title.includes(w))||seen.has(title)))continue;
   seen.add(title);
   const rank=names.includes(raw)?-3:names.includes(q)?-2:
     names.some(n=>(' '+n+' ').includes(' '+q+' '))?-1:
     title.includes(q)?0:terms.every(w=>title.includes(w))?1:
     key.startsWith('section-')?2:key.startsWith('name-')?4:3;
   scored.push({path,name,desc,rank});
  }
  // When two headings contain the same phrase, prefer the more specific title.
  scored.sort((a,b)=>a.rank-b.rank||(a.rank<=0?a.name.length-b.name.length:0));
  function add(path,name,detail){
   const a=document.createElement('a'),small=document.createElement('small');
   const u=new URL(path,assets);
   if(location.protocol!=='file:')u.pathname=u.pathname.replace(/index[.]html$/,'');
   a.href=u.href;a.tabIndex=0;a.textContent=name;small.textContent=detail;a.append(small);matches.append(a);
  }
  for(const item of scored)add(item.path,item.name,item.desc);
  for(const key of ['office-bearers','post']){
    const [path,title]=window.aidoTopics[key][hi?1:0];
    add(path+'#lookup-'+encodeURIComponent(query.value.trim()),title,t('Search here for ','यहाँ खोजें ')+query.value.trim());
  }
  matches.dataset.count=scored.length;
  searchFeedback.textContent=!scored.length?t('No pages found. Try a shorter phrase or search the lists below.','कोई पृष्ठ नहीं मिला। कम शब्द लिखें या नीचे दी गई सूचियों में खोजें।'):
    scored.length+(scored.length===1?t(' match',' परिणाम'):t(' matches',' परिणाम'));
 }
 query.oninput=runSearch;
 finder.addEventListener('keydown',e=>{
  if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const first=matches.firstElementChild;
  if(e.target===query){
   if(e.key==='ArrowDown'&&first){e.preventDefault();first.focus()}
   if(e.key==='Enter'&&first&&searchWords(query.value)&&Number(matches.dataset.count)){
    e.preventDefault();first.click();
   }
  }else if(matches.contains(e.target)&&['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();
   const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling||query;
   next?.focus();
  }
 });
 const begin=()=>{close();query.value='';loadTopics();runSearch();finder.showModal();query.focus()};
 launch.onclick=begin;
 finder.addEventListener('click',e=>{
  if(e.target!==finder)return;
  const box=finder.getBoundingClientRect();
  if(e.clientY<box.top||e.clientY>box.bottom||e.clientX<box.left||e.clientX>box.right)finder.close();
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!document.querySelector('dialog[open]')&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,select,textarea,[contenteditable]')){
   e.preventDefault();begin();
  }
 });
 const up=$('.to-top');
 const scrollState=()=>{up.hidden=window.scrollY<Math.min(620,innerHeight)};
 scrollState();window.addEventListener('scroll',scrollState,{passive:true});
 const reflectLocation=id=>{
   if(/^comments-\d{4}$/.test(id)||id.startsWith('region-')||id.startsWith('lookup-')||document.getElementById(id)||['membership','blog','help','donation','media'].includes(id))all('.language a,.language-offer a').forEach(a=>a.hash=id);
   else all('.language a,.language-offer a').forEach(a=>a.hash='');
 };
 const keepLocation=()=>{
   const id=hash();
   reflectLocation(id);
   const essay=id==='original-essay'&&document.getElementById(id);
   if(essay&&!essay.open){essay.open=true;essay.scrollIntoView({block:'start'})}
 };
 keepLocation();window.addEventListener('hashchange',keepLocation);
 // Only stable, public section IDs go in the URL. Do not put form fields there.
 const rememberSection=id=>{
  reflectLocation(id);
  if(id===hash())return;
  const u=new URL(location.href);u.hash=id;
  try{history.replaceState(history.state,'',u.href)}catch{
   // Keep public section URLs usable if the browser limits History API updates.
   if(id)location.hash=id;
  }
 };
 const eras=$('.eras');
 if(eras){
  const tabs=all('.era-nav button');
  const panels=all('.eras details').map((d,i)=>{
    const panel=document.createElement('section'),title=document.createElement('h3');
    panel.setAttribute('role','tabpanel');panel.tabIndex=0;panel.id=d.id;
    panel.setAttribute('aria-labelledby',tabs[i].id);title.textContent=d.querySelector('summary').textContent;
    panel.append(title,d.querySelector('p'));d.replaceWith(panel);return panel;
  });
  const select=(i,remember=false)=>{
   tabs.forEach((b,j)=>{b.tabIndex=i===j?0:-1;b.setAttribute('aria-selected',String(i===j));panels[j].hidden=i!==j});
   if(remember)rememberSection(panels[i].id);
  };
  tabs.forEach((b,i)=>{
   b.onclick=()=>select(i,true);
   b.onkeydown=e=>{
    const next={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
    if(next===undefined)return;e.preventDefault();select(next,true);tabs[next].focus();
   };
  });
  const readPeriod=()=>{
   const i=panels.findIndex((panel,j)=>panel.id===hash()||tabs[j].id===hash());
   if(i<0)return;
   select(i);eras.scrollIntoView({block:'start'});
  };
  select(0);eras.classList.add('ready');readPeriod();
  window.addEventListener('hashchange',readPeriod);
 }
 if(document.body.dataset.page==='home'){
   const legacy={join:'join-us',contact:'contact',history:'ancient-history',bearers:'office-bearers'};
   function restore(){
    if(Object.hasOwn(legacy,hash())&&!document.getElementById(hash()))location.replace((hi?'hi/':'')+legacy[hash()]+'.html');
    if(hash()==='home')window.scrollTo(0,0);
   }
   restore();window.addEventListener('hashchange',restore);
   const carousel=$('.slides'),slides=all('.slides figure');
   let n=0;
   function changeSlide(step){
    const following=slides[n].contains(document.activeElement);
    slides[n].hidden=true;
    n=(n+step+slides.length)%slides.length;
    slides[n].hidden=false;
    if(following)slides[n].querySelector('a').focus({preventScroll:true});
   }
   all('[data-dir]').forEach(b=>b.onclick=()=>changeSlide(Number(b.dataset.dir)));
   carousel.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();changeSlide(e.key==='ArrowLeft'?-1:1);
   });
   onSwipe(carousel,changeSlide);
 }
 const dialog=$('dialog'), picture=$('dialog img'), caption=$('dialog span');
 let active;
 const visible=(root=document)=>Array.from(root.querySelectorAll('[data-light]:not([hidden])'));
 const collection=a=>{
   const group=a.closest('.pictures,.strip,.press,.facsimiles,.museum');
   if(group)return visible(group);
   // Keep standalone documents outside neighbouring photo and press collections.
   return [a];
 };
 const hasViewerId=id=>/^(photo|press)-/.test(id);
 function show(a,fromTap=false){
   if(!a||!dialog.showModal)return;
   active=a;
   if(hasViewerId(a.id)){
     // Open one history entry per session. Swiping updates only that entry.
     if(fromTap&&window.top===window&&location.protocol!=='file:'&&!dialog.open&&hash()!==a.id){
       const dest=new URL(location.href);dest.hash=a.id;
       try{history.pushState({...history.state,aidoViewer:true},'',dest.href)}catch{}
     }
     rememberSection(a.id);
   }
   document.querySelector("dialog .expand").href=a.href;
   picture.src=a.href;picture.alt=a.dataset.caption;
   const set=collection(a);
   all('dialog [data-step]').forEach(button=>button.hidden=set.length<2);
   caption.textContent=a.dataset.caption+(set.length>1?' · '+(set.indexOf(a)+1)+' / '+set.length:'');
   caption.scrollTop=0;
   if(!dialog.open)dialog.showModal();
 }
 function move(by){const set=collection(active);if(set.length>1)show(set[(set.indexOf(active)+by+set.length)%set.length])}
 all('[data-light]').forEach(a=>a.onclick=event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey||!dialog.showModal)return;
   event.preventDefault();show(a,true);
 });
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  if(hasViewerId(hash())){
    if(window.top===window&&history.state?.aidoViewer)history.back();
    else rememberSection($('.press')?'press':'');
  }
  if(active?.isConnected&&!active.hidden)active.focus({preventScroll:true});
 });
 window.addEventListener('popstate',()=>{
   if(dialog.open&&hasViewerId(active?.id)&&!hasViewerId(hash()))dialog.close();
 });
 $('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 all('[data-step]').forEach(b=>b.onclick=()=>move(Number(b.dataset.step)));
 dialog.onkeydown=event=>{if(event.altKey||event.metaKey||event.ctrlKey)return;if(event.key==='ArrowLeft')move(-1);if(event.key==='ArrowRight')move(1)};
 function onSwipe(element,change){
  let start;
  element.addEventListener('touchstart',e=>{
   start=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  element.addEventListener('touchcancel',()=>{start=null});
  element.addEventListener('touchend',e=>{
   if(!start||e.touches.length)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
   start=null;
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)change(dx<0?1:-1);
  },{passive:true});
 }
 onSwipe(dialog,move);
 function tab(i){
  all('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===i)));
  all('[data-kind]').forEach(a=>a.hidden=i!=='0'&&a.dataset.kind!==i);
  $('.tabs output').textContent=visible().length+t(' photos',' तस्वीरें');
 }
 if($('.tabs')){
  tab('0');all('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
  const readImage=()=>{
   const item=document.getElementById(hash());
   if(!item?.matches('.pictures [data-light]')||(dialog.open&&item===active))return;
   if(item.hidden)tab('0');
   item.scrollIntoView({block:'center'});show(item);
  };
  readImage();window.addEventListener('hashchange',readImage);
 }
 const fields=all('.programmes details');
 if(fields.length){
   function openTopic(){
    const panel=fields.find(x=>x.id===hash());
    if(panel){panel.open=true;panel.scrollIntoView({block:'start'})}
   }
   fields.forEach(x=>{
    x.querySelector('summary').addEventListener('click',event=>{
      if(x.open){event.preventDefault();return}
      fields.forEach(other=>other.open=false);
      rememberSection(x.id);
    });
   });
   openTopic();window.addEventListener('hashchange',openTopic);
 }
 const choose=$('#home-region'),regionalResult=$('#regional-result');
 if(choose&&regionalResult){
   const showOffice=()=>{
    regionalResult.replaceChildren();
    const chosen=choose.selectedOptions[0];
    if(!chosen?.dataset.president)return;
    const line=(role,name)=>{
     const el=document.createElement('span'),person=document.createElement('strong');
     person.textContent=name;el.append(role+' · ',person);regionalResult.append(el);
    };
    line(t('State Representative','प्रदेश प्रतिनिधि'),chosen.dataset.president);
    if(chosen.dataset.youth)line(t('Youth Representative','युवा प्रतिनिधि'),chosen.dataset.youth);
    const note=document.createElement('small');
    note.textContent=t('Please confirm current appointments with the office.','वर्तमान पदाधिकारियों की पुष्टि कार्यालय से करें।');
    regionalResult.append(note);
   };
   choose.addEventListener('change',showOffice);showOffice();
 }
 const localOffice=$('.region-search');
 if(localOffice)localOffice.onsubmit=e=>{
   e.preventDefault();
   const target=new URL(localOffice.action),region=$('#home-region').value;
   target.hash=region===''?'regional':'region-'+region;
   location.assign(target.href);
 };
 const respond=$('details#comment');
 if(respond){
  const reveal=()=>{
   if(hash()==='comment'||hash()==='commentReplyTitle'){
    respond.open=true;
    respond.scrollIntoView({block:'start'});
   }
  };
  reveal();window.addEventListener('hashchange',reveal);
  all('.thread a[href="#comment"]').forEach(link=>link.addEventListener('click',()=>{respond.open=true}));
 }
 const field=$('#find'),year=$('#year'),region=$('#region');
 if(field){
  const scope=$('#scope'),rows=all('[data-entry]'),reset=$('.reset-filter');
  const views=$('.message-views');
  let focused=false;
  const long=all('#commentArea .reply details'),toggle=$('.expand-comments');
  const shown=()=>long.filter(d=>!d.closest('.reply').hidden);
  function updateExpand(){
   if(!toggle)return;
   const visible=shown();
   toggle.hidden=!visible.length;
   toggle.textContent=visible.every(d=>d.open)?t('Collapse Long Comments','लंबी टिप्पणियाँ समेटें'):t('Expand Long Comments','लंबी टिप्पणियाँ पूरी पढ़ें');
  }
  if(toggle){
   toggle.onclick=()=>{
    const list=shown(),open=list.some(d=>!d.open);
    list.forEach(d=>d.open=open);updateExpand();
   };
   long.forEach(d=>d.addEventListener('toggle',updateExpand));
  }
  const clear=()=>{
   focused=false;
   field.value='';
   if(year)year.value='';
   if(scope)scope.value='all';
   if(region)region.value='';
   long.forEach(d=>d.open=false);
   filter();
  };
  reset.onclick=()=>{
   clear();
   if(/^(lookup-|region-|comments-|president-messages$)/.test(hash()))rememberSection(region?'regional':year?'comments':'');
   field.focus({preventScroll:true});
  };
  function norm(value){
   const text=normQuery(value).replace(/[०-९]/g,normalDigit);
   if(!region)return text;
   return text.replace(/[.,]/g,' ').replace(/\bsonepat\b/g,'sonipat')
    .replace(/\bgurugram\b/g,'gurgaon').replace(/गुरुग्राम|गुडगांव/g,'गुडगाँव')
    .replace(/बागडी/g,'बागरी').trim();
  }
  const details=rows.map(r=>r.querySelector('.reply details'));
  const aliases=el=>el.hasAttribute('data-president')?' Yogesh Kirar President योगेश किरार अध्यक्ष':'';
  const terms=rows.map(r=>norm(r.textContent+' '+(r.dataset.extra||'')+aliases(r)));
  const authorNames=scope?rows.map(r=>norm(r.querySelector('.comment-byline h3').textContent+aliases(r))):[];
  const bundles=rows.map(r=>Array.from(r.querySelectorAll('.early-letter'),el=>({
   el,author:norm(el.querySelector('strong').textContent+aliases(el)),all:norm(el.textContent+aliases(el))
  })));
  function filter(){
   let count=0;
   const words=norm(field.value).split(/\s+/);
   if(views){
    $('#commentArea').classList.toggle('president-only',focused);
    for(const a of views.children){
     if((a.hash==='#president-messages')===focused)a.setAttribute('aria-current','true');
     else a.removeAttribute('aria-current');
    }
   }
   const byName=scope?.value==='author';
   const match=text=>words.every(w=>text.includes(w));
   rows.forEach((r,i)=>{
    const letters=bundles[i];
    for(const item of letters){
     const hidden=(focused&&!item.el.hasAttribute('data-president'))||!match(byName?item.author:item.all);
     if(item.el.hidden!==hidden)item.el.hidden=hidden;
    }
    const hit=letters.length?letters.some(item=>!item.el.hidden):
     (!focused||r.hasAttribute('data-president'))&&match((byName?authorNames:terms)[i]);
    const hide=!!(region&&region.value!==''&&r.dataset.region!==region.value)||!!(year?.value&&r.dataset.year!==year.value)||!hit;
    if(r.hidden!==hide)r.hidden=hide;
    if(!hide)count+=focused&&letters.length?letters.filter(item=>!item.el.hidden).length:1;
    if(details[i]&&field.value&&details[i].open===hide)details[i].open=!hide;
   });
   updateExpand();
   all('[data-group]').forEach(g=>g.hidden=!g.querySelector('[data-entry]:not([hidden])'));
   reset.hidden=!(field.value||region?.value||year?.value||scope?.value==='author');
   $('.filters output').textContent=count?count+t(count===1?' result':' results',' परिणाम'):t('No results. Try a shorter search or clear the filters.','कोई परिणाम नहीं मिला। कम शब्द लिखें या फ़िल्टर हटाएँ।');
  }
  const restoreLookup=()=>{
    if(year){
      const id=hash(),reply=document.getElementById(id)?.closest('.reply[data-entry]');
      if(id==='president-messages'){
        field.value='';year.value='';scope.value='all';focused=true;filter();
        views.scrollIntoView({block:'start'});
        return;
      }
      if(focused)clear();
      if(reply){
        const letter=document.getElementById(id).closest('.early-letter');
        if(reply.hidden||letter?.hidden)clear();
        const full=reply.querySelector('details');
        if(full)full.open=true;
        (letter||reply).scrollIntoView({block:'start'});
      }else if(/^comments-\d{4}$/.test(id)&&Array.from(year.options).some(o=>o.value===id.slice(9))){
        field.value='';year.value=id.slice(9);filter();$('#comments').scrollIntoView();
      }else if(id==='comments'||id==='commentArea'){clear()}
    }
    if(/^press-\d+$/.test(hash())&&$('.press')){
      const item=document.getElementById(hash());
      if(item?.hidden)clear();
      if(item&&(!dialog.open||item!==active)){item.scrollIntoView({block:'center'});show(item)}
    }
    if(region&&['national','states','youth','members'].includes(hash())){
      clear();document.getElementById(hash()).scrollIntoView({block:'start'});
    }
    if(region&&/^region-\d+$/.test(hash())&&document.getElementById(hash())){
      region.value=hash().slice(7);field.value='';filter();
      $('#regional').scrollIntoView();
    }
    if(hash().startsWith('lookup-')){
      try{field.value=decodeURIComponent(hash().slice(7))}catch{return}
      if(region)region.value='';if(year)year.value='';if(scope)scope.value='all';
      filter();field.scrollIntoView({block:'center'});
    }
  };
  if($('.archive-page'))window.addEventListener('hashchange',()=>{
   const target=document.getElementById(hash());
   if(target?.closest('[data-entry], [data-group]')&&field.value){
    clear();target.scrollIntoView({block:'start'});
   }
  });
  if(region)all('.directory-links a').forEach(link=>link.addEventListener('click',clear));
  if(region)region.onchange=()=>{
    field.value='';filter();
    const id=region.value===''?'regional':'region-'+region.value;
    rememberSection(id);
  };
  field.oninput=()=>{
    if(region&&['national','states','youth','members'].includes(hash()))rememberSection('regional');
    if(year&&(/^(lookup-|letter-|blogCommentReplyWrapper_|[0-9]+$)/.test(hash())))rememberSection(year.value?'comments-'+year.value:'comments');
    else if(hash().startsWith('lookup-'))rememberSection(region?'regional':'');
    filter();
  };
  if(scope)scope.onchange=()=>{field.oninput();field.focus({preventScroll:true})};
  if(year)year.onchange=()=>{if(!focused)rememberSection(year.value?'comments-'+year.value:'comments');filter()};
  filter();restoreLookup();
  window.addEventListener('hashchange',restoreLookup);
  all('.parent').forEach(a=>a.onclick=clear);
  if(views)all('a[href="#president-messages"],.message-views a').forEach(a=>a.addEventListener('click',()=>{
   if(a.hash===location.hash)restoreLookup();
  }));
  if(year)all('.stamp').forEach(a=>a.addEventListener('click',()=>{
    const full=a.closest('.reply').querySelector('details');if(full)full.open=true;
  }));
 }
 const normalDigits=value=>value.replace(/[०-९]/g,normalDigit);
 all('.compose').forEach(form=>{
   const f=form.elements, review=form.querySelector('.review'), draft=review.querySelector('textarea'),send=review.querySelector('.send'),status=review.querySelector('output');
   const note=review.querySelector('.send-note'),openLabel=send?.textContent;
   const warning=form.querySelector('.form-warning');
   const messages={
    empty:t('Please enter a name or message in words.','कृपया नाम या संदेश शब्दों में लिखें।'),
    contact:t('Leave email addresses and phone numbers out of public comments.','सार्वजनिक टिप्पणी में ईमेल या फ़ोन नंबर न लिखें।'),
    link:t('Remove links from public comments and names. Use at most one reference link in a private enquiry.','सार्वजनिक टिप्पणियों और नाम में लिंक न डालें। निजी पूछताछ में अधिकतम एक लिंक रखें।'),
    repetition:t('Please remove repeated words or characters.','कृपया बार-बार दोहराए गए शब्द या अक्षर हटाएँ।'),
    promotion:t('Please remove advertising or promotional offers.','कृपया विज्ञापन या प्रचार सामग्री हटाएँ।'),
    abuse:t('Please remove abusive language. You can describe an incident without quoting insults.','कृपया अपशब्द हटाएँ। गाली दोहराए बिना घटना का विवरण लिख सकते हैं।'),
    attack:t('Please describe your concern without insults or threats.','कृपया बिना अपमान या धमकी के अपनी बात लिखें।')
   };
   function warn(text,field){
    warning.textContent=text;warning.hidden=false;
    if(field){field.setAttribute('aria-invalid','true');field.focus()}
    warning.scrollIntoView({block:'nearest'});
   }
   function permitted(){
    if(form.querySelector('[data-trap]').value || typeof window.aidoScreen!=='function'){
     warn(t('Unable to check this draft. Refresh the page and try again.','मसौदे की जाँच नहीं हो सकी। पृष्ठ फिर से खोलकर कोशिश करें।'));return false;
    }
    const comment=form.dataset.kind==='comment';
    for(const field of form.querySelectorAll('[name="fullname"],[name="message"],[name="reason"],[name="city"],[name="address"],[name="caste"]')){
     if(!field.value.trim())continue;
     const code=window.aidoScreen(field.value,comment,field.name==='fullname');
     if(!code)continue;
     // Private reports of discrimination can quote what was said.
     if(['attack','abuse'].includes(code)&&field.name==='message'&&['rights','help'].includes(f.subject?.value))continue;
     const details=field.closest('details');if(details)details.open=true;
     warn(messages[code],field);return false;
    }
    return true;
   }
   const meter=form.querySelector('.comment-length span');
   if(meter){
    const count=()=>meter.textContent=f.message.value.length+' / '+f.message.maxLength;
    f.message.addEventListener('input',count);count();
   }
   const refresh=()=>{
     warning.hidden=true;warning.textContent='';
     form.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
     note.textContent='';review.hidden=true;send?.removeAttribute('href');draft.value='';status.textContent='';
     form.querySelectorAll('[data-amount]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.amount===f.amount.value)));
   };
   if(f.subject){
    const selectSubject=()=>{
     if(Array.from(f.subject.options).some(o=>o.value===hash())){
      f.subject.value=hash();f.message.placeholder='';refresh();
      if(hash()==='membership'&&f.message&&!f.message.value){
       f.message.placeholder=t('Ask about the current membership fee and postal address.','सदस्यता शुल्क और डाक पते के बारे में पूछें।');
      }
     }
    };
    f.subject.addEventListener('change',()=>{f.message.placeholder=''});
    selectSubject();window.addEventListener('hashchange',selectSubject);
   }
   form.addEventListener('input',e=>{e.target.setCustomValidity('');refresh()});
   form.addEventListener('change',event=>{event.target.setCustomValidity('');refresh()});
   const invalid=(field,msg)=>{
     field.setCustomValidity(msg);field.reportValidity();
   };
   const needsReply=()=>f.email&&!f.email.value.trim()&&!f.phone.value.trim();
   form.querySelectorAll('[data-amount]').forEach(b=>b.onclick=()=>{f.amount.value=b.dataset.amount;f.amount.dispatchEvent(new Event('input',{bubbles:true}))});
   const printButton=form.querySelector('.printrequest');
   if(printButton)printButton.onclick=()=>{
    const sheet=document.createElement('section');
    sheet.className='printsheet';
    const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;sheet.append(el);return el};
    const mark=add('img','');mark.alt='';mark.src=form.dataset.mark;
    add('h1',t('All India Dhanak Organisation','अखिल भारतीय धानक संगठन'));
    add('h2',form.dataset.title);
    add('aside',t('Recent Photo','हाल की तस्वीर'));
    for(const key of ['fullname','father','postal','city','state','phone','email','study','work','affiliation','caste','reason']){
     const input=f[key];
     const title=input.parentNode.querySelector('span').textContent.replace(/ \*$/,'');
     const row=add('div',''),label=document.createElement('b');
     label.textContent=title;row.append(label,document.createTextNode(input.value.trim()));
    }
    add('p',t('Confirm the mailing address and membership terms with your representative.','आवेदन भेजने से पहले अपने प्रतिनिधि से डाक पते और सदस्यता की शर्तों की पुष्टि करें।'));
    add('footer',t('Date','दिनांक')).append(Object.assign(document.createElement('span'),{textContent:t('Applicant’s Signature','आवेदक के हस्ताक्षर')}));
    document.querySelector('.printsheet')?.remove();document.body.append(sheet);
    document.body.classList.add('printing');
    window.addEventListener('afterprint',()=>{sheet.remove();document.body.classList.remove('printing')},{once:true});
    if(mark.decode)mark.decode().catch(()=>{}).then(()=>window.print());
    else window.print();
   };
   form.onsubmit=event=>{
    event.preventDefault();
    if(form.querySelector('button.join:not([type])').disabled||!permitted())return;
    const lines=[];
    const title=f.subject?f.subject.selectedOptions[0].text:form.dataset.title;
    for(const input of form.querySelectorAll('[name]:not([data-paper]):not([data-trap])')){
      let v=input.value.trim();
      if(input.required&&!v)return invalid(input,t('Please complete this field.','कृपया यह जानकारी भरें।'));
      if(form.dataset.kind==='comment'&&/@|(?:\p{Nd}[ .()+-]*){7}/u.test(v))
       return invalid(input,t('Remove email addresses and long numbers before sharing this publicly.','सार्वजनिक टिप्पणी से ईमेल पते और लंबी संख्याएँ हटा दें।'));
      if(v&&input.name==='phone'){
       const compact=normalDigits(v).replace(/[().\s–-]/g,'');
       if(!/^\+?[0-9]{7,15}$/.test(compact))return invalid(input,t('Enter a phone number with 7 to 15 digits.','कृपया 7 से 15 अंकों का फ़ोन नंबर लिखें।'));
       v=compact;
      }
      if(v&&input.name==='amount'){
       const digits=normalDigits(v).replace(/^₹\s*/,'');
       if(!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})$/.test(digits)||!/[1-9]/.test(digits))
        return invalid(input,t('Enter an amount in whole rupees or leave it blank.','कृपया पूरे रुपये में राशि लिखें या इसे खाली छोड़ दें।'));
       v=digits.replace(/,/g,'').replace(/^0+/,'');
      }
      if(input.name==='subject'||!v)continue;
      const labels={purpose:t('Purpose','उद्देश्य'),amount:t('Amount','राशि'),reason:t('Reason for joining','सदस्यता का उद्देश्य'),phone:t('Phone','फ़ोन')};
      const label=labels[input.name]||input.parentNode.querySelector('span').textContent.replace(/ (?:\*|\(optional\)|\(वैकल्पिक\))$/,'');
      lines.push(label+' — '+(input.name==='amount'?'₹':'')+v);
    }
    if(form.dataset.kind==='comment')lines.unshift($('link[rel="canonical"]').href);
    if(form.dataset.kind==='donate')lines.push('',t('Please let me know how to contribute and obtain a receipt.','कृपया दान की प्रक्रिया और रसीद की जानकारी दें।'));
    const message=title+'\n\n'+lines.join('\n');
    draft.value=message;
    if(!send){
      note.textContent=t('Nothing has been sent. Copy your draft before leaving this page.','अभी कुछ नहीं भेजा गया है। पृष्ठ छोड़ने से पहले मसौदा कॉपी कर लें।');
    }else{
      const to='mailto:info@dhanaksamaj.com?subject='+encodeURIComponent(title);
      const full=to+'&body='+encodeURIComponent(message);
      const long=full.length>2000;
      send.href=long?to:full;
      send.hidden=false;
      send.textContent=openLabel;
      const copy=form.querySelector('.copy');
      if(long)send.before(copy);else send.after(copy);
      note.textContent=long
        ?t('This message is long. Copy it first, then open your email app, paste it and press Send.','संदेश लंबा है। पहले इसे कॉपी करें। फिर ईमेल ऐप खोलें, संदेश पेस्ट करें और भेजें।')
        :t('Your email app will open a draft. Press Send there to reach the office.','ईमेल ऐप में आपका संदेश खुलेगा। कार्यालय को भेजने के लिए वहाँ भेजें बटन दबाएँ।');
      if(form.dataset.kind==='comment'&&!direct){
        note.textContent=t('Nothing has been sent yet. ','अभी कुछ नहीं भेजा गया है। ')+note.textContent;
      }
    }
    status.textContent='';
    if(direct){
      direct.disabled=false;
      direct.hidden=!form.dataset.endpoint||needsReply();
      if(needsReply())note.textContent+=' '+t('For direct submission, enter an email address or phone number so the office can reply.','वेबसाइट से सीधे भेजने के लिए अपना ईमेल या फ़ोन नंबर लिखें ताकि कार्यालय जवाब दे सके।');
      else if(!send)note.textContent=t('Review your draft before sending it to AIDO.','संगठन को भेजने से पहले मसौदा जाँच लें।');
      else note.textContent=t('Send directly to AIDO or use email. ','संगठन को सीधे भेजें या ईमेल का उपयोग करें। ')+note.textContent;
    }
    review.hidden=false;draft.focus({preventScroll:true});
    review.scrollIntoView({block:'nearest'});
   };
   form.querySelector('.revise').onclick=()=>{
     refresh();form.querySelector('button.join:not([type])').disabled=false;f.fullname.focus();
   };
   const direct=form.querySelector('.direct');
   if(direct){
    const endpoint=form.dataset.endpoint;
    const ready=/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9_-]+$/.test(endpoint);
    direct.hidden=!ready;
    let busy=false;
    const resetSend=()=>{if(!busy)direct.disabled=false};
    form.addEventListener('input',resetSend);
    form.addEventListener('change',resetSend);
    // Editing is required before a confirmed delivery can be sent again.
    const previewButton=form.querySelector('button.join:not([type])');
    form.addEventListener('input',()=>{if(!busy)previewButton.disabled=false});
    form.addEventListener('change',()=>{if(!busy)previewButton.disabled=false});
    direct.onclick=async()=>{
     if(!ready||busy||direct.hidden||needsReply()||direct.disabled||review.hidden||!draft.value||!form.reportValidity()||!permitted())return;
     const key='aido-last-attempt';
     let last=window.aidoLastAttempt||0;
     try{last=Math.max(last,Number(sessionStorage.getItem(key))||0)}catch{}
     if(Date.now()-last<30000){
      status.textContent=t('Please wait 30 seconds before sending again.','फिर से भेजने से पहले 30 सेकंड प्रतीक्षा करें।');return;
     }
     window.aidoLastAttempt=Date.now();
     try{sessionStorage.setItem(key,String(window.aidoLastAttempt))}catch{}
     const data={subject:draft.value.split('\n')[0],message:draft.value,category:form.dataset.kind};
     if(f.email?.value)data.email=f.email.value.trim();
     const controller=new AbortController();
     const controls=[...form.querySelectorAll('button,input,select,textarea:not([readonly])')].filter(el=>!el.disabled);
     busy=true;
     controls.forEach(el=>el.disabled=true);if(send)send.hidden=true;
     status.textContent=t('Sending…','भेजा जा रहा है…');
     const timer=setTimeout(()=>controller.abort(),15000);
     let accepted=false;
     try{
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),credentials:'omit',redirect:'error',referrerPolicy:'origin',signal:controller.signal});
      if(!res.ok)throw Error();
      const body=await res.json();
      if(body.ok!==true||body.errors?.length)throw Error();
      accepted=true;note.textContent='';
      status.textContent=form.dataset.kind==='comment'?t('Comment submitted for editorial review.','टिप्पणी समीक्षा के लिए भेज दी गई है।'):t('Message submitted for delivery. Please wait for the office to reply.','संदेश भेज दिया गया है। कृपया कार्यालय के जवाब की प्रतीक्षा करें।');
     }catch{
      status.textContent=t('Delivery could not be confirmed. You can copy the message or use your email app.','संदेश भेजने की पुष्टि नहीं हुई। संदेश कॉपी करें या अपने ईमेल ऐप से भेजें।');
      if(send)send.hidden=false;
      else status.textContent=t('Delivery could not be confirmed. Copy your draft to keep it.','संदेश भेजने की पुष्टि नहीं हुई। मसौदा कॉपी करके रख लें।');
     }finally{
      clearTimeout(timer);busy=false;
      controls.forEach(el=>el.disabled=false);direct.disabled=accepted;previewButton.disabled=accepted;
     }
    };
   }
   form.querySelector('.copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(draft.value);status.textContent=t('Message copied.','संदेश कॉपी हो गया।')}
    catch{draft.focus();draft.select();status.textContent=t('Select Copy on your device.','अपने डिवाइस पर कॉपी चुनें।')}
   };
 });
})();
document.querySelectorAll('a.watch').forEach(link=>{
 if(location.protocol==='file:')return;
 link.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey)return;
  event.preventDefault();
  const frame=document.createElement('iframe');
  frame.title=link.querySelector('img').alt;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.allow='autoplay; encrypted-media; picture-in-picture';
  frame.allowFullscreen=true;
  frame.src='https://www.youtube-nocookie.com/embed/'+link.dataset.id+'?autoplay=1';
  link.replaceWith(frame);frame.focus();
 });
});
