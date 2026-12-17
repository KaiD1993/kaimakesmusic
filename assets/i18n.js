"use strict";
(() => {
  const translations=window.KMM_TRANSLATIONS;
  const regions=[
    ["au","🇦🇺","Australia","en"],
    ["be","🇧🇪","België / Belgique","fr"],
    ["br","🇧🇷","Brasil","pt-BR"],
    ["fr","🇫🇷","France","fr"],
    ["de","🇩🇪","Deutschland","de"],
    ["gr","🇬🇷","Ελλάδα","el"],
    ["nl","🇳🇱","Nederland","nl"],
    ["it","🇮🇹","Italia","it"],
    ["la","🌎","Latinoamérica","es-419"],
    ["no","🇳🇴","Norge","nb"],
    ["pl","🇵🇱","Polska","pl"],
    ["ru","🇷🇺","Россия","ru"],
    ["se","🇸🇪","Sverige","sv"],
    ["gb","🇬🇧","UK","en"],
    ["us","🇺🇸","USA","en"]
  ];
  const params=new URLSearchParams(location.search);
  let lang=Object.hasOwn(translations,params.get("lang"))?params.get("lang"):"en";
  let region=params.get("region")||regions.find(r=>r[3]===lang)?.[0]||"us";
  const t=key=>translations[lang]?.[key]||translations.en[key]||key;
  window.kmmT=t;
  function refreshLinks(){
    document.querySelectorAll("[data-local-page]").forEach(a=>{
      let target=a.getAttribute("data-local-page");
      if(window.KMM_PREVIEW){
        const hash=target.includes("#")?target.split("#")[1]:(target.startsWith("index")?"enter":"home");
        a.href="#"+hash;
      }else{
        const url=new URL(target,location.href);
        url.searchParams.set("lang",lang);
        url.searchParams.set("region",region);
        a.href=url.href;
      }
    });
  }
  function apply(){
    document.documentElement.lang=lang;
    document.querySelectorAll("[data-i18n]").forEach(el=>{
      const value=t(el.dataset.i18n);
      el.textContent=value;
      if(el.dataset.i18n==="banner"){
        const archiveWord=t("archive");
        const start=value.indexOf(archiveWord);
        if(start>=0){
          const serif=document.createElement("span");
          const before=value.slice(0,start).trimEnd();
          const after=value.slice(start+archiveWord.length).trimStart();
          serif.className="archive-serif"+(before?" join-left":"")+(after?" join-right":"");
          serif.textContent=archiveWord;
          el.setAttribute("aria-label",value);
          el.replaceChildren(before,serif,after);
        }
      }
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(el=>{el.setAttribute("aria-label",t(el.dataset.i18nAria));});
    document.querySelectorAll("[data-i18n-title]").forEach(el=>{el.title=t(el.dataset.i18nTitle);});
    document.querySelectorAll("[data-region]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.region===region)));
    refreshLinks();
  }
  function setLocale(code,id){
    if(!Object.hasOwn(translations,code))return;
    lang=code;region=id;
    try{
      const url=new URL(location.href);
      url.searchParams.set("lang",lang);
      url.searchParams.set("region",region);
      history.replaceState(null,"",url.href);
    }catch{}
    apply();
    const choice=document.getElementById("belgium-languages");
    if(choice)choice.hidden=true;
    window.dispatchEvent(new CustomEvent("kmm-language-change"));
    if(document.body.classList.contains("entry-body")){
      if(window.KMM_PREVIEW){location.hash="home";}
      else{
        const destination=new URL("home.html",location.href);
        destination.searchParams.set("lang",lang);
        destination.searchParams.set("region",region);
        location.assign(destination.href);
      }
    }
  }
  const regionLabels={
    au:"AUS",be:"BEL",br:"BRA",fr:"FRA",de:"GER",
    gr:"GRE",nl:"NED",it:"ITA",la:"LAT",no:"NOR",
    pl:"POL",ru:"RUS",se:"SWE",gb:"ENG",us:"USA"
  };
  const flags=document.getElementById("region-grid");
  if(flags){
    for(const [id,flag,name,code] of regions){
      const button=document.createElement("button");
      button.type="button";button.className="region-button";button.dataset.region=id;
      button.setAttribute("aria-label",name);
      const icon=document.createElement("img");icon.className="region-flag";icon.alt="";icon.src=window.KMM_FLAGS?.[id]||"assets/flags/"+id+".png";icon.setAttribute("aria-hidden","true");
      const label=document.createElement("span");label.className="region-name";label.textContent=regionLabels[id]||name;
      button.append(icon,label);
      if(id==="be"){
        button.setAttribute("aria-controls","belgium-languages");
        button.addEventListener("click",()=>{
          const panel=document.getElementById("belgium-languages");
          panel.hidden=!panel.hidden;
        });
      }else button.addEventListener("click",()=>setLocale(code,id));
      flags.append(button);
    }
    const choice=document.getElementById("belgium-languages");
    choice.querySelectorAll("button[data-lang]").forEach(b=>b.addEventListener("click",()=>setLocale(b.dataset.lang,"be")));
  }
  apply();
})();
