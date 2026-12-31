/* Only used by the copy that runs outside Claude. Keeps the planner as one JSON file in a private GitHub repository. */
self.ghSync=(()=>{
  const FILE='golden-hour.json',KEY='goldenhour-sync';let api,cfg=null,t,busy=false,again=false;
  try{cfg=JSON.parse(localStorage[KEY]||'null')}catch{}
  const gh=async(c,path,o={})=>{let r;try{r=await fetch('https://api.github.com/repos/'+c.repo+path,{cache:'no-store',...o,headers:{Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json'}})}catch{throw Error('GitHub could not be reached.')}return r};
  const enc=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o)},dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
  const why=r=>r.status==401?'GitHub didn’t accept that token.':r.status==403?'That token can’t write to the repository.':r.status==404?'No repository by that name for this token.':'GitHub answered with an error ('+r.status+').';
  const once=async c=>{
    const r=await gh(c,'/contents/'+FILE);let sha,remote='';
    if(r.ok){let j=await r.json();sha=j.sha;if(j.encoding!='base64'){const b=await gh(c,'/git/blobs/'+sha);if(!b.ok)throw Error(why(b));j=await b.json()}remote=dec(j.content);const{_t={},...d}=JSON.parse(remote);api.put(d,_t)}
    else if(r.status!=404)throw Error(why(r));
    const{D,T}=api.get(),out=JSON.stringify({...D,_t:T});if(out==remote||!Object.keys(T).length)return true;
    const norm=s=>JSON.stringify(Object.entries(JSON.parse(s)._t||{}).sort());if(remote&&norm(remote)==norm(out))return true;
    const w=await gh(c,'/contents/'+FILE,{method:'PUT',body:JSON.stringify({message:'Update planner',content:enc(out),sha})});
    if(w.status==409||w.status==422)return false;if(!w.ok)throw Error(why(w));return true};
  const run=async c=>{for(let i=0;i<4;i++){if(await once(c))return;await new Promise(r=>setTimeout(r,400*(i+1)))}throw Error('Another device is saving. It will try again.')};
  let told=false;const go=async()=>{if(!cfg||!api)return;if(busy){again=true;return}busy=true;clearTimeout(t);try{await run(cfg);told=false}catch(x){if(!told){api.toast('Not synced. '+x.message);told=true}t=setTimeout(go,6e4)}busy=false;if(again){again=false;soon()}};
  const soon=()=>{if(!cfg)return;clearTimeout(t);t=setTimeout(go,5000)};
  return{init(a){api=a;go();document.addEventListener('visibilitychange',go);addEventListener('online',go);setInterval(()=>document.hidden||go(),12e4)},soon,on:()=>!!cfg,repo:()=>cfg?.repo||'',
    off(){cfg=null;clearTimeout(t);try{localStorage.removeItem(KEY)}catch{}},
    async connect(repo,token){repo=repo.replace(/^https?:\/\/github\.com\//,'').replace(/(\.git)?\/?$/,'');if(!/^[\w.-]+\/[\w.-]+$/.test(repo))throw Error('Write the repository as you/name.');const c={repo,token},r=await gh(c,'');if(!r.ok)throw Error(why(r));if(!(await r.json()).private)throw Error('That repository is public. Use a private one, or everyone could read your journal.');await run(c);cfg=c;localStorage[KEY]=JSON.stringify(c)}}
})();
