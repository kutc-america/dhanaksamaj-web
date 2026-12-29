// Built with the same phrase list used by the private editor and offline build.
'use strict';
window.aidoScreen = (() => {
 const rules={"abuse": ["fuck", "fucker", "fucking", "fuckers", "fuckoff", "fuckyou", "motherfucker", "motherfuckers", "motherfucking", "fuk", "fck", "wtf", "bitch", "bitches", "bastard", "bastards", "bullshit", "shit", "shitty", "asshole", "assholes", "dickhead", "dumbass", "jackass", "cunt", "slut", "whore", "pussy", "cock sucker", "retard", "retarded", "porn", "pornography", "nigger", "nigga", "faggot", "kys", "madarchod", "madarchood", "maderchod", "madharchod", "mcchod", "bhenchod", "behenchod", "bahanchod", "bhenchode", "benchod", "bhenchodon", "bhosdike", "bhosadike", "bhosdiwale", "bhosdi", "chutiya", "chutiye", "chutiyon", "chutia", "chutiyaa", "chut", "gandu", "gandoo", "gaand", "gaandmar", "haramzada", "haramzade", "harami", "kamina", "kamine", "randi", "randwa", "raand", "lund", "lauda", "lawda", "lodu", "lavde", "bhadwa", "bhadwe", "bhadva", "bsdk", "bkl", "teri maa ki", "maa ki chut", "teri behen ki", "maa chod", "मादरचोद", "मादरचोदों", "मदरचोद", "बहनचोद", "भेनचोद", "बहनचोदों", "भोसेड़ीके", "भोसड़ीके", "भोसडीके", "भोसड़ीवाले", "चूतिया", "चुतिया", "चूतिये", "चूतिए", "चूतियों", "चूत", "चोदू", "गांडू", "गाँडू", "गांड", "गाँड", "हरामज़ादा", "हरामजादा", "हरामजादे", "हरामी", "कमीना", "कमीने", "रंडी", "भड़वा", "भड़वे", "भडवा", "लौड़ा", "लंड", "लौडे", "तेरी माँ की", "तेरी मां की"], "attack": ["kill yourself", "go die", "go kill yourself", "i will kill you", "i will hurt you", "wipe them out", "they should die", "kill them all", "kill all", "death to", "go back to your country", "subhuman", "human garbage", "you are trash", "you are stupid", "you idiot", "you fool", "big fools", "you people are disgusting", "you people are dirty", "you people are animals", "you are an idiot", "dirty caste", "filthy caste", "inferior caste", "caste scum", "low caste dogs", "dirty dhanak", "dirty dhanuk", "dirty dhanka", "dhanaks are dogs", "dhanaks are dirty", "dhanaks are inferior", "dhanak dogs", "mar jao", "mar ja tu", "jaan se maar dunga", "jaan se mar dunga", "sabko maar do", "gandi jaat", "gandi jati", "neech jaat", "aukat mein reh", "kutte ki aulad", "tum sab kutte", "mar dalega tujhe", "मर जाओ", "मर जा तू", "मार डालो", "सबको मार दो", "जान से मार दूंगा", "जान से मार दूँगा", "तुझे मार दूंगा", "गोली मारो", "कुत्ते की औलाद", "तुम सब कुत्ते", "गंदी जात", "गन्दी जात", "नीच जात", "नीच जाति", "औकात में रह", "गंदे लोग", "समाज का कचरा", "they deserve to die", "should be exterminated", "should be killed", "should be wiped out", "are all vermin", "are all animals", "are all dogs", "are all filthy", "i hate all", "hate all dhanak", "hate all dhanka", "hate all dhanuk", "go and die", "hate you people", "you people are scum", "सबको खत्म कर दो", "मार देना चाहिए", "नफरत करता हूँ तुमसे", "तुम सब गंदे हो", "तुम लोग जानवर हो", "तुम सब मर जाओ", "जात के कुत्ते", "नीच लोग", "तुम लोग मर जाओ", "sabko khatam kar do", "tum sab mar jao", "tum log kutte", "tum log janwar ho", "neech log", "gande log", "jaat ke kutte"], "promotion": ["buy followers", "free followers", "get rich quick", "earn money fast", "guaranteed returns", "guaranteed profit", "double your money", "online casino", "betting tips", "crypto giveaway", "buy now", "free bitcoin", "click here to win", "claim your prize", "limited time offer", "work from home and earn", "seo services", "whatsapp me now", "join my telegram", "adult video", "sex video", "call girl", "escort service", "cheap loans", "ghar baithe paise kamao", "paisa double", "घर बैठे पैसे कमाएं", "घर बैठे पैसे कमाएँ", "पैसे डबल", "पैसा दोगुना", "लॉटरी जीतें", "इनाम जीतें", "मुफ्त में कमाएं", "सट्टा लगाएं", "अश्लील वीडियो"]};
 const clean=text=>text.normalize('NFKC').toLowerCase().replace(/\p{Cf}/gu,'');
 const tokens=text=>(clean(text).replace(/\bh\s*!\s*t\b/g,'hit').replace(/([a-z])!(?=[a-z])/g,'$1i')
  .replace(/[013457@$]/g,c=>'oieastas'['013457@$'.indexOf(c)])
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .match(/[a-z0-9\u0900-\u0963\u0966-\u097f]+/g)||[]);
 const squash=s=>s.replace(/(.)\1+/gu,'$1');
 const terms=new Map();
 for(const [kind,items] of Object.entries(rules)){
  for(const text of items)terms.set(squash(tokens(text).join('')),kind);
 }
 const longest=Math.max(...Array.from(terms.keys(),s=>s.length));
 const links=/(?:https?\s*:\s*\/|www\s*\.|[a-z0-9-]+(?:\.|\s*\[dot\]\s*)(?:com|net|org|in|me|io|xyz|ru|click|top|info|co|ly|app|site|online|biz|link|cc|us|gg|shop)(?![a-z0-9]))/gi;
 return (raw,publicField=false,name=false)=>{
  const value=clean(raw).replace(/\b[mb]\.com\b/g,'commerce');
  if(!/[\p{L}\p{N}]/u.test(value))return 'empty';
  if(publicField&&/@|(?:\p{Nd}[ .()+-]*){7}/u.test(value))return 'contact';
  const urls=value.match(links)||[];
  if(urls.length&&(name||publicField||urls.length>2))return 'link';
  if(/([\p{L}\p{N}])\1{9,}/u.test(value)||/(?:^|\s)([\p{L}\p{M}\p{N}]{2,})(?:\s+\1){4,}(?![\p{L}\p{M}\p{N}])/u.test(value))return 'repetition';
  const words=tokens(value);
  for(let i=0;i<words.length;i++){
   let span='';
   for(let j=i;j<Math.min(words.length,i+longest);j++){
    span+=words[j];
    if(span.length>3*longest)break;
    const key=squash(span);
    if(key.length>longest)break;
    if(terms.has(key))return terms.get(key);
   }
  }
  return '';
 };
})();
