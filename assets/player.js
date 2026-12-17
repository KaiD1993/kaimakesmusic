"use strict";

const translate = key => window.kmmT?.(key) || key;
const pages = ["home", "archive", "restored", "contact", "videos", "guestbook"];
const paneForPage=page=>page;
const route = () => {
  const page = pages.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  document.querySelectorAll("[data-page]").forEach(el => { el.hidden = el.dataset.page !== paneForPage(page); });
  document.querySelectorAll("[data-nav]").forEach(el => {
    const current = el.dataset.nav === page;
    el.classList.toggle("selected", current);
    if (current) el.setAttribute("aria-current", "page"); else el.removeAttribute("aria-current");
  });
  document.title = "Kai Makes Music — " + (page === "videos" ? "The Lost Videos" : page === "restored" ? "MJ RESTORED" : translate(page));
  syncRestoredMedia(page==="restored");
  const dialog=document.getElementById("video-dialog");
  if(page!=="videos" && dialog?.open)dialog.close();
};

function syncRestoredMedia(active){
 document.querySelectorAll("[data-restored-src]").forEach(frame=>{
  if(active&&!frame.closest("[data-restored-panel]")?.hidden){
   if(!frame.hasAttribute("src"))frame.src=frame.dataset.restoredSrc;
  }else if(frame.hasAttribute("src"))frame.removeAttribute("src");
 });
 for(const frame of document.querySelectorAll(".restored-fan-player")){
  if(!active || frame.closest("[data-restored-panel]")?.hidden){
   const button=frame.parentElement.querySelector(".restored-fan-play");
   frame.remove();if(button)button.hidden=false;
  }
 }
}
document.querySelectorAll("[data-restored-tab]").forEach(button=>button.addEventListener("click",()=>{
 const tab=button.dataset.restoredTab;
 document.querySelectorAll("[data-restored-tab]").forEach(el=>{
  const selected=el===button;el.classList.toggle("selected",selected);el.setAttribute("aria-pressed",String(selected));
 });
 document.querySelectorAll("[data-restored-panel]").forEach(el=>{el.hidden=el.dataset.restoredPanel!==tab;});
 syncRestoredMedia(location.hash==="#restored");
}));
document.querySelectorAll(".restored-fan-play").forEach(button=>button.addEventListener("click",()=>{
 const parent=button.parentElement;
 for(const previous of document.querySelectorAll(".restored-fan-player")){
  const priorButton=previous.parentElement.querySelector(".restored-fan-play");
  previous.remove();if(priorButton)priorButton.hidden=false;
 }
 const frame=document.createElement("iframe");
 frame.className="restored-fan-player";
 frame.title=button.dataset.title;
 const start=Number(button.dataset.start)||0;
 frame.src="https://www.youtube-nocookie.com/embed/"+button.dataset.fanVideo+"?autoplay=1"+(start?"&start="+start:"");
 frame.allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";
 frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";
 button.hidden=true;parent.append(frame);
}));
window.addEventListener("hashchange", route);
route();

// Preload Kai's menu sounds; no synthesized fallback is played.
let activeMenuAudio;
const menuSoundFiles={"home":"sounds/home.mp3?v=b7f78d89b9cd","archive":"sounds/archive.mp3?v=8a9f16f504bc","contact":"sounds/contact.mp3?v=9e7c213141a3","guestbook":"sounds/guestbook.mp3?v=216667a8c8eb","restored":"sounds/restored.mp3?v=90a069a8d50c","logo":"sounds/logo.mp3?v=9df9e1b2a958"};
const menuSounds=Object.fromEntries(Object.entries(menuSoundFiles).map(([key,url])=>{
 const sound=new Audio(url);sound.preload="auto";return [key,sound];
}));
function playMenuSound(link){
 if(activeMenuAudio){activeMenuAudio.pause();activeMenuAudio=null;}
 const key=link.dataset.nav||(link.classList.contains("menu-channel")?"channel":"support");
 const sound=menuSounds[key];
 if(!sound)return;
 activeMenuAudio=sound;
 try{sound.currentTime=0;}catch(error){}
 sound.play().catch(error=>{if(activeMenuAudio===sound){activeMenuAudio=null;console.warn("Menu sound unavailable:",key,error);}});
}
const brand=document.querySelector(".metal-brand");
brand?.addEventListener("click",event=>{
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 const sound=menuSounds.logo;
 try{sound.currentTime=0;sound.play().catch(()=>{});}catch(error){}
 brand.classList.add("brand-pressed");
 setTimeout(()=>{brand.classList.remove("brand-pressed");if(location.hash!=="#home")location.hash="#home";else route();},650);
});
let menuTimer=null, pendingMenuWindow=null;
const screen=document.querySelector(".screen");
document.querySelectorAll(".hardware-nav .nav-button").forEach(link=>{
 link.addEventListener("click",event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  playMenuSound(link);
  const external=!link.hasAttribute("data-nav");
  if(menuTimer!==null){clearTimeout(menuTimer);menuTimer=null;}
  if(pendingMenuWindow&&!pendingMenuWindow.closed){try{pendingMenuWindow.close();}catch(error){}}
  pendingMenuWindow=null;
  let externalWindow=null;
  if(external){
   externalWindow=window.open("about:blank","_blank");
   if(!externalWindow)return; // Let the browser handle its usual popup policy.
   pendingMenuWindow=externalWindow;
   try{externalWindow.opener=null;window.focus();}catch(error){}
  }
  event.preventDefault();
  screen?.classList.remove("menu-glitch");
  document.querySelectorAll(".screen-pane.menu-reveal").forEach(pane=>pane.classList.remove("menu-reveal"));
  // Reflow restarts the effect if the visitor selects another destination.
  if(screen){void screen.offsetWidth;screen.classList.add("menu-glitch");}
  menuTimer=setTimeout(()=>{
   menuTimer=null;pendingMenuWindow=null;screen?.classList.remove("menu-glitch");
   if(activeMenuAudio){activeMenuAudio.pause();activeMenuAudio=null;}
   if(external){if(externalWindow&&!externalWindow.closed)externalWindow.location.href=link.href;return;}
   const hash=link.getAttribute("href");
   if(location.hash!==hash)location.hash=hash;else route();
   const target=document.querySelector(`[data-page="${paneForPage(link.dataset.nav)}"]`);
   if(target){target.classList.remove("menu-reveal");void target.offsetWidth;target.classList.add("menu-reveal");target.addEventListener("animationend",()=>target.classList.remove("menu-reveal"),{once:true});}
  },1500);
 });
});

const archiveLink = "https://rb.gy/vzc19h";
document.getElementById("copy-archive").addEventListener("click", async () => {
  const status = document.getElementById("copy-status");
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(archiveLink);
    else {
      const temp = document.createElement("textarea");
      temp.value = archiveLink; temp.style.position = "fixed"; temp.style.opacity = "0";
      document.body.append(temp); temp.select();
      const ok = document.execCommand("copy"); temp.remove();
      if (!ok) throw new Error("Copy failed");
    }
    status.textContent = translate("copySuccess");
  } catch {
    status.textContent = translate("copyFail");
  }
});

const audio = document.getElementById("audio");
const trackTitle = document.getElementById("track-title");
const playButton = document.getElementById("toggle-play");
const prevButton = document.getElementById("previous-track");
const nextButton = document.getElementById("next-track");
const seek = document.getElementById("seek");
const volume = document.getElementById("volume");
const time = document.getElementById("time-display");
const meter = document.getElementById("meter");
const status = document.getElementById("audio-status");
const fileInput = document.getElementById("audio-files");
const lamp = document.getElementById("player-lamp");
const playbackIndicator = document.getElementById("play-indicator");
const repeatIndicator = document.getElementById("repeat-indicator");
const repeatButton = document.getElementById("repeat-toggle");
const canvas = document.getElementById("scope-canvas");
const ctx = canvas?.getContext?.("2d");
const meterButton = document.getElementById("show-meter");
const scopeButton = document.getElementById("show-scope");
let visualMode = "meter";
let audioContext = null;
let analyser = null;
let mediaSource = null;
let samples = null;
let spectrum = null;
let frame = null;
let repeatEnabled = false;
repeatButton.addEventListener("click", () => {
  repeatEnabled = !repeatEnabled;
  audio.loop = repeatEnabled;
  repeatButton.setAttribute("aria-pressed", String(repeatEnabled));
  repeatIndicator.classList.toggle("lit", repeatEnabled);
});
function setVisualizerMode(mode) {
  visualMode = mode;
  meterButton.setAttribute("aria-pressed", String(mode === "meter"));
  scopeButton.setAttribute("aria-pressed", String(mode === "scope"));
  drawVisualizer();
}
meterButton.addEventListener("click", () => setVisualizerMode("meter"));
scopeButton.addEventListener("click", () => setVisualizerMode("scope"));
function initAnalyser() {
  // File:// playback stays native to avoid WebAudio security restrictions.
  // Local preview uses playback progress, while hosted same-origin audio uses actual audio data.
  if (!["http:","https:"].includes(location.protocol)) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  try {
    if (!audioContext) {
      const src = new URL(audio.src, location.href);
      if (src.protocol !== "blob:" && src.origin !== location.origin) return;
      audioContext = new Context();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = .48;
      mediaSource = audioContext.createMediaElementSource(audio);
      mediaSource.connect(analyser);
      analyser.connect(audioContext.destination);
      samples = new Uint8Array(analyser.fftSize);
      spectrum = new Uint8Array(analyser.frequencyBinCount);
    }
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
  } catch {
    // Don't interfere with normal playback if an analyser is unsupported.
    if (mediaSource && audioContext) try { mediaSource.connect(audioContext.destination); } catch {}
    analyser = null;
  }
}
function drawVisualizer() {
  if (!ctx || !canvas) return;
  const w = canvas.width, h = canvas.height;
  const playing = !audio.paused && !audio.ended;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle = "#191919"; ctx.fillStyle = "#171717"; ctx.lineWidth = 6;
  ctx.lineJoin = "miter"; ctx.lineCap = "square";
  if (visualMode === "meter") {
    let fraction = 0;
    if (analyser && playing) {
      analyser.getByteTimeDomainData(samples);
      let energy = 0;
      for (const sample of samples) {
        const deviation = (sample - 128) / 128;
        energy += deviation * deviation;
      }
      fraction = Math.min(1, Math.sqrt(energy / samples.length) * 4.2);
    } else if (playing && Number.isFinite(audio.duration) && audio.duration>0) {
      fraction = audio.currentTime/audio.duration;
    }
    // A compact analogue-style dial with dark pixel marks and a mechanical pointer.
    const cx=w*.50, cy=h*.95, r=h*.73;
    ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(cx,cy,r,Math.PI*1.12,Math.PI*1.88); ctx.stroke();
    for(let i=0;i<9;i++){
      const a=Math.PI*(1.12+.76*i/8);
      ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*(r-7),cy+Math.sin(a)*(r-7));
      ctx.lineTo(cx+Math.cos(a)*(r+4),cy+Math.sin(a)*(r+4));ctx.stroke();
    }
    const a=Math.PI*(1.12+Math.max(0,Math.min(1,fraction))*0.76);
    ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(cx,cy);
    ctx.lineTo(cx+Math.cos(a)*(r-8),cy+Math.sin(a)*(r-8));ctx.stroke();
    ctx.fillRect(cx-10,cy-5,20,10);
  } else {
    ctx.strokeStyle="#080808";ctx.lineWidth=7;ctx.beginPath();
    if (analyser && playing) {
      analyser.getByteTimeDomainData(samples);
      for(let i=0;i<samples.length;i+=4){
        const x=i/(samples.length-1)*w;
        const y=Math.max(4,Math.min(h-4,h*.5+((samples[i]-128)/128)*h*1.65));
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
    } else {
      const progress=playing&&Number.isFinite(audio.duration)&&audio.duration>0?audio.currentTime/audio.duration:0;
      const cursor=progress*w;
      ctx.moveTo(6,h*.5);ctx.lineTo(w-6,h*.5);
      if(playing){ctx.moveTo(cursor,h*.2);ctx.lineTo(cursor,h*.8);}
    }
    ctx.stroke();
  }
}
function syncVisualizer() {
  if(frame!==null){window.cancelAnimationFrame?.(frame);frame=null;}
  const animate=()=>{drawVisualizer();if(!audio.paused&&!audio.ended)frame=window.requestAnimationFrame?.(animate)??null;};
  animate();
}

let tracks = Array.isArray(window.KMM_PLAYLIST) ? window.KMM_PLAYLIST.filter(t => t && typeof t.title === "string" && typeof t.src === "string") : [];
let trackIndex = 0;
let localUrls = [];
audio.volume = Number(volume.value);

function timeString(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  return Math.floor(seconds/60) + ":" + String(Math.floor(seconds%60)).padStart(2,"0");
}
function syncPlayback() {
  const playing = !audio.paused && !audio.ended;
  playButton.classList.toggle("playing",playing);
  playButton.setAttribute("aria-label", playing ? translate("pause") : translate("play"));
  meter.classList.toggle("active",playing);
  lamp.classList.toggle("playing",playing);
  playbackIndicator.classList.toggle("lit",playing);
  syncVisualizer();
}
function setTrack(index) {
  audio.pause();
  if (!tracks.length) {
    audio.removeAttribute("src");
    trackTitle.textContent = translate("noTrack");
    trackTitle.title = translate("loadFiles");
    playButton.disabled = prevButton.disabled = nextButton.disabled = seek.disabled = true;
    time.textContent = "0:00"; seek.value = "0";
    syncPlayback();
    return;
  }
  trackIndex = (index + tracks.length) % tracks.length;
  const track = tracks[trackIndex];
  audio.src = track.src;
  trackTitle.textContent = track.title.toUpperCase();
  trackTitle.title = track.title;
  seek.value = "0"; seek.disabled = true; time.textContent = "0:00";
  playButton.disabled = false;
  prevButton.disabled = nextButton.disabled = tracks.length < 2;
  status.textContent = translate("selected") + " " + track.title;
  syncPlayback();
}
async function startPlayback() {
  if (!tracks.length) return;
  try { initAnalyser(); await audio.play(); }
  catch {
    status.textContent = translate("unavailable");
    trackTitle.textContent = translate("unavailable");
    syncPlayback();
  }
}
function skip(direction) {
  const wasPlaying = !audio.paused;
  setTrack(trackIndex + direction);
  if (wasPlaying) startPlayback();
}
playButton.addEventListener("click", () => { if (audio.paused || audio.ended) startPlayback(); else audio.pause(); });
prevButton.addEventListener("click", () => skip(-1));
nextButton.addEventListener("click", () => skip(1));
volume.addEventListener("input", () => { audio.volume = Number(volume.value); });
audio.addEventListener("play", () => { syncPlayback(); if (tracks[trackIndex]) trackTitle.textContent = tracks[trackIndex].title.toUpperCase(); });
audio.addEventListener("pause", syncPlayback);
audio.addEventListener("loadedmetadata", () => { seek.disabled = !Number.isFinite(audio.duration) || audio.duration <= 0; });
audio.addEventListener("durationchange", () => { seek.disabled = !Number.isFinite(audio.duration) || audio.duration <= 0; });
audio.addEventListener("timeupdate", () => {
  time.textContent = timeString(audio.currentTime);
  if (!seek.disabled) seek.value = 100 * audio.currentTime / audio.duration;
});
seek.addEventListener("input", () => { if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value)/100 * audio.duration; });
audio.addEventListener("ended", () => { if (tracks.length > 1) { setTrack(trackIndex+1); startPlayback(); } else { syncPlayback(); seek.value = "0"; audio.currentTime = 0; } });
audio.addEventListener("error", () => {
  if (audio.getAttribute("src")) {
    status.textContent = translate("unavailable");
    trackTitle.textContent = translate("unavailable");
    syncPlayback();
  }
});

// A local-only file picker lets the creator test MP3s before preparing the playlist.
document.getElementById("load-audio").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  const files = Array.from(fileInput.files || []).filter(file => /\.mp3$/i.test(file.name) || file.type.startsWith("audio/"));
  if (!files.length) return;
  audio.pause(); audio.removeAttribute("src");
  localUrls.forEach(src => URL.revokeObjectURL(src)); localUrls = [];
  tracks = files.sort((a,b) => a.name.localeCompare(b.name)).map(file => {
    const src = URL.createObjectURL(file); localUrls.push(src);
    return { title: file.name.replace(/\.[^.]+$/, ""), src };
  });
  setTrack(0);
  status.textContent = translate("loaded");
  fileInput.value = "";
});
setTrack(0);

window.addEventListener("kmm-language-change", () => { route(); syncPlayback(); if (!tracks.length) { trackTitle.textContent=translate("noTrack"); trackTitle.title=translate("loadFiles"); } });

// Keep metal-panel legends one line at every viewport size and in every locale.
// Long translations keep the same cap-height and are condensed only as needed.
function fitChromeLabels(){
  const labels = document.querySelectorAll(".hardware-nav .nav-label");
  for(const label of labels){
    const button=label.parentElement;
    if(!button || button.clientWidth<=0)continue;
    label.style.transform="";
    const style=window.getComputedStyle(button);
    const available=Math.max(1,button.clientWidth-parseFloat(style.paddingLeft||"0")-parseFloat(style.paddingRight||"0")-2);
    const actual=label.getBoundingClientRect().width;
    if(actual>available)label.style.transform="scaleX("+Math.max(.05,available/actual)+")";
  }
}
function queueChromeFit(){if(window.requestAnimationFrame)window.requestAnimationFrame(fitChromeLabels);else fitChromeLabels();}
if(typeof ResizeObserver!=="undefined"){
  const chromeObserver=new ResizeObserver(queueChromeFit);
  document.querySelectorAll(".hardware-nav .nav-button").forEach(button=>chromeObserver.observe(button));
}
window.addEventListener("resize",queueChromeFit);
window.addEventListener("hashchange",queueChromeFit);
window.addEventListener("kmm-language-change",queueChromeFit);
if(document.fonts?.ready)document.fonts.ready.then(queueChromeFit);
queueChromeFit();

// Construct the banner from pixel-sized samples of its real, translated type.
async function playPixelIntro(){
  const strip=document.querySelector(".hero-strip");
  const words=strip?.querySelector(".word-run");
  if(!strip||!words||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
  if(document.fonts?.ready)await document.fonts.ready;
  if(!strip.isConnected || strip.getBoundingClientRect().width===0)return;
  const box=strip.getBoundingClientRect();
  const scale=3;
  const width=Math.max(1,Math.ceil(box.width/scale));
  const height=Math.max(1,Math.ceil(box.height/scale));
  const buffer=document.createElement("canvas");
  const canvas=document.createElement("canvas");
  buffer.width=canvas.width=width;buffer.height=canvas.height=height;
  const src=buffer.getContext("2d",{willReadFrequently:true});
  const dst=canvas.getContext("2d");
  if(!src||!dst)return;
  const walker=document.createTreeWalker(words,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode())){
    if(!node.nodeValue.trim())continue;
    const range=document.createRange();range.selectNodeContents(node);
    const rect=range.getBoundingClientRect();
    const style=getComputedStyle(node.parentElement);
    const fontSize=parseFloat(style.fontSize)/scale;
    src.font=style.fontWeight+" "+fontSize+"px "+style.fontFamily;
    src.fillStyle="#151515";src.textBaseline="middle";
    if("letterSpacing" in src)src.letterSpacing=(parseFloat(style.letterSpacing)||0)/scale+"px";
    src.fillText(node.nodeValue,(rect.left-box.left)/scale,(rect.top+rect.height/2-box.top)/scale);
  }
  const pixels=src.getImageData(0,0,width,height);
  const blocks=[];
  const block=2;
  for(let y=0;y<height;y+=block)for(let x=0;x<width;x+=block){
    let filled=false;
    for(let yy=y;yy<Math.min(height,y+block)&&!filled;yy++)for(let xx=x;xx<Math.min(width,x+block);xx++){
      if(pixels.data[(yy*width+xx)*4+3]>64){filled=true;break;}
    }
    if(filled)blocks.push({x,y,delay:Math.random()*.77});
  }
  if(!blocks.length)return;
  canvas.className="pixel-intro-canvas";canvas.setAttribute("aria-hidden","true");
  strip.append(canvas);strip.classList.add("pixel-building");
  const start=performance.now(),duration=2100;
  function paint(now){
    const t=Math.min(1,(now-start)/duration);
    dst.clearRect(0,0,width,height);
    for(const b of blocks){
      const age=t-b.delay;
      if(age<0)continue;
      if(age<.10){
        dst.fillStyle=(Math.floor(age*100)%2)?"#151515":"#919191";
        dst.fillRect(b.x+(Math.floor((.10-age)*20)%3-1)*block,b.y,block,block);
      }else{
        dst.drawImage(buffer,b.x,b.y,block,block,b.x,b.y,block,block);
      }
    }
    if(t<1 && strip.isConnected)requestAnimationFrame(paint);
    else{strip.classList.remove("pixel-building");canvas.remove();}
  }
  requestAnimationFrame(paint);
}
playPixelIntro();

// Brief pixel corruption of only the ARCHIVE portion of the wordmark, every six seconds.
function setupArchiveWordGlitch(){
 const strip=document.querySelector(".hero-strip");
 if(!strip)return;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
 const interval=6000,duration=540,scale=3;
 function glitch(){
  if(reduced.matches||document.hidden||strip.classList.contains("pixel-building")||!strip.getClientRects().length)return;
  const stripBox=strip.getBoundingClientRect();
  const layers=[];
  for(const word of strip.querySelectorAll(".archive-serif")){
   const rect=word.getBoundingClientRect();
   if(!rect.width||!rect.height||rect.right<=stripBox.left||rect.left>=stripBox.right)continue;
   const source=document.createElement("canvas"),canvas=document.createElement("canvas");
   const w=Math.ceil(rect.width/scale),h=Math.ceil(rect.height/scale);
   source.width=canvas.width=w;source.height=canvas.height=h;
   const ctx=source.getContext("2d",{willReadFrequently:true}),out=canvas.getContext("2d");
   if(!ctx||!out)continue;
   const style=getComputedStyle(word);
   ctx.font=style.fontWeight+" "+parseFloat(style.fontSize)/scale+"px "+style.fontFamily;
   ctx.fillStyle=style.color;ctx.textBaseline="middle";
   if("letterSpacing" in ctx)ctx.letterSpacing=(parseFloat(style.letterSpacing)||0)/scale+"px";
   ctx.fillText(word.textContent,0,h/2,w);
   const img=ctx.getImageData(0,0,w,h),pixels=[];
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(img.data[(y*w+x)*4+3]>35)pixels.push({x,y,seed:Math.random()});
   }
   if(!pixels.length)continue;
   canvas.className="archive-word-glitch";
   canvas.setAttribute("aria-hidden","true");
   Object.assign(canvas.style,{left:rect.left-stripBox.left+"px",top:rect.top-stripBox.top+"px",width:rect.width+"px",height:rect.height+"px"});
   strip.append(canvas);word.classList.add("archive-glitch-active");
   layers.push({word,source,canvas,out,pixels,w,h});
  }
  if(!layers.length)return;
  const start=performance.now();
  function draw(now){
   const t=Math.min(1,(now-start)/duration);
   if(t>=1||reduced.matches||document.hidden||!strip.getClientRects().length){
    for(const layer of layers){layer.word.classList.remove("archive-glitch-active");layer.canvas.remove();}
    return;
   }
   const strength=Math.sin(t*Math.PI),tick=Math.floor(t*9);
   for(const {out,source,pixels,w,h} of layers){
    out.clearRect(0,0,w,h);
    for(const {x,y,seed} of pixels){
     const n=(seed+tick*.371)%1;
     if(n<strength*.16)continue;
     const shift=n<strength*.48?Math.round(Math.sin(y*1.9+tick+seed*3)*strength*3):0;
     const dy=n>1-strength*.10?Math.round(Math.cos(x+tick)*strength):0;
     out.globalAlpha=n<strength*.30?.50:1;
     out.drawImage(source,x,y,1,1,x+shift,y+dy,1,1);
    }
    out.globalAlpha=1;
   }
   requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
 }
 setInterval(glitch,interval);
}
setupArchiveWordGlitch();


// Alternate the coloured panels between graphic motifs and the creator's song titles.
// Song titles never replace the central REMIX ARCHIVE banner.
const songTitles=[
 "Indestructible","Get Away From Me","All Night","Illusion","Nothing But Lies",
 "Enough Is Enough","Innocent Man","Liar","W.R","I'm Still The One",
 "No Friend Of Mine","Crack Kills","Blue Men","Never Love Again","Tellin' Lies",
 "Angel","Eternity","Conspiracy","Mother","Every Step I Take (Paparazzi)",
 "Can't Let You Get Away","Midknight"
];
const colourPanels=Array.from(document.querySelectorAll(".tile-wall .tone"));
const reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
let wallTitleIndex=0;
let wallScene=0;
for(const panel of colourPanels){
 const titles=document.createElement("div");
 titles.className="wall-titles";
 titles.setAttribute("aria-hidden","true");
 const line=document.createElement("span");
 line.className="wall-song-title";
 titles.append(line);
 panel.append(titles);
}
function advanceWall(){
 if(document.hidden||reducedMotion?.matches||!colourPanels.length)return;
 const visibleCount=window.matchMedia("(max-width: 650px)").matches?4:colourPanels.length;
 const count=wallScene%2===0?2:3;
 const selected=[];
 for(let step=0;selected.length<Math.min(count,visibleCount)&&step<visibleCount*2;step++){
   const index=(wallScene+step*2)%visibleCount;
   if(!selected.includes(index))selected.push(index);
 }
 for(let index=0;selected.length<Math.min(count,visibleCount);index++){
   if(!selected.includes(index))selected.push(index);
 }
 colourPanels.forEach((panel,index)=>{
   const rank=selected.indexOf(index);
   panel.classList.toggle("show-wall-titles",rank>=0);
   panel.classList.toggle("title-low",rank>=0&&(wallScene+rank)%2===1);
   if(rank>=0){
     panel.querySelector(".wall-song-title").textContent=songTitles[(wallTitleIndex+rank)%songTitles.length].toUpperCase();
   }
 });
 wallTitleIndex=(wallTitleIndex+selected.length)%songTitles.length;
 wallScene++;
}
if(colourPanels.length)window.setInterval(advanceWall,8000);

// MediaFire public file listing, grouped using the original folder structure.
const mergeArchive=mediafire=>window.KMM_ARCHIVE_MEGA.merge(mediafire);
let archiveItems=mergeArchive(window.KMM_ARCHIVE||{});
const categoryButtons=Array.from(document.querySelectorAll(".archive-tab"));
const downloadList=document.getElementById("archive-downloads");
const categoryHeading=document.getElementById("archive-category-title");
const archiveSearch=document.getElementById("archive-search");
const archiveFileCount=document.getElementById("archive-file-count");
let selectedCategory="original";
function renderArchive(preserveGroups=false){
 if(!downloadList||!categoryHeading)return;
 const selected=categoryButtons.find(button=>button.dataset.category===selectedCategory);
 if(!selected)return;
 const query=archiveSearch.value.trim().toLocaleLowerCase();
 categoryHeading.textContent=query?"SEARCH RESULTS":selected.textContent;
 categoryButtons.forEach(button=>{
  const active=!query&&button.dataset.category===selectedCategory;
  button.classList.toggle("selected",active);
  button.setAttribute("aria-pressed",String(active));
 });
 const openGroups=preserveGroups===true?new Set([...downloadList.querySelectorAll('details[open]')].map(el=>el.dataset.group)):new Set();
 downloadList.replaceChildren();
 const scopes=query?categoryButtons:[selected];
 const results=scopes.map(button=>{
  const all=archiveItems[button.dataset.category]||[];
  const entries=query?all.filter(item=>(item.title+" "+(item.group||"")+" "+button.textContent).toLocaleLowerCase().includes(query)):all;
  return {button,all,entries};
 });
 const total=results.reduce((sum,result)=>sum+result.all.length,0);
 const matches=results.reduce((sum,result)=>sum+result.entries.length,0);
 const providers=new Set(results.flatMap(result=>result.all.map(item=>item.source||"MEDIAFIRE")));
 archiveFileCount.textContent=matches+" / "+total+" FILES · "+(query?"ALL CATEGORIES":[...providers].sort().join(" + ")||"ARCHIVE");
 if(!matches){
  const empty=document.createElement("p");empty.className="archive-empty";
  empty.textContent=query?"NO FILES FOUND":translate("archiveEmpty");downloadList.append(empty);return;
 }
 for(const {button,entries} of results){
 if(!entries.length)continue;
 const section=document.createElement("div");section.className=query?"archive-search-category":"archive-category-files";
 if(query){const heading=document.createElement("h3");heading.className="archive-search-category-heading";heading.textContent=button.textContent+"  ("+entries.length+")";section.append(heading);}
 downloadList.append(section);
 const groups=new Map();
 for(const item of entries){const key=item.group||"";if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);}
 function renderRow(item,parent){
  const row=document.createElement("div");row.className="archive-download-row";
  const info=document.createElement("span");info.className="archive-file-info";
  const name=document.createElement("span");name.className="archive-file-name";name.textContent=item.title;info.append(name);
  const provider=item.source||"MEDIAFIRE";
  const meta=document.createElement("small");meta.textContent=provider+(item.size?" · "+(item.size/1048576).toFixed(1)+" MB":"");info.append(meta);
  const link=document.createElement("a");link.href=item.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="DOWNLOAD";link.setAttribute("aria-label","Download "+item.title+" via "+provider);
  row.append(info,link);parent.append(row);
 }
 const folders=[...groups].filter(([name])=>name).sort(([a],[b])=>a.localeCompare(b,undefined,{numeric:true,sensitivity:"base"}));
 const looseFiles=groups.get("")||[];
 if(folders.length){
  const folderList=document.createElement("div");folderList.className="archive-folder-list";
  const heading=document.createElement("h3");heading.className="archive-list-heading";heading.textContent="FOLDERS";folderList.append(heading);
  for(const [name,files] of folders){
   const group=document.createElement("details");group.className="archive-group";group.dataset.group=button.dataset.category+"/"+name;group.open=!!query||openGroups.has(group.dataset.group);
   const summary=document.createElement("summary");
   const icon=document.createElement("span");icon.className="archive-folder-icon";icon.setAttribute("aria-hidden","true");
   const title=document.createElement("span");title.className="archive-folder-name";title.textContent=name;
   const count=document.createElement("span");count.className="archive-folder-count";count.textContent=files.length+(files.length===1?" FILE":" FILES");
   summary.append(icon,title,count);group.append(summary);
   files.forEach(item=>renderRow(item,group));folderList.append(group);
  }
  section.append(folderList);
 }
 if(looseFiles.length){
  if(folders.length){const heading=document.createElement("h3");heading.className="archive-list-heading";heading.textContent="FILES";section.append(heading);}
  looseFiles.forEach(item=>renderRow(item,section));
 }
 }
}
categoryButtons.forEach(button=>button.addEventListener("click",()=>{
 selectedCategory=button.dataset.category;archiveSearch.value="";
 renderArchive();
}));

archiveSearch.addEventListener("input",renderArchive);
window.addEventListener("kmm-language-change",renderArchive);
renderArchive();

// Refresh when the archive is opened and every 15 minutes while it is visible.
// A complete successful scan replaces the previous snapshot atomically.
const syncStatus=document.getElementById('archive-sync-status');
const syncCacheKey='kmm-mediafire-archive-v3';
const syncButton=document.getElementById('archive-sync-button');
let syncTime=0,syncPending=false,retryAfter=0;
try{
 const cached=JSON.parse(localStorage.getItem(syncCacheKey)||'null');
 if(cached&&Number.isFinite(cached.time)&&cached.items&&Object.keys(window.KMM_ARCHIVE||{}).every(key=>Array.isArray(cached.items[key]))){
  archiveItems=mergeArchive(cached.items);syncTime=cached.time;renderArchive();
 }
}catch(error){}
function syncStatusText(message){if(syncStatus)syncStatus.textContent=message;}
function showLastSync(){syncStatusText(syncTime?'LAST SYNC · '+new Date(syncTime).toLocaleString(document.documentElement.lang||undefined):'SAVED ARCHIVE · WAITING FOR SYNC');}
async function refreshMediaFire(force=false){
 if(location.hash!=='#archive'||document.hidden||syncPending||(!force&&Date.now()<retryAfter))return;
 if(!force&&Date.now()-syncTime<window.KMM_ARCHIVE_SYNC.INTERVAL){showLastSync();return;}
 syncPending=true;if(syncButton)syncButton.disabled=true;
 syncStatusText('SYNCING WITH MEDIAFIRE…');
 try{
  const latest=await window.KMM_ARCHIVE_SYNC.scan();
  const combined=mergeArchive(latest);
  const changed=JSON.stringify(combined)!==JSON.stringify(archiveItems);
  archiveItems=combined;syncTime=Date.now();retryAfter=0;
  try{localStorage.setItem(syncCacheKey,JSON.stringify({time:syncTime,items:latest}));}catch(error){}
  if(changed)renderArchive(true);
  showLastSync();
 }catch(error){
  retryAfter=Date.now()+60000;
  console.warn('MediaFire sync failed:',error);
  syncStatusText('SYNC UNAVAILABLE · SHOWING SAVED ARCHIVE · TRY REFRESH');
 }finally{syncPending=false;if(syncButton)syncButton.disabled=false;}
}
showLastSync();
window.addEventListener('hashchange',()=>refreshMediaFire(true));
document.addEventListener('visibilitychange',()=>refreshMediaFire());
window.addEventListener('online',()=>refreshMediaFire(true));
syncButton?.addEventListener('click',()=>refreshMediaFire(true));
window.setInterval(()=>refreshMediaFire(),30000);
refreshMediaFire(true);

// A one-time pixel assembly before the studio image starts its continuous pan.
function setupStudioPixelIntro(selector=".archive-photo",src="assets/studio.jpg",options={}){
 const container=document.querySelector(selector);
 const reduce=window.matchMedia?.("(prefers-reduced-motion: reduce)");
 if(!container||reduce?.matches)return;
 const image=new Image();
 let ready=false,started=false,paused=false,frame=0,lastTime=0,elapsed=0;
 const [r,g,b]=options.pixelColor||[177,197,187];
 image.addEventListener("load",()=>{ready=true;maybeStart();},{once:true});
 image.src=src;
 let pinned=false, hovering=false;
 function updatePause(){
  paused=pinned||hovering;
  container.style.animationPlayState=paused?"paused":"";
  lastTime=0;
 }
 container.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){hovering=true;updatePause();}});
 container.addEventListener("click",e=>{if(e.pointerType==="mouse"||hovering)return;pinned=!pinned;updatePause();});
 container.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"){hovering=false;updatePause();}});
 function maybeStart(){
  if(started||!ready||reduce?.matches||container.getClientRects().length===0)return;
  const rect=container.getBoundingClientRect();
  if(rect.width<1||rect.height<1)return;
  const width=72,height=Math.max(70,Math.min(260,Math.round(width*rect.height/rect.width)));
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  canvas.className="studio-pixel-intro";canvas.setAttribute("aria-hidden","true");
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(!ctx)return;
  const targetRatio=width/height,sourceRatio=image.naturalWidth/image.naturalHeight;
  let sw=image.naturalWidth,sh=image.naturalHeight;
  if(sourceRatio>targetRatio)sw=sh*targetRatio;else sh=sw/targetRatio;
  ctx.drawImage(image,(image.naturalWidth-sw)*(options.x??.22),(image.naturalHeight-sh)*(options.y??.5),sw,sh,0,0,width,height);
  const original=ctx.getImageData(0,0,width,height);
  const output=ctx.createImageData(width,height);
  const order=new Float32Array(width*height);
  for(let i=0;i<order.length;i++)order[i]=Math.random();
  container.append(canvas);container.classList.add("studio-intro-active");
  started=true;
  function paint(now){
   if(!container.isConnected){canvas.remove();return;}
   if(document.hidden||container.getClientRects().length===0||paused){
    lastTime=0;frame=requestAnimationFrame(paint);return;
   }
   if(lastTime)elapsed+=Math.min(now-lastTime,50);
   lastTime=now;
   const progress=Math.min(1,elapsed/2400);
   for(let i=0;i<order.length;i++){
    const j=i*4;
    if(order[i]<progress){
     output.data[j]=original.data[j];output.data[j+1]=original.data[j+1];output.data[j+2]=original.data[j+2];
    }else{
     output.data[j]=r;output.data[j+1]=g;output.data[j+2]=b;
    }
    output.data[j+3]=255;
   }
   ctx.putImageData(output,0,0);
   if(progress<1)frame=requestAnimationFrame(paint);
   else{canvas.remove();container.classList.remove("studio-intro-active");}
  }
  frame=requestAnimationFrame(paint);
 }
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(maybeStart).observe(container);
 window.addEventListener("hashchange",maybeStart);
 maybeStart();
}
setupStudioPixelIntro();
setupStudioPixelIntro(".restored-portrait","assets/kai.jpg",{x:.15,y:window.innerWidth<=720?.15:.5,pixelColor:[48,9,15]});

// Peek out from different sides of the metal frame.
const peekWindow=document.getElementById("peek-window");
const peekLink=peekWindow?.querySelector(".peek-kai");
if(peekWindow&&peekLink){
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
 const positions=[
  ["22%","100%","-8deg","22%","calc(100% - var(--peek-height) + 35px)"],["70%","0%","172deg","70%","calc(var(--peek-height) - 35px)"],
  ["0%","30%","83deg","calc(var(--peek-height) - 35px)","30%"],["100%","70%","-83deg","calc(100% - var(--peek-height) + 35px)","70%"],
  ["77%","100%","12deg","77%","calc(100% - var(--peek-height) + 35px)"],["28%","0%","190deg","28%","calc(var(--peek-height) - 35px)"],
  ["0%","74%","100deg","calc(var(--peek-height) - 35px)","74%"],["100%","27%","-100deg","calc(100% - var(--peek-height) + 35px)","27%"]
 ];
 let index=0;
 function hidePeek(){
  if(peekLink.matches(":hover")||document.activeElement===peekLink){setTimeout(hidePeek,500);return;}
  peekWindow.classList.remove("visible");peekLink.tabIndex=-1;
  setTimeout(showPeek,3000);
 }
 function showPeek(){
  if(document.hidden){setTimeout(showPeek,1000);return;}
  const [x,y,angle,labelX,labelY]=positions[index++%positions.length];
  peekWindow.style.setProperty("--peek-x",x);
  peekWindow.style.setProperty("--peek-y",y);
  peekWindow.style.setProperty("--peek-angle",angle);
  peekWindow.style.setProperty("--peek-label-x",labelX);
  peekWindow.style.setProperty("--peek-label-y",labelY);
  peekWindow.classList.add("visible");peekLink.tabIndex=0;
  if(!reduced.matches)setTimeout(hidePeek,5000);
 }
 showPeek();
}

// Odysee metadata is saved locally so the archive remains browsable if its API is unavailable.
const videoList=document.getElementById("videos-list");
const videoSearch=document.getElementById("video-search");
const videoCount=document.getElementById("videos-count");
const videoDialog=document.getElementById("video-dialog");
const videoFrame=document.getElementById("video-frame");
const dialogTitle=document.getElementById("video-dialog-title");
const videoExternal=document.getElementById("video-external");
const videos=window.KMM_VIDEOS||[];
let lastVideoButton=null;
function videoPageUrl(video){return `https://odysee.com/@${video.channel}:${video.channel==='kaimakesmusic2'?'a':'8'}/${encodeURIComponent(video.name)}:${video.id}`;}
function showVideo(video,button){
 lastVideoButton=button;
 if(!audio.paused)audio.pause();
 dialogTitle.textContent=video.title;
 videoExternal.href=videoPageUrl(video);
 const iframe=document.createElement("iframe");
 iframe.title=video.title;
 iframe.src=`https://odysee.com/$/embed/${encodeURIComponent(video.name)}/${video.id}`;
 iframe.allow="autoplay; fullscreen; picture-in-picture";
 iframe.allowFullscreen=true;
 iframe.referrerPolicy="strict-origin-when-cross-origin";
 videoFrame.replaceChildren(iframe);
 if(!videoDialog.open)videoDialog.showModal();
}
function renderVideos(){
 if(!videoList)return;
 const query=videoSearch.value.trim().toLocaleLowerCase();
 const filtered=videos.filter(video=>video.title.toLocaleLowerCase().includes(query));
 videoCount.textContent=filtered.length+" VIDEOS";
 videoList.replaceChildren();
 for(const channel of ["kaimakesmusic2","kaimakesmusic3"]){
  const channelVideos=filtered.filter(video=>video.channel===channel);
  if(!channelVideos.length)continue;
  const section=document.createElement("section");section.className="video-channel";
  const heading=document.createElement("h2");heading.textContent="@"+channel.toUpperCase();section.append(heading);
  const grid=document.createElement("div");grid.className="video-grid";
  for(const video of channelVideos){
   const card=document.createElement("button");card.type="button";card.className="video-card";
   const art=document.createElement("span");art.className="video-art";
   if(video.thumbnail&&/^https:\/\//.test(video.thumbnail)){
    const img=document.createElement("img");img.src=video.thumbnail;img.alt="";img.loading="lazy";img.referrerPolicy="no-referrer";img.addEventListener("error",()=>img.remove());art.append(img);
   }
   const icon=document.createElement("span");icon.className="video-play";icon.textContent="▶";art.append(icon);
   if(video.duration){const duration=document.createElement("span");duration.className="video-duration";duration.textContent=Math.floor(video.duration/60)+":"+String(video.duration%60).padStart(2,"0");art.append(duration);}
   const title=document.createElement("span");title.className="video-title";title.textContent=video.title;
   card.append(art,title);card.addEventListener("click",()=>showVideo(video,card));grid.append(card);
  }
  section.append(grid);videoList.append(section);
 }
 if(!filtered.length){const empty=document.createElement("p");empty.textContent="NO VIDEOS FOUND";videoList.append(empty);}
}
if(videoList){
 renderVideos();videoSearch.addEventListener("input",renderVideos);
 document.getElementById("video-close").addEventListener("click",()=>videoDialog.close());
 videoDialog.addEventListener("click",event=>{if(event.target===videoDialog)videoDialog.close();});
 videoDialog.addEventListener("close",()=>{videoFrame.replaceChildren();lastVideoButton?.focus();});
}
