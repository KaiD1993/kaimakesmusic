/* Public MediaFire metadata only. Files themselves stay on MediaFire. */
(function(root){
 'use strict';
 const ROOT='79vms4w0biby6';
 const INTERVAL=15*60*1000;
 const keys={'ORIGINAL SONGS':'original','REMIXES':'remixes','A.I. STUFF':'ai','LIVE VERSIONS':'live','FANMADE TOURS':'tours','CLASSICS':'classics','STEMS':'stems','UNSORTED':'unsorted','MJ RESTORED':'restored','RESTORED':'restored'};
 const folderName=name=>name.trim().toUpperCase().replace(/\s+/g,' ');
 async function readContent(fetcher,key,type){
  const entries=[];
  for(let chunk=1;chunk<=1000;chunk++){
   const query=new URLSearchParams({folder_key:key,content_type:type,chunk:String(chunk),response_format:'json',_:String(Date.now())});
   const url='https://www.mediafire.com/api/1.5/folder/get_content.php?'+query;
   const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),30000);
   try{
    const response=await fetcher(url,{signal:controller.signal,credentials:'omit',cache:'no-store'});
    if(!response.ok)throw Error('MediaFire HTTP '+response.status);
    const body=(await response.json()).response;
    const content=body?.folder_content;
    if(body?.result!=='Success'||!Array.isArray(content?.[type])||!['yes','no'].includes(content.more_chunks))throw Error('Incomplete MediaFire response');
    entries.push(...content[type]);
    if(content.more_chunks==='no')return entries;
   }finally{clearTimeout(timeout);}
  }
  throw Error('MediaFire pagination limit');
 }
 async function scan(fetcher=fetch){
  const items=Object.fromEntries(Object.values(keys).map(key=>[key,[]]));
  const visited=new Set(), filesSeen=new Set();
  let pending=[{id:ROOT,path:[]}];
  while(pending.length){
   const batch=pending.splice(0,4).filter(folder=>{if(visited.has(folder.id))return false;visited.add(folder.id);return true;});
   const results=await Promise.all(batch.map(async folder=>{const [folders,files]=await Promise.all([readContent(fetcher,folder.id,'folders'),readContent(fetcher,folder.id,'files')]);return {folder,folders,files};}));
   for(const {folder,folders,files} of results){
    for(const entry of folders){
     if(!/^[a-z0-9]+$/i.test(entry.folderkey)||typeof entry.name!=='string')throw Error('Invalid folder metadata');
     pending.push({id:entry.folderkey,path:[...folder.path,entry.name]});
    }
    const mapped=keys[folderName(folder.path[0]||'')];
    const category=mapped||'unsorted';
    const group=(mapped?folder.path.slice(1):folder.path).join(' / ');
    for(const file of files){
     if(typeof file.filename!=='string'||!/^[a-z0-9]+$/i.test(file.quickkey))throw Error('Invalid file metadata');
     if(/^\.?ds_store$/i.test(file.filename)||filesSeen.has(file.quickkey))continue;
     filesSeen.add(file.quickkey);
     items[category].push({title:file.filename,group,url:'https://www.mediafire.com/file/'+file.quickkey+'/file',size:Number(file.size)||0});
    }
   }
  }
  for(const list of Object.values(items))list.sort((a,b)=>a.group.localeCompare(b.group,undefined,{numeric:true,sensitivity:'base'})||a.title.localeCompare(b.title,undefined,{numeric:true,sensitivity:'base'}));
  return items;
 }
 root.KMM_ARCHIVE_SYNC={scan,INTERVAL};
})(typeof window==='undefined'?globalThis:window);
