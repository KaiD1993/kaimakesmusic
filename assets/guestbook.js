(() => {
  'use strict';
  const api = 'https://setjwmxxbkokbxexvdbf.supabase.co/rest/v1/guestbook';
  const key = 'sb_publishable_scrSpJe84CXDe36lpaEtCg_xJT6SDC9';
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const form = document.getElementById('guestbook-form');
  const list = document.getElementById('guestbook-list');
  const status = document.getElementById('guestbook-status');
  const country = document.getElementById('guestbook-country');
  const message = document.getElementById('guestbook-message');
  if (!form || !list || !country) return;
  const regionNames = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames([document.documentElement.lang || 'en'], {type:'region'}) : null;
  const flag = code => /^[A-Z]{2}$/.test(code) ? Array.from(code, c => String.fromCodePoint(127397+c.charCodeAt(0))).join('') : '🌐';
  const regions=[];
  for(let a=65;a<=90;a++) for(let b=65;b<=90;b++) {
    const code=String.fromCharCode(a,b), name=regionNames?.of(code);
    const canonical = typeof Intl.Locale === 'function' ? new Intl.Locale('und-' + code).region : code;
    if(name && name!==code && canonical===code && !['XA','XB','EU','EZ','UN'].includes(code) && !/^(?:Unknown|Unassigned|Outlying)/.test(name)) regions.push([code,name]);
  }
  if(!regions.length) regions.push(['DE','Germany'],['US','United States'],['GB','United Kingdom'],['FR','France'],['BR','Brazil'],['NL','Netherlands']);
  regions.sort((a,b)=>a[1].localeCompare(b[1]));
  for(const [code,name] of regions){const o=document.createElement('option');o.value=code;o.textContent=`${flag(code)} ${name}`;country.append(o);}
  for(const button of document.querySelectorAll('[data-smiley]')) button.addEventListener('click',()=>{
    const start=message.selectionStart,end=message.selectionEnd,text=button.dataset.smiley;
    message.setRangeText(text,start,end,'end');message.focus();
  });
  let loaded=false, loading=false;
  async function refresh(){
    if(loading)return;loading=true;
    try{
      const res=await fetch(`${api}?select=name,country,message,created_at&order=created_at.desc&limit=100`,{headers,cache:'no-store'});
      if(!res.ok)throw new Error(`HTTP ${res.status}`);
      const entries=await res.json();list.replaceChildren();
      if(!entries.length){const p=document.createElement('p');p.textContent='Be the first to sign the guestbook!';list.append(p);}
      for(const entry of entries){
        const article=document.createElement('article');article.className='guestbook-entry';
        const head=document.createElement('header'),strong=document.createElement('strong'),time=document.createElement('time'),p=document.createElement('p');
        strong.textContent=`${flag(entry.country)} ${entry.name}`;
        const date=new Date(entry.created_at);if(!Number.isNaN(date.valueOf())){time.dateTime=date.toISOString();time.textContent=date.toLocaleString(document.documentElement.lang||'en',{dateStyle:'medium',timeStyle:'short'});}
        p.textContent=entry.message;head.append(strong,time);article.append(head,p);list.append(article);
      }
      loaded=true;
    }catch(error){list.textContent='Messages could not be loaded. Please try again later.';console.warn('Guestbook unavailable',error);}
    finally{loading=false;}
  }
  function onRoute(){if(location.hash==='#guestbook'&&!loaded)refresh();}
  window.addEventListener('hashchange',onRoute);onRoute();
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!form.reportValidity())return;
    const name=form.elements.name.value.trim(), text=message.value.trim(), region=country.value;
    if(!name||!text){status.textContent='Please enter your name and message.';return;}
    const button=form.querySelector('[type=submit]');button.disabled=true;status.textContent='Sending…';
    try{
      const res=await fetch(api,{method:'POST',headers:{...headers,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify({name,country:region,message:text})});
      if(!res.ok)throw new Error(`HTTP ${res.status}`);
      form.reset();status.textContent='Thanks for signing the guestbook!';await refresh();
    }catch(error){status.textContent='Your message could not be sent. Please try again later.';console.warn('Guestbook submission failed',error);}
    finally{button.disabled=false;}
  });
})();
