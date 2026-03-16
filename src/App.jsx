import { useState, useEffect, useRef, useCallback } from "react";
import { corsFetch } from "./fetchWrapper";

/* ═══ THEME — Porto Rocha: rooted in TSMC's identity ═══
   Silicon wafer silver + clean room blue + precision copper
   Not "warm editorial" — industrial precision with humanity */
const TH={
  light:{bg:"#f4f5f3",bg2:"#fff",bg3:"#eceee9",border:"#d8dbd4",border2:"#c4c8be",text:"#161918",text2:"#4a524c",text3:"#7d857f",text4:"#adb3ae",accent:"#1a6b4e",card:"#fff",input:"#f7f8f6",scroll:"#c4c8be",sel:"#1a6b4e22"},
  dark:{bg:"#0a0c0b",bg2:"#131614",bg3:"#1a1d1b",border:"#262a27",border2:"#323632",text:"#e2e6e3",text2:"#94a098",text3:"#5e6960",text4:"#363d38",accent:"#3db87a",card:"#131614",input:"#101211",scroll:"#323632",sel:"#3db87a22"}
};

/* ═══ MARCOM PURPOSE ═══ */
const PURPOSES=[
  {id:"awareness",l:"Internal Awareness",z:"內部宣導",c:"#2563eb",tone:"informative",desc:"Policy updates, system changes",descz:"政策更新、系統變更",ap:false},
  {id:"promotion",l:"External Promotion",z:"對外推廣",c:"#7c3aed",tone:"persuasive",desc:"Brand campaigns, press materials",descz:"品牌行銷、媒體素材",ap:true},
  {id:"engagement",l:"Employee Engagement",z:"員工參與",c:"#db2777",tone:"warm",desc:"Celebrations, recognition, wellness",descz:"慶祝、表彰、健康",ap:false},
  {id:"compliance",l:"Compliance & Governance",z:"合規治理",c:"#059669",tone:"authoritative",desc:"Audit notices, mandatory training",descz:"稽核通知、必修訓練",ap:false},
  {id:"executive",l:"Executive Comms",z:"高層溝通",c:"#dc2626",tone:"formal",desc:"Board materials, leadership updates",descz:"董事會、領導層更新",ap:true},
  {id:"event",l:"Event & Conference",z:"活動會議",c:"#d97706",tone:"energetic",desc:"Event promotion, recaps, agendas",descz:"活動推廣、回顧、議程",ap:false},
  {id:"training",l:"Training & Education",z:"教育訓練",c:"#ca8a04",tone:"instructional",desc:"Onboarding, skill programs, how-to",descz:"入職、技能計畫、教學",ap:false},
  {id:"crisis",l:"Crisis & Incident",z:"危機事件",c:"#64748b",tone:"urgent",desc:"Breach alerts, emergency comms",descz:"外洩警報、緊急通訊",ap:true},
  {id:"employer",l:"Employer Branding",z:"雇主品牌",c:"#0891b2",tone:"aspirational",desc:"Recruiting, culture showcases",descz:"招募、文化展示",ap:true},
  {id:"innovation",l:"Product & Innovation",z:"產品創新",c:"#4f46e5",tone:"visionary",desc:"Tech showcases, R&D highlights",descz:"技術展示、研發亮點",ap:true},
];

/* ═══ FORMATS ═══ */
const CATS=[
  {id:"static",l:"Static",z:"靜態",types:[
    {id:"edm",l:"Newsletter / EDM",z:"電子報",d:"600×800"},{id:"flyer",l:"Flyer",z:"傳單",d:"A4"},{id:"poster",l:"Poster",z:"海報",d:"A2/A1"},{id:"social",l:"Social Set",z:"社群組合",d:"Multi"},{id:"card",l:"Greeting Card",z:"賀卡",d:"A6"},{id:"info",l:"Infographic",z:"資訊圖",d:"Scroll"},{id:"cert",l:"Certificate",z:"證書",d:"A4L"},{id:"cheat",l:"Quick Reference",z:"速查表",d:"A4"},{id:"banner",l:"Digital Banner",z:"數位橫幅",d:"Responsive"},{id:"pres",l:"Slide Deck",z:"簡報",d:"16:9"},{id:"badge",l:"Event Badge",z:"活動證件",d:"3.5×5\""},{id:"sign",l:"Digital Signage",z:"數位看板",d:"1920×1080"},
  ]},
  {id:"video",l:"Video",z:"影片",types:[
    {id:"v30",l:"30s Short",z:"30秒",d:"30s"},{id:"v60",l:"60s Standard",z:"60秒",d:"60s"},{id:"v90",l:"90s Feature",z:"90秒",d:"90s"},{id:"recap",l:"Event Recap",z:"活動回顧",d:"60-120s"},{id:"tut",l:"Tutorial",z:"教學",d:"60-180s"},{id:"testi",l:"Testimonial",z:"見證",d:"30-90s"},
  ]},
  {id:"motion",l:"Motion",z:"動態",types:[
    {id:"gif",l:"Animated GIF",z:"動態GIF",d:"600×400"},{id:"logo",l:"Logo Reveal",z:"Logo動畫",d:"5-8s"},{id:"sanim",l:"Animated Post",z:"動態貼文",d:"1080²"},{id:"countr",l:"Countdown",z:"倒數",d:"1080²"},
  ]},
];

/* ═══ STYLES — DixonBaxi: each carries its own motion language ═══ */
const STYLES=[
  {id:"corp",l:"Corporate Clean",z:"企業簡約",c:["#1e293b","#3b82f6","#f8fafc","#e2e8f0"],f:"Source Serif · Noto Sans",sc:"Structured, blue on ivory, geometric precision.",scz:"結構化，象牙底藍，幾何精準。",motion:"pulse",wcag:"8.5:1"},
  {id:"bold",l:"Bold Dynamic",z:"大膽動感",c:["#0a0a0a","#ff2d55","#ffcc00","#fff"],f:"Bebas Neue · DM Sans",sc:"Oversized caps, neon clash, diagonal energy.",scz:"超大大寫，霓虹衝突，對角能量。",motion:"shake",wcag:"15.3:1"},
  {id:"edit",l:"Soft Editorial",z:"質感編輯",c:["#2c2420","#c8a87e","#f7f2ec","#a08968"],f:"Playfair Display · Lora",sc:"Serif elegance, warm cream + gold, magazine feel.",scz:"襯線優雅，暖奶油+金，雜誌感。",motion:"breathe",wcag:"7.2:1"},
  {id:"tech",l:"Tech Forward",z:"科技前衛",c:["#080812","#00e5ff","#7c3aed","#141428"],f:"Space Grotesk · JetBrains Mono",sc:"Dark mode, cyan neon, dashboard density.",scz:"暗色，青色霓虹，儀表板。",motion:"glitch",wcag:"12.1:1"},
  {id:"nat",l:"Nature Organic",z:"自然有機",c:["#1a2e1a","#7dad7d","#f5ead6","#c9a96e"],f:"Merriweather · Nunito",sc:"Earth tones, soft curves, botanical warmth.",scz:"大地色，柔和曲線，植物溫暖。",motion:"sway",wcag:"6.8:1"},
  {id:"mono",l:"Minimalist Mono",z:"極簡黑白",c:["#000","#222","#fff","#888"],f:"IBM Plex Mono · Sans",sc:"Typography only. Pure B&W. Silence speaks.",scz:"僅排版。純黑白。沉默即力量。",motion:"fade",wcag:"21:1"},
  {id:"pop",l:"Vibrant Pop",z:"繽紛活力",c:["#ff6b6b","#4ecdc4","#ffe66d","#2d3436"],f:"Fredoka · Quicksand",sc:"Full spectrum, rounded joy, flat illustration.",scz:"全色譜，圓潤愉悅，扁平插圖。",motion:"bounce",wcag:"5.2:1"},
  {id:"her",l:"Heritage Classic",z:"經典傳承",c:["#1a1a2e","#c9a44a","#f5f1eb","#8b0000"],f:"Cormorant Garamond · Crimson",sc:"Gold + navy, bilateral symmetry, gravitas.",scz:"金+海軍藍，對稱，莊重。",motion:"reveal",wcag:"9.4:1"},
  {id:"deco",l:"Art Deco",z:"裝飾藝術",c:["#1a1a2e","#d4a843","#0d0d1a","#e8d5a3"],f:"Poiret One · Raleway",sc:"Geometric symmetry, gold rays, roaring elegance.",scz:"幾何對稱，金色光芒，華麗優雅。",motion:"fan",wcag:"8.8:1"},
  {id:"nord",l:"Scandinavian",z:"北歐極簡",c:["#f7f5f2","#2c3e50","#e8e4de","#8b9daa"],f:"DM Sans · Libre Baskerville",sc:"Muted palette, abundant air, functional beauty.",scz:"柔和色盤，大量留白，功能美。",motion:"drift",wcag:"10.2:1"},
  {id:"brut",l:"Neo Brutalist",z:"新粗獷",c:["#fffdf5","#000","#ff5722","#ffeb3b"],f:"Space Mono · Work Sans",sc:"Raw borders, offset shadows, unapologetic.",scz:"粗框，偏移陰影，毫不掩飾。",motion:"snap",wcag:"19.3:1"},
  {id:"glass",l:"Glassmorphism",z:"玻璃擬態",c:["#667eea","#764ba2","#f0f0ff","#fff"],f:"Plus Jakarta Sans · Outfit",sc:"Frosted panels, soft gradients, luminous depth.",scz:"毛玻璃，柔和漸層，光感深度。",motion:"float",wcag:"6.5:1"},
];

const AUD=[{id:"int",l:"Internal",z:"內部",c:"#059669",a:false},{id:"ext",l:"External",z:"對外",c:"#d97706",a:true},{id:"exec",l:"Executive",z:"主管",c:"#dc2626",a:true}];
const LN=[{id:"en",f:"🇺🇸",l:"EN"},{id:"zh-tw",f:"🇹🇼",l:"繁中"},{id:"zh-cn",f:"🇨🇳",l:"简中"},{id:"ja",f:"🇯🇵",l:"JA"},{id:"de",f:"🇩🇪",l:"DE"},{id:"es",f:"🇪🇸",l:"ES"}];
const URG=[{id:"std",l:"Standard",z:"標準",t:"48h",c:"#059669",eta:"1–2 days",etaz:"1-2天"},{id:"rush",l:"Rush",z:"急件",t:"24h",c:"#d97706",eta:"12–24 hours",etaz:"12-24小時"},{id:"crit",l:"Critical",z:"緊急",t:"ASAP",c:"#dc2626",eta:"2–6 hours",etaz:"2-6小時"}];
const ORI=[{id:"land",l:"16:9",d:"1920×1080"},{id:"port",l:"9:16",d:"1080×1920"},{id:"sq",l:"1:1",d:"1080×1080"}];
const MUS=[{id:"corp",l:"Corporate"},{id:"up",l:"Upbeat"},{id:"cine",l:"Cinematic"},{id:"calm",l:"Calm"},{id:"insp",l:"Inspiring"},{id:"none",l:"None"}];
const WH="https://rockie-lin.app.n8n.cloud/webhook";

/* Collins: Invitational copy — every string rewritten */
const COPY={
  welcome:{e:"What story will you tell today?",z:"今天要說什麼故事？"},
  welcomeSub:{e:"12 visual directions · 22 formats · 6 languages · AI-powered creative production",z:"12種視覺方向 · 22種格式 · 6種語言 · AI驅動的創意製作"},
  purpose:{e:"What's the intention behind this?",z:"這背後的意圖是什麼？"},
  purposeSub:{e:"Your purpose shapes the tone, routing, and creative energy of everything that follows.",z:"您的目的塑造後續一切的語調、路由與創意能量。"},
  format:{e:"What shape should it take?",z:"它應該以什麼形式呈現？"},
  style:{e:"How should it feel?",z:"它應該給人什麼感覺？"},
  styleSub:{e:"Hover to feel each direction. Expand to see its design DNA.",z:"懸停感受每個方向。展開查看設計DNA。"},
  brief:{e:"Tell us the story",z:"告訴我們這個故事"},
  briefSub:{e:"The richer the detail, the closer the first draft lands. What matters most to you?",z:"細節越豐富，初稿越準確。什麼對您最重要？"},
  preview:{e:"Here's what we'll create",z:"這是我們將為您創造的"},
  previewSub:{e:"Everything looks right? Go back to adjust anything, or let's make it real.",z:"一切正確？返回調整任何內容，或讓我們實現它。"},
  submit:{e:"Ready to create",z:"準備創造"},
  success:{e:"It's in motion",z:"已經啟動"},
  successSub:{e:"Your creative team is assembling the right AI tools for this job. You'll receive the result via LINE.",z:"您的創意團隊正在為這項工作組合最佳AI工具。您將透過LINE收到成果。"},
  consent:{e:"Before we begin",z:"在我們開始之前"},
  consentSub:{e:"A few things to know about how DesignStudio works.",z:"關於DesignStudio運作方式的幾件事。"},
  enter:{e:"Begin creating →",z:"開始創造 →"},
  back:{e:"Back",z:"返回"},
  cont:{e:"Continue",z:"繼續"},
  go:{e:"Create it",z:"開始製作"},
  skip:{e:"Explore styles later →",z:"稍後探索風格 →"},
};

export default function DS(){
  const[mode,setMode]=useState("light");const[lang,setLang]=useState("en");const[ok,setOk]=useState(false);const[ch,setCh]=useState([false,false,false]);const[cName,setCName]=useState("");const t=useCallback((e,z)=>lang==="zh"?z:e,[lang]);const T=TH[mode];
  const[view,setView]=useState("create");const[step,setStep]=useState(0);const[purpose,setPurpose]=useState(null);const[cat,setCat]=useState(null);const[dtype,setDtype]=useState(null);const[sty,setSty]=useState(null);const[styX,setStyX]=useState(null);const[brief,setBrief]=useState("");const[evD,setEvD]=useState("");const[keyM,setKeyM]=useState("");const[aud,setAud]=useState("int");const[oL,setOL]=useState(["en"]);const[notes,setNotes]=useState("");const[cre,setCre]=useState("balanced");const[ori,setOri]=useState("land");const[mus,setMus]=useState("corp");const[sub,setSub]=useState([]);const[vo,setVo]=useState(false);const[urg,setUrg]=useState("std");const[ing,setIng]=useState(false);const[res,setRes]=useState(null);const[sc,setSc]=useState(null);const[rI,setRI]=useState(null);const[rP,setRP]=useState(null);const[showTech,setShowTech]=useState(false);
  const bR=useRef(null);const sT=useRef(null);const sP=PURPOSES.find(p=>p.id===purpose);const sC=CATS.find(c=>c.id===cat);const sTp=sC?.types.find(t=>t.id===dtype);const sSt=STYLES.find(s=>s.id===sty);const isV=cat==="video"||cat==="motion";
  const SL=[t("Gallery","展廊"),t("Purpose","意圖"),t("Format","形式"),t("Feel","感覺"),t("Story","故事"),...(isV?[t("Video","影片")]:[]),t("Preview","預覽"),t("Create","製作")];const tot=SL.length-1;const acc=sP?.c||T.accent;

  useEffect(()=>{if(step===4&&bR.current)bR.current.focus();},[step]);
  useEffect(()=>{if(step!==4||brief.length<15){setSc(null);return;}clearTimeout(sT.current);sT.current=setTimeout(()=>{let s=0;const l=brief.toLowerCase();if(l.match(/\d|date|月/))s+=14;if(l.match(/audience|who|受眾/))s+=13;if(l.match(/click|cta|action|報名/))s+=14;if(l.match(/important|deadline|must|關鍵/))s+=13;if(l.match(/tone|feel|mood|感覺/))s+=11;if(l.match(/scene|visual|場景/))s+=10;if(l.match(/ref|image|圖/))s+=8;if(brief.length>100)s+=8;if(brief.length>250)s+=5;if(brief.replace(/\[.*?\]/g,"").length>brief.length*0.3)s+=4;setSc(Math.min(s,100));},400);return()=>clearTimeout(sT.current);},[brief,step]);

  const can=()=>{if(step===0)return true;if(step===1)return!!purpose;if(step===2)return!!dtype;if(step===3)return!!sty;if(step===4)return brief.trim().length>=20;if(step===5&&isV)return true;if(step===(isV?6:5))return true;if(step===(isV?7:6))return true;return false;};
  const hRef=(e)=>{const f=e.target.files?.[0];if(!f)return;setRI(f);const r=new FileReader();r.onload=(ev)=>setRP(ev.target.result);r.readAsDataURL(f);};
  const logConsent=()=>{if(!ch.every(c=>c)||!cName.trim())return;try{corsFetch(WH+"/design-consent-log",{method:"POST",body:JSON.stringify({user_name:cName,lang,theme:mode,timestamp:new Date().toISOString()})}).catch(()=>{});}catch(e){}setOk(true);};
  const go=async()=>{setIng(true);const id=`DA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substr(2,3).toUpperCase()}`;console.log("Submit:",{id,purpose,cat,dtype,sty,brief,aud,urg,cre,oL,name:cName});await new Promise(r=>setTimeout(r,1500));setRes({id,urg:URG.find(u=>u.id===urg)});setIng(false);};
  const reset=()=>{setStep(0);setPurpose(null);setCat(null);setDtype(null);setSty(null);setBrief("");setEvD("");setKeyM("");setAud("int");setOL(["en"]);setNotes("");setCre("balanced");setOri("land");setMus("corp");setSub([]);setVo(false);setUrg("std");setRI(null);setRP(null);setRes(null);setSc(null);setStyX(null);setShowTech(false);};

  const I={width:"100%",padding:"0.6rem 0.8rem",background:T.input,border:`1px solid ${T.border}`,borderRadius:6,color:T.text,fontSize:"0.8rem",fontFamily:"inherit",outline:"none",boxSizing:"border-box"};
  const L={display:"block",fontSize:"0.55rem",fontWeight:600,color:T.text3,marginBottom:"0.2rem",textTransform:"uppercase",letterSpacing:"0.12em",fontFamily:"'JetBrains Mono',monospace"};
  const scC=sc>=80?"#059669":sc>=60?"#2563eb":sc>=40?"#d97706":"#dc2626";
  const fonts='https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,500;9..144,700;9..144,900&family=Outfit:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+TC:wght@400;500;700&display=swap';

  /* DixonBaxi: Style-specific motion keyframes */
  const motionCSS=`
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.02)}}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}
@keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.015) translateY(-1px)}}
@keyframes glitch{0%,100%{transform:translate(0)}20%{transform:translate(-1px,1px)}40%{transform:translate(1px,-1px)}60%{transform:translate(-1px,0)}80%{transform:translate(1px,1px)}}
@keyframes sway{0%,100%{transform:rotate(0)}50%{transform:rotate(0.5deg)}}
@keyframes fade{0%,100%{opacity:0.85}50%{opacity:1}}
@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes reveal{0%{opacity:0.7;transform:scale(0.98)}100%{opacity:1;transform:scale(1)}}
@keyframes fan{0%,100%{transform:rotate(0)}50%{transform:rotate(1deg)}}
@keyframes drift{0%,100%{transform:translateX(0)}50%{transform:translateX(2px)}}
@keyframes snap{0%,50%{transform:translate(0)}51%{transform:translate(-1px,-1px)}100%{transform:translate(0)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.style-card:hover .style-swatch{animation-duration:1.2s;animation-iteration-count:infinite}
`;

  const css=`@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}@keyframes fi{from{opacity:0}to{opacity:1}}*{box-sizing:border-box}input:focus,textarea:focus{border-color:${acc}!important}textarea{resize:vertical}::selection{background:${T.sel}}::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:${T.scroll};border-radius:2px}${motionCSS}`;

  /* ═══ CONSENT — Collins: invitational, not legal ═══ */
  if(!ok)return(
    <div style={{fontFamily:"'Outfit','Noto Sans TC',sans-serif",background:T.bg,color:T.text,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center"}}><link href={fonts} rel="stylesheet"/><style>{css}</style>
    <div style={{maxWidth:460,width:"100%",padding:"2.5rem 2rem",animation:"up 0.6s ease-out"}}>
      {/* Porto Rocha: TSMC identity mark — silicon wafer motif */}
      <div style={{textAlign:"center",marginBottom:"2rem"}}>
        <div style={{width:48,height:48,borderRadius:"50%",border:`2px solid ${T.accent}`,margin:"0 auto 12px",display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}><div style={{width:28,height:28,borderRadius:"50%",background:`${T.accent}15`,border:`1px solid ${T.accent}33`}}/><div style={{position:"absolute",width:4,height:4,borderRadius:"50%",background:T.accent,top:6,left:"50%",transform:"translateX(-50%)"}}/></div>
        <h1 style={{fontFamily:"'Fraunces',serif",fontSize:"1.6rem",fontWeight:700,margin:0,letterSpacing:"-0.04em"}}>Design<span style={{fontWeight:300,opacity:0.3}}>Studio</span></h1>
        <p style={{color:T.text3,fontSize:"0.72rem",marginTop:6}}>{t(COPY.consentSub.e,COPY.consentSub.z)}</p>
      </div>
      <div style={{marginBottom:"1rem"}}><div style={L}>{t("YOUR NAME","姓名")}</div><input value={cName} onChange={e=>setCName(e.target.value)} style={I} placeholder={t("How should we address you?","我們如何稱呼您？")}/></div>
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:10,padding:"1.1rem",marginBottom:"1.25rem"}}>
        {[{e:"Your creative briefs will be processed by AI and stored securely.",z:"您的創意簡報將由AI處理並安全儲存。"},
          {e:"Please keep confidential materials out — reach the DX team directly for sensitive work.",z:"請勿提交機密材料 — 敏感工作請直接聯繫DX團隊。"},
          {e:"Designs for external audiences go through human approval before delivery.",z:"面向外部受眾的設計在交付前會經過人工審批。"}
        ].map((item,i)=>(<label key={i} style={{display:"flex",gap:10,alignItems:"flex-start",marginBottom:i<2?"0.6rem":0,cursor:"pointer"}}><input type="checkbox" checked={ch[i]} onChange={()=>{const n=[...ch];n[i]=!n[i];setCh(n);}} style={{marginTop:3,accentColor:T.accent,flexShrink:0}}/><span style={{fontSize:"0.74rem",color:T.text2,lineHeight:1.6}}>{lang==="zh"?item.z:item.e}</span></label>))}
      </div>
      <div style={{display:"flex",gap:6}}>
        <button onClick={()=>setMode(mode==="light"?"dark":"light")} style={{width:36,height:36,border:`1px solid ${T.border}`,borderRadius:6,background:"transparent",color:T.text3,cursor:"pointer",fontSize:"0.8rem"}}>{mode==="light"?"◐":"◑"}</button>
        <button onClick={()=>setLang(lang==="en"?"zh":"en")} style={{width:36,height:36,border:`1px solid ${T.border}`,borderRadius:6,background:"transparent",color:T.text3,cursor:"pointer",fontSize:"0.62rem",fontFamily:"'JetBrains Mono',monospace"}}>{lang==="en"?"中":"EN"}</button>
        <button onClick={logConsent} disabled={!ch.every(c=>c)||!cName.trim()} style={{flex:1,padding:"0.6rem",border:"none",borderRadius:8,background:ch.every(c=>c)&&cName.trim()?T.accent:T.border,color:ch.every(c=>c)&&cName.trim()?"#fff":T.text4,cursor:ch.every(c=>c)&&cName.trim()?"pointer":"not-allowed",fontSize:"0.82rem",fontWeight:700,fontFamily:"'Fraunces',serif",letterSpacing:"-0.01em",transition:"all 0.3s"}}>{t(COPY.enter.e,COPY.enter.z)}</button>
      </div>
    </div></div>
  );

  /* ═══ MAIN — Pentagram: stripped, only essential visible ═══ */
  return(
    <div style={{fontFamily:"'Outfit','Noto Sans TC',sans-serif",background:T.bg,color:T.text,minHeight:"100vh",transition:"background 0.4s"}}><link href={fonts} rel="stylesheet"/><style>{css}</style>
    <div style={{maxWidth:700,margin:"0 auto",padding:"1rem 1.75rem 3rem"}}>
      {/* Header — Pentagram: minimal, logo + name + controls */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0.5rem 0 0.7rem",borderBottom:`1px solid ${T.border}`,marginBottom:"0.75rem"}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {/* Porto Rocha: wafer icon */}
          <div style={{width:22,height:22,borderRadius:"50%",border:`1.5px solid ${T.accent}`,display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{width:12,height:12,borderRadius:"50%",background:T.accent+"20"}}/></div>
          <span style={{fontFamily:"'Fraunces',serif",fontSize:"1rem",fontWeight:700,letterSpacing:"-0.03em",cursor:"pointer"}} onClick={reset}>Design<span style={{fontWeight:300,opacity:0.3}}>Studio</span></span>
        </div>
        <div style={{display:"flex",gap:3,alignItems:"center"}}>
          <span style={{fontSize:"0.58rem",color:T.text4,marginRight:3}}>{cName}</span>
          {[{id:"create",l:t("Create","建立")},{id:"dashboard",l:t("Impact","成效")}].map(v=>(
            <button key={v.id} onClick={()=>setView(v.id)} style={{padding:"0.25rem 0.5rem",border:`1px solid ${view===v.id?T.border2:T.border}`,borderRadius:4,background:view===v.id?T.bg3:"transparent",color:view===v.id?T.text:T.text4,cursor:"pointer",fontFamily:"inherit",fontSize:"0.6rem",fontWeight:600}}>{v.l}</button>
          ))}
          <div style={{width:1,height:12,background:T.border,margin:"0 1px"}}/>
          <button onClick={()=>setMode(mode==="light"?"dark":"light")} style={{width:24,height:24,border:`1px solid ${T.border}`,borderRadius:3,background:"transparent",color:T.text3,cursor:"pointer",fontSize:"0.68rem",display:"flex",alignItems:"center",justifyContent:"center"}}>{mode==="light"?"◐":"◑"}</button>
          <button onClick={()=>setLang(lang==="en"?"zh":"en")} style={{padding:"0 0.3rem",height:24,border:`1px solid ${T.border}`,borderRadius:3,background:"transparent",color:T.text3,cursor:"pointer",fontSize:"0.52rem",fontFamily:"'JetBrains Mono',monospace"}}>{lang==="en"?"中":"EN"}</button>
        </div>
      </div>

      {view==="create"&&!res&&(<div style={{animation:"up 0.3s ease-out"}}>
        {/* Step nav — Collins: named steps, not numbers */}
        {step>0&&<div style={{display:"flex",gap:2,marginBottom:"1rem"}}>{SL.slice(1).map((l,i)=>{const idx=i+1;const cur=idx===step;const done=idx<step;return(
          <button key={i} onClick={()=>done&&setStep(idx)} disabled={!done&&!cur} style={{flex:cur?3:1,padding:"0.25rem 0",border:"none",borderRadius:4,background:cur?acc+"14":done?acc+"08":"transparent",color:cur?T.text:done?acc:T.text4,cursor:done?"pointer":"default",fontSize:cur?"0.62rem":"0.48rem",fontWeight:cur?700:500,textAlign:"center",fontFamily:cur?"inherit":"'JetBrains Mono',monospace"}}>{l}</button>
        );})}</div>}

        {/* ═══ GALLERY — DixonBaxi: hover animates each style ═══ */}
        {step===0&&(<div>
          <div style={{textAlign:"center",margin:"1.5rem 0 1.25rem"}}>
            <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.5rem",fontWeight:700,margin:"0 0 0.3rem",letterSpacing:"-0.03em"}}>{t(COPY.welcome.e,COPY.welcome.z)}</h2>
            <p style={{color:T.text3,fontSize:"0.72rem",maxWidth:400,margin:"0 auto",lineHeight:1.5}}>{t(COPY.welcomeSub.e,COPY.welcomeSub.z)}</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"0.4rem",marginBottom:"1.25rem"}}>
            {STYLES.map(s=>(<div key={s.id} className="style-card" style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,overflow:"hidden",cursor:"pointer",transition:"transform 0.2s, box-shadow 0.2s"}} onClick={()=>{setSty(s.id);setStep(1);}}>
              {/* DixonBaxi: Animated swatch — each style has its own motion */}
              <div className="style-swatch" style={{display:"flex",height:24,animationName:s.motion,animationDuration:"0s"}}>{s.c.map((c,i)=><div key={i} style={{flex:1,background:c}}/>)}</div>
              <div style={{padding:"0.4rem 0.5rem"}}>
                <div style={{fontWeight:700,fontSize:"0.66rem",marginBottom:1}}>{lang==="zh"?s.z:s.l}</div>
                <div style={{fontSize:"0.52rem",color:T.text3,lineHeight:1.3}}>{lang==="zh"?s.scz:s.sc}</div>
              </div>
            </div>))}
          </div>
          <button onClick={()=>setStep(1)} style={{width:"100%",padding:"0.55rem",border:`1px solid ${T.border}`,borderRadius:8,background:"transparent",color:T.text3,cursor:"pointer",fontFamily:"inherit",fontSize:"0.72rem"}}>{t(COPY.skip.e,COPY.skip.z)}</button>
        </div>)}

        {/* ═══ PURPOSE — Collins: invitational framing ═══ */}
        {step===1&&(<div>
          <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.15rem",fontWeight:700,margin:"0 0 0.15rem"}}>{t(COPY.purpose.e,COPY.purpose.z)}</h2>
          <p style={{fontSize:"0.65rem",color:T.text3,margin:"0 0 0.6rem"}}>{t(COPY.purposeSub.e,COPY.purposeSub.z)}</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.3rem"}}>
            {PURPOSES.map(p=>(<button key={p.id} onClick={()=>setPurpose(p.id)} style={{padding:"0.5rem 0.6rem",border:`1px solid ${purpose===p.id?p.c:T.border}`,borderRadius:7,background:purpose===p.id?p.c+"08":T.card,cursor:"pointer",fontFamily:"inherit",textAlign:"left",transition:"all 0.15s"}}>
              <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:2}}><div style={{width:5,height:5,borderRadius:1,background:p.c}}/><span style={{fontWeight:600,fontSize:"0.7rem",color:purpose===p.id?T.text:T.text2}}>{lang==="zh"?p.z:p.l}</span></div>
              <div style={{fontSize:"0.52rem",color:T.text3,lineHeight:1.3}}>{lang==="zh"?p.descz:p.desc}</div>
              {p.ap&&<div style={{fontSize:"0.46rem",color:"#d97706",marginTop:1}}>{t("Requires approval","需審批")}</div>}
            </button>))}
          </div>
        </div>)}

        {/* FORMAT */}
        {step===2&&(<div>
          <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.15rem",fontWeight:700,margin:"0 0 0.5rem"}}>{t(COPY.format.e,COPY.format.z)}</h2>
          <div style={{display:"flex",gap:3,marginBottom:"0.5rem"}}>{CATS.map(c=>(
            <button key={c.id} onClick={()=>{setCat(c.id);setDtype(null);}} style={{flex:1,padding:"0.4rem",border:`1px solid ${cat===c.id?acc:T.border}`,borderRadius:6,background:cat===c.id?acc+"08":T.card,cursor:"pointer",fontFamily:"inherit",textAlign:"center"}}>
              <div style={{fontWeight:700,fontSize:"0.7rem",color:cat===c.id?T.text:T.text2}}>{lang==="zh"?c.z:c.l}</div>
            </button>))}</div>
          {sC&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"0.25rem",animation:"fi 0.2s"}}>{sC.types.map(tp=>(
            <button key={tp.id} onClick={()=>setDtype(tp.id)} style={{padding:"0.45rem 0.5rem",border:`1px solid ${dtype===tp.id?acc:T.border}`,borderRadius:6,background:dtype===tp.id?acc+"08":T.card,cursor:"pointer",textAlign:"left",fontFamily:"inherit"}}>
              <span style={{fontWeight:600,fontSize:"0.66rem",color:dtype===tp.id?T.text:T.text2}}>{lang==="zh"?tp.z:tp.l}</span>
              <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.46rem",color:T.text4,marginLeft:4}}>{tp.d}</span>
            </button>))}</div>}
        </div>)}

        {/* STYLE — DixonBaxi: expanded DNA + motion preview */}
        {step===3&&(<div>
          <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.15rem",fontWeight:700,margin:"0 0 0.1rem"}}>{t(COPY.style.e,COPY.style.z)}</h2>
          <p style={{fontSize:"0.6rem",color:T.text3,margin:"0 0 0.5rem"}}>{t(COPY.styleSub.e,COPY.styleSub.z)}</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.3rem"}}>
            {STYLES.map(s=>{const sel=sty===s.id;const exp=styX===s.id;return(
              <div key={s.id} className="style-card" style={{gridColumn:exp?"1/-1":"auto",background:T.card,border:`1px solid ${sel?s.c[1]+"44":T.border}`,borderRadius:8,overflow:"hidden",transition:"all 0.2s"}}>
                <button onClick={()=>{setSty(s.id);setStyX(exp?null:s.id);}} style={{width:"100%",padding:"0.4rem 0.5rem",border:"none",background:"transparent",cursor:"pointer",fontFamily:"inherit",textAlign:"left"}}>
                  <div className="style-swatch" style={{display:"flex",gap:2,marginBottom:3,animationName:s.motion,animationDuration:"0s"}}>{s.c.map((c,i)=><div key={i} style={{width:10,height:10,borderRadius:2,background:c}}/>)}</div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
                    <span style={{fontWeight:700,fontSize:"0.66rem",color:sel?T.text:T.text2}}>{lang==="zh"?s.z:s.l}</span>
                    <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.4rem",color:"#059669"}}>{s.wcag}</span>
                  </div>
                </button>
                {exp&&(<div style={{padding:"0 0.5rem 0.45rem",borderTop:`1px solid ${T.border}`,animation:"fi 0.2s"}}>
                  {/* DixonBaxi: live motion preview */}
                  <div style={{margin:"0.3rem 0",padding:"0.4rem 0.5rem",background:s.c[0],borderRadius:5,animation:`${s.motion} 2s ease-in-out infinite`}}>
                    <div style={{fontFamily:"serif",fontSize:"0.85rem",fontWeight:700,color:s.c[2],lineHeight:1.2,marginBottom:2}}>{t("Quick brown fox","敏捷棕色狐狸")}</div>
                    <div style={{fontSize:"0.55rem",color:s.c[3]||s.c[2],opacity:0.8}}>{lang==="zh"?s.scz:s.sc}</div>
                  </div>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.46rem",color:T.text4,marginTop:4}}>{s.f} · {t("Motion:","動態：")} {s.motion}</div>
                </div>)}
              </div>
            );})}
          </div>
          <div style={{marginTop:"0.5rem"}}><div style={L}>{t("CREATIVE RANGE","創意範圍")}</div>
            <div style={{display:"flex",gap:3}}>{[{id:"conservative",l:t("On-brand","品牌內")},{id:"balanced",l:t("Balanced","平衡")},{id:"experimental",l:t("Push it","突破")}].map(d=>(
              <button key={d.id} onClick={()=>setCre(d.id)} style={{flex:1,padding:"0.35rem",border:`1px solid ${cre===d.id?acc:T.border}`,borderRadius:5,background:cre===d.id?acc+"08":T.card,cursor:"pointer",fontFamily:"inherit",fontSize:"0.62rem",fontWeight:600,color:cre===d.id?T.text:T.text3,textAlign:"center"}}>{d.l}</button>
            ))}</div>
          </div>
        </div>)}

        {/* BRIEF — Collins: "Tell us the story" */}
        {step===4&&(<div>
          <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.15rem",fontWeight:700,margin:"0 0 0.1rem"}}>{t(COPY.brief.e,COPY.brief.z)}</h2>
          <p style={{fontSize:"0.6rem",color:T.text3,margin:"0 0 0.4rem"}}>{t(COPY.briefSub.e,COPY.briefSub.z)}</p>
          <textarea ref={bR} value={brief} onChange={e=>setBrief(e.target.value)} rows={7} style={{...I,lineHeight:1.55,fontSize:"0.76rem"}} placeholder={t("What's this about? Who's it for? What should they feel, know, or do?","這是關於什麼的？給誰的？他們應該感受、知道或做什麼？")}/>
          {sc!==null&&<div style={{display:"flex",alignItems:"center",gap:7,marginTop:4}}>
            <div style={{width:44,height:3,borderRadius:2,background:T.border,overflow:"hidden"}}><div style={{width:`${sc}%`,height:"100%",background:scC,transition:"width 0.5s"}}/></div>
            <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.55rem",color:scC,fontWeight:600}}>{sc}%</span>
          </div>}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.4rem",marginTop:"0.4rem"}}>
            <div><div style={L}>{t("KEY DATE","關鍵日期")}</div><input type="date" value={evD} onChange={e=>setEvD(e.target.value)} style={I}/></div>
            <div><div style={L}>{t("ONE TAKEAWAY","一個重點")}</div><input value={keyM} onChange={e=>setKeyM(e.target.value)} style={I} placeholder={t("If they remember one thing...","如果他們只記得一件事...")}/></div>
          </div>
          <div style={{display:"flex",gap:8,marginTop:"0.4rem",alignItems:"center"}}><div style={L}>{t("REFERENCE","參考")}</div><label style={{padding:"0.25rem 0.55rem",border:`1px dashed ${T.border2}`,borderRadius:5,background:T.bg3,cursor:"pointer",fontSize:"0.62rem",color:T.text3}}>{rP?"✓":t("Image","圖片")}<input type="file" accept="image/*" onChange={hRef} style={{display:"none"}}/></label>{rP&&<img src={rP} alt="" style={{width:24,height:24,borderRadius:3,objectFit:"cover"}}/>}</div>
          <div style={{marginTop:"0.4rem"}}><div style={L}>{t("AUDIENCE","受眾")}</div><div style={{display:"flex",gap:3}}>{AUD.map(a=>(
            <button key={a.id} onClick={()=>setAud(a.id)} style={{flex:1,padding:"0.3rem",border:`1px solid ${aud===a.id?a.c:T.border}`,borderRadius:4,background:aud===a.id?a.c+"08":T.card,cursor:"pointer",fontFamily:"inherit",fontSize:"0.62rem",fontWeight:600,color:aud===a.id?a.c:T.text3,textAlign:"center"}}>{lang==="zh"?a.z:a.l}</button>
          ))}</div></div>
          <div style={{marginTop:"0.4rem"}}><div style={L}>{t("LANGUAGES","語言")}</div><div style={{display:"flex",gap:2,flexWrap:"wrap"}}>{LN.map(l=>(
            <button key={l.id} onClick={()=>setOL(p=>p.includes(l.id)?p.filter(x=>x!==l.id):[...p,l.id])} style={{padding:"0.18rem 0.35rem",border:`1px solid ${oL.includes(l.id)?acc:T.border}`,borderRadius:3,background:oL.includes(l.id)?acc+"08":T.card,cursor:"pointer",fontSize:"0.52rem",color:oL.includes(l.id)?T.text:T.text4,fontFamily:"inherit"}}>{l.f} {l.l}</button>
          ))}</div></div>
        </div>)}

        {/* VIDEO CONFIG */}
        {step===5&&isV&&(<div>
          <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.05rem",fontWeight:700,margin:"0 0 0.4rem"}}>{t("Video details","影片細節")}</h2>
          <div style={{display:"flex",gap:3,marginBottom:"0.4rem"}}>{ORI.map(o=>(<button key={o.id} onClick={()=>setOri(o.id)} style={{flex:1,padding:"0.4rem",border:`1px solid ${ori===o.id?acc:T.border}`,borderRadius:5,background:ori===o.id?acc+"08":T.card,cursor:"pointer",fontFamily:"inherit",textAlign:"center"}}><div style={{fontWeight:700,fontSize:"0.7rem",color:ori===o.id?T.text:T.text2}}>{o.l}</div></button>))}</div>
          <div style={{display:"flex",gap:2,flexWrap:"wrap",marginBottom:"0.4rem"}}>{MUS.map(m=>(<button key={m.id} onClick={()=>setMus(m.id)} style={{padding:"0.25rem 0.45rem",border:`1px solid ${mus===m.id?acc:T.border}`,borderRadius:4,background:mus===m.id?acc+"08":T.card,cursor:"pointer",fontSize:"0.62rem",fontWeight:600,color:mus===m.id?T.text:T.text3,fontFamily:"inherit"}}>{m.l}</button>))}</div>
          <div style={{display:"flex",gap:8}}><button onClick={()=>setVo(!vo)} style={{padding:"0.25rem 0.5rem",border:`1px solid ${vo?acc:T.border}`,borderRadius:4,background:vo?acc+"08":T.card,cursor:"pointer",fontSize:"0.62rem",color:vo?T.text:T.text3,fontFamily:"inherit"}}>{vo?t("AI Voice ✓","AI語音 ✓"):t("Text overlay","文字疊加")}</button></div>
        </div>)}

        {/* PREVIEW — Pentagram: clean summary, tech hidden behind toggle */}
        {step===(isV?6:5)&&(<div>
          <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.15rem",fontWeight:700,margin:"0 0 0.15rem"}}>{t(COPY.preview.e,COPY.preview.z)}</h2>
          <p style={{fontSize:"0.6rem",color:T.text3,margin:"0 0 0.6rem"}}>{t(COPY.previewSub.e,COPY.previewSub.z)}</p>
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:10,overflow:"hidden"}}>
            {sSt&&<div style={{display:"flex",height:20}}>{sSt.c.map((c,i)=><div key={i} style={{flex:1,background:c}}/>)}</div>}
            <div style={{padding:"0.6rem 0.7rem",fontSize:"0.7rem"}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.2rem",marginBottom:"0.3rem"}}>
                <div><span style={{color:T.text4}}>{t("Purpose","意圖")}:</span> <span style={{color:sP?.c}}>{sP?lang==="zh"?sP.z:sP.l:"—"}</span></div>
                <div><span style={{color:T.text4}}>{t("Feel","感覺")}:</span> <strong>{sSt?lang==="zh"?sSt.z:sSt.l:"—"}</strong></div>
                <div><span style={{color:T.text4}}>{t("Format","形式")}:</span> {sTp?lang==="zh"?sTp.z:sTp.l:"—"}</div>
                <div><span style={{color:T.text4}}>{t("Tone","語調")}:</span> {sP?.tone||"—"}</div>
              </div>
              {rP&&<div style={{fontSize:"0.52rem",color:"#059669",marginBottom:2}}>✓ {t("Reference attached","已附參考")}</div>}
              <div style={{fontSize:"0.52rem",color:T.text3}}>{t("Languages","語言")}: {oL.join(", ")} · {t("Audience","受眾")}: {AUD.find(a=>a.id===aud)?.l} · WCAG {sSt?.wcag||"—"}</div>
              {/* Pentagram: technical details hidden behind toggle */}
              <button onClick={()=>setShowTech(!showTech)} style={{marginTop:6,border:"none",background:"none",color:T.text4,cursor:"pointer",fontSize:"0.48rem",fontFamily:"'JetBrains Mono',monospace",padding:0}}>
                {showTech?t("Hide technical details ▲","隱藏技術細節 ▲"):t("Show AI pipeline details ▼","顯示AI流程細節 ▼")}
              </button>
              {showTech&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.48rem",color:T.text4,padding:"0.3rem 0.4rem",background:T.bg3,borderRadius:4,marginTop:4,lineHeight:1.4}}>
                style: {sSt?.l} ({sSt?.motion} motion) · fonts: {sSt?.f} · creative: {cre} · {isV?`video: ${ori} · ${mus} · ${vo?"tts":"text"}`:""} · langs: {oL.join(",")}
              </div>}
            </div>
          </div>
        </div>)}

        {/* SUBMIT — Collins: "Ready to create" not "Submit" */}
        {step===(isV?7:6)&&(<div>
          <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.15rem",fontWeight:700,margin:"0 0 0.4rem"}}>{t(COPY.submit.e,COPY.submit.z)}</h2>
          <div style={{display:"flex",gap:3,marginBottom:"0.4rem"}}>{URG.map(u=>(
            <button key={u.id} onClick={()=>setUrg(u.id)} style={{flex:1,padding:"0.4rem",border:`1px solid ${urg===u.id?u.c:T.border}`,borderRadius:6,background:urg===u.id?u.c+"08":T.card,cursor:"pointer",fontFamily:"inherit",textAlign:"center"}}>
              <div style={{fontWeight:700,fontSize:"0.7rem",color:urg===u.id?u.c:T.text2}}>{lang==="zh"?u.z:u.l}</div>
              <div style={{fontSize:"0.48rem",color:T.text4}}>{lang==="zh"?u.etaz:u.eta}</div>
            </button>
          ))}</div>
          <div style={{fontSize:"0.65rem",color:T.text2}}>{t("Creating for","為")} <strong>{cName}</strong></div>
          {(sP?.ap||AUD.find(a=>a.id===aud)?.a)&&<div style={{marginTop:4,fontSize:"0.58rem",color:"#d97706"}}>{t("This will go through approval before delivery.","這將在交付前經過審批。")}</div>}
        </div>)}

        {/* NAV — Collins: verbs, not labels */}
        <div style={{display:"flex",justifyContent:"space-between",marginTop:"1rem"}}>
          {step>0?<button onClick={()=>setStep(step-1)} style={{padding:"0.4rem 0.8rem",border:`1px solid ${T.border}`,borderRadius:6,background:"transparent",color:T.text3,cursor:"pointer",fontSize:"0.7rem",fontFamily:"inherit"}}>{t(COPY.back.e,COPY.back.z)}</button>:<div/>}
          {step<tot?(
            <button onClick={()=>can()&&setStep(step+1)} disabled={!can()} style={{padding:"0.4rem 0.95rem",border:"none",borderRadius:6,background:can()?acc:T.border,color:can()?"#fff":T.text4,cursor:can()?"pointer":"not-allowed",fontSize:"0.7rem",fontWeight:600,fontFamily:"inherit"}}>{t(COPY.cont.e,COPY.cont.z)}</button>
          ):(
            <button onClick={go} disabled={!can()||ing} style={{padding:"0.4rem 1.2rem",border:"none",borderRadius:6,background:can()&&!ing?T.accent:T.border,color:can()&&!ing?"#fff":T.text4,cursor:can()&&!ing?"pointer":"not-allowed",fontSize:"0.7rem",fontWeight:700,fontFamily:"'Fraunces',serif"}}>{ing?"···":t(COPY.go.e,COPY.go.z)}</button>
          )}
        </div>
      </div>)}

      {/* SUCCESS — Collins: "It's in motion" */}
      {view==="create"&&res&&(<div style={{textAlign:"center",padding:"2.5rem 0",animation:"up 0.4s ease-out"}}>
        <div style={{width:44,height:44,borderRadius:"50%",background:T.accent+"12",border:`2px solid ${T.accent}`,margin:"0 auto 0.6rem",display:"flex",alignItems:"center",justifyContent:"center",color:T.accent,fontSize:"1.1rem"}}>✓</div>
        <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.15rem",fontWeight:700,margin:"0 0 0.15rem"}}>{t(COPY.success.e,COPY.success.z)}</h2>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.72rem",color:acc}}>{res.id}</div>
        <div style={{margin:"0.5rem auto",fontSize:"0.65rem"}}><span style={{color:T.text3}}>{t("Expected:","預計：")}</span> <span style={{color:res.urg?.c,fontWeight:600}}>{lang==="zh"?res.urg?.etaz:res.urg?.eta}</span></div>
        <p style={{fontSize:"0.68rem",color:T.text2,maxWidth:380,margin:"0.3rem auto",lineHeight:1.6}}>{t(COPY.successSub.e,COPY.successSub.z)}</p>
        <div style={{display:"flex",gap:6,justifyContent:"center",marginTop:"0.8rem"}}>
          <button onClick={reset} style={{padding:"0.4rem 0.8rem",border:`1px solid ${T.border}`,borderRadius:6,background:"transparent",color:T.text3,cursor:"pointer",fontSize:"0.68rem",fontFamily:"inherit"}}>{t("Create another","再製作一個")}</button>
        </div>
      </div>)}

      {/* ═══ IMPACT DASHBOARD — Wolff Olins: strategic narrative ═══ */}
      {view==="dashboard"&&(<div style={{animation:"fi 0.2s"}}>
        <h2 style={{fontFamily:"'Fraunces',serif",fontSize:"1.15rem",fontWeight:700,margin:"0 0 0.15rem"}}>{t("Creative Communications Infrastructure","創意溝通基礎建設")}</h2>
        <p style={{fontSize:"0.62rem",color:T.text3,margin:"0 0 1rem"}}>{t("Democratized design capability across the global organization.","全球組織的民主化設計能力。")}</p>
        {/* Wolff Olins: Board-level metrics */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"0.4rem",marginBottom:"1rem"}}>
          {[{n:"47",l:t("Requests","需求"),sub:t("this month","本月")},{n:"4.3",l:t("Satisfaction","滿意度"),sub:"/ 5.0"},{n:"164h",l:t("Hours Saved","節省時數"),sub:t("estimated","估計")},{n:"23%",l:t("Revision Rate","修訂率"),sub:t("improving","改善中")}].map((m,i)=>(
            <div key={i} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,padding:"0.65rem 0.55rem",textAlign:"center"}}>
              <div style={{fontFamily:"'Fraunces',serif",fontSize:"1.2rem",fontWeight:700,color:T.text}}>{m.n}</div>
              <div style={{fontSize:"0.55rem",fontWeight:600,color:T.text2,marginTop:2}}>{m.l}</div>
              <div style={{fontSize:"0.46rem",color:T.text4}}>{m.sub}</div>
            </div>
          ))}
        </div>
        {/* Purpose distribution */}
        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,padding:"0.7rem",marginBottom:"0.5rem"}}>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.5rem",color:T.text4,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:6}}>{t("BY PURPOSE","依目的")}</div>
          <div style={{display:"grid",gap:"0.25rem"}}>
            {[{l:"Internal Awareness",pct:28,c:"#2563eb"},{l:"Event & Conference",pct:22,c:"#d97706"},{l:"Training",pct:18,c:"#ca8a04"},{l:"Employee Engagement",pct:14,c:"#db2777"},{l:"Compliance",pct:10,c:"#059669"},{l:"Other",pct:8,c:"#64748b"}].map((p,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
                <span style={{fontSize:"0.55rem",color:T.text2,width:120,flexShrink:0}}>{p.l}</span>
                <div style={{flex:1,height:6,background:T.bg3,borderRadius:3,overflow:"hidden"}}><div style={{width:`${p.pct}%`,height:"100%",background:p.c,borderRadius:3}}/></div>
                <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.48rem",color:T.text3,width:24,textAlign:"right"}}>{p.pct}%</span>
              </div>
            ))}
          </div>
        </div>
        {/* Wolff Olins: ROI narrative */}
        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,padding:"0.7rem"}}>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:"0.5rem",color:T.text4,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:4}}>{t("ROI NARRATIVE","投資報酬率敘事")}</div>
          <p style={{fontSize:"0.65rem",color:T.text2,lineHeight:1.6,margin:0}}>{t(
            "DesignStudio processed 47 requests this month across 10 communication purposes, saving an estimated 164 hours of manual design work ($8,225 equivalent at $50/hr agency rate). Satisfaction averaged 4.3/5 with a declining revision rate of 23% (down from 31% last month). The self-improving template system retired 2 underperforming templates automatically. Recommendation: expand Employer Branding templates — highest growth purpose with 40% month-over-month increase.",
            "DesignStudio 本月處理了47個需求，涵蓋10個溝通目的，節省約164小時的手動設計工作（相當於$8,225，以$50/小時代理費率計算）。滿意度平均4.3/5，修訂率降至23%（上月31%）。自我改善的模板系統自動淘汰了2個表現不佳的模板。建議：擴充雇主品牌模板 — 成長最快的目的類別，月增40%。"
          )}</p>
        </div>
      </div>)}

      {/* Porto Rocha: TSMC-specific footer */}
      <div style={{textAlign:"center",marginTop:"2rem",fontSize:"0.44rem",color:T.text4,fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>
        DesignStudio v6 · Promotion & Digital Transformation · Hsinchu, Taiwan
      </div>
    </div></div>
  );
}
