/* Everything illustrated in the planner is drawn here as SVG strings. No state, no DOM. */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>'#'+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
const rng=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};

const AREAS={
  rest:{n:'Rest',c:'#9db4ff',f:'pansy',line:'sleep, recovery, slowing down'},
  body:{n:'Body',c:'#ff8f6e',f:'daisy',line:'movement, strength, energy'},
  fuel:{n:'Fuel',c:'#f4645f',f:'poppy',line:'eating like you care about you'},
  mind:{n:'Mind',c:'#b795ff',f:'lupin',line:'reading, learning, focus'},
  spirit:{n:'Spirit',c:'#8fe3d0',f:'lotus',line:'quiet, faith, perspective'},
  people:{n:'People',c:'#ffa3bd',f:'tulip',line:'family, friends, being there'},
  play:{n:'Play',c:'#ff78c0',f:'cosmos',line:'making things just for you'},
  home:{n:'Home',c:'#ffc757',f:'sun',line:'your space, your order, future you'}
};
const SKY={
  dawn:['#5b5a9e','#dd93ab','#ffdcb4'],day:['#3f7fc9','#8fc4ea','#fbe6c2'],gold:['#51479a','#d66f97','#ffc27c'],night:['#121335','#2c2866','#6652a4'],
  m0:['#1f2340','#474c72','#8d88a6'],m1:['#46507f','#8a8db6','#cdbfce'],m2:['#6865ad','#c290b6','#f6cdb2'],m3:['#3f74c8','#ef9f9f','#ffdb9c'],m4:['#6d35a0','#ff6678','#ffc961'],
  none:['#3a3a66','#6d6791','#a596ab']
};
const GROUND='#17293a';

/* ---- flowers: base of the stem at 0,0, growing up ---- */
const petals=(n,l,w,c,off=0)=>Array.from({length:n},(_,i)=>`<ellipse cx="0" cy="${-l*.62}" rx="${w}" ry="${l*.5}" fill="${i%2?c:mix(c,'#ffffff',.16)}" transform="rotate(${i*360/n+off})"/>`).join('');
const HEAD={
  daisy:c=>petals(10,17,3.6,c)+`<circle r="5" fill="#ffd56b"/><circle r="5" cx="1.2" cy="1.2" fill="#e99a3a" opacity=".45"/>`,
  cosmos:c=>petals(8,18,5.4,c)+`<circle r="4" fill="#ffe08a"/>`,
  pansy:c=>petals(5,15,7.6,c)+`<g opacity=".55">${petals(5,8,3,'#3c2f8f')}</g><circle r="2.8" fill="#ffe08a"/>`,
  sun:c=>petals(15,20,3.4,c)+`<circle r="7.4" fill="#6b3a24"/><circle r="4.4" fill="#8f5230"/>`,
  poppy:c=>`<circle cx="-6" cy="-1" r="9" fill="${mix(c,'#000000',.14)}"/><circle cx="6.500" cy="-1" r="9" fill="${c}"/><circle cy="-7" r="9" fill="${mix(c,'#ffffff',.14)}"/><circle cy="4" r="8.500" fill="${c}"/><circle r="3.6" fill="#2a1830"/>`,
  tulip:c=>`<path d="M-9-14C-13 0-8 9 0 9S13 0 9-14Q6-9 4-7 1-13 0-17-1-13-4-7-6-9-9-14Z" fill="${c}"/><path d="M0-17Q9-6 4 8 11 4 11-4 11-9 9-14 6-9 4-7 1-13 0-17Z" fill="${mix(c,'#7a2050',.28)}"/>`,
  lotus:c=>`<g transform="translate(0,4)">${[-62,62,-34,34,0].map((a,i)=>`<path d="M0 0C-8-7-6-17 0-23 6-17 8-7 0 0Z" fill="${mix(c,i%2?'#2c6f86':'#ffffff',i==4?.35:.12)}" transform="rotate(${a})"/>`).join('')}</g>`,
  lupin:c=>Array.from({length:8},(_,i)=>{const w=9-i*.9,y=14-i*5.2;return`<ellipse cx="${-w*.55}" cy="${y}" rx="${w*.6}" ry="3.6" fill="${c}"/><ellipse cx="${w*.55}" cy="${y-1.500}" rx="${w*.6}" ry="3.6" fill="${mix(c,'#4a2f9c',.22)}"/>`}).join('')+`<circle cy="-27" r="2.6" fill="${mix(c,'#ffffff',.3)}"/>`
};
/* stage: 0 sprout, 1 small bloom (tiny version), 2 full bloom */
const flower=(area,stage,h=60,lean=0)=>{
  const a=AREAS[area],g='#59b07f',g2='#3b8a6c';
  if(!stage)return`<path d="M0 0Q1-9 0-17" stroke="${g}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M0-9Q-10-11-11-20-1-19 0-9Z" fill="${g}"/><path d="M0-12Q9-14 11-22 1-22 0-12Z" fill="${g2}"/><circle cy="-19" r="2.700" fill="${a.c}"/>`;
  const H=stage==1?h*.66:h,s=stage==1?.72:1,x=lean*H*.12;
  return`<path d="M0 0Q${-x} ${-H*.5} ${x} ${-H}" stroke="${g2}" stroke-width="2.800" fill="none" stroke-linecap="round"/><path d="M${-x*.4} ${-H*.3}Q-15 ${-H*.36}-17 ${-H*.56} -2 ${-H*.52} ${-x*.4} ${-H*.3}Z" fill="${g}"/><path d="M${-x*.3} ${-H*.42}Q13 ${-H*.46} 15 ${-H*.64} 1 ${-H*.62} ${-x*.3} ${-H*.42}Z" fill="${g2}"/><g class="head" transform="translate(${x},${-H})"><g class="pop"><g transform="scale(${s})">${HEAD[a.f](a.c)}</g></g></g>`;
};
const icon=(area,stage=2)=>`<svg class="fl" viewBox="-22 -92 44 96" aria-hidden="true">${flower(area,stage,stage==2?62:62)}</svg>`;

const pine=(x,y,s,c,snow)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-1.500" y="-6" width="3" height="7" fill="${mix(c,'#000000',.3)}"/>${[[13,-4,-22],[10.500,-14,-32],[7,-25,-42]].map(([w,b,t])=>`<path d="M${-w} ${b}L0 ${t} ${w} ${b}Z" fill="${c}"/>${snow?`<path d="M${-w*.42} ${b+(t-b)*.58}L0 ${t} ${w*.42} ${b+(t-b)*.58} 0 ${b+(t-b)*.46}Z" fill="#eef3ff" opacity=".8"/>`:''}`).join('')}</g>`;
const cloud=(x,y,s,c,o=.6)=>`<g transform="translate(${x},${y}) scale(${s})" fill="${c}" opacity="${o}"><path d="M-46 12a12 12 0 0 1 6-23 19 19 0 0 1 35-7 15 15 0 0 1 27 7 11.500 11.500 0 0 1 14 23Z"/></g>`;
const ridge=(W,y,amp,seed,n,H)=>{const r=rng(seed);let d=`M0 ${H}L0 ${y-amp*r()*.6}`;const st=W/n;let px=0,py=y-amp*.3;for(let i=1;i<=n;i++){const x=i*st,yy=y-amp*r();d+=`C${px+st*.5} ${py} ${x-st*.5} ${yy} ${x} ${yy}`;px=x;py=yy}return d+`L${W} ${H}Z`};
const peakPath=(cx,b,w,h,c,snow)=>`<path d="M${cx-w/2} ${b}L${cx-w*.21} ${b-h*.58} ${cx-w*.13} ${b-h*.54} ${cx} ${b-h} ${cx+w*.14} ${b-h*.62} ${cx+w*.22} ${b-h*.66} ${cx+w/2} ${b}Z" fill="${c}"/><path d="M${cx} ${b-h}L${cx+w*.14} ${b-h*.62} ${cx+w*.22} ${b-h*.66} ${cx+w/2} ${b}H${cx+w*.08}L${cx+w*.02} ${b-h*.4} ${cx+w*.06} ${b-h*.66}Z" fill="#140f3a" opacity=".22"/>${snow?`<path d="M${cx} ${b-h}L${cx-w*.075} ${b-h*.735} ${cx-w*.03} ${b-h*.77} ${cx+w*.005} ${b-h*.7} ${cx+w*.04} ${b-h*.76} ${cx+w*.092} ${b-h*.75}Z" fill="#fff" opacity=".88"/>`:''}`;

/* ---- every week the meadow is somewhere else ---- */
const PLACES=[{n:'Pine Lake',t:'pine',l:'boat',far:'peaks'},{n:'Lighthouse Bay',t:'palm',l:'light',far:'isles',tint:'#2f7f9c'},{n:'the Red Mesas',s:.55,t:'cactus',l:'arch',far:'mesas',tint:'#c4553a'},{n:'Blossom Hills',t:'blossom',l:'mill',far:'hills',tint:'#b8609c'},{n:'the Lake of Domes',t:'palm',l:'domes',far:'hills',tint:'#c98a4a'},{n:'Birch Country',t:'birch',l:'boat',far:'peaks',tint:'#8a5a9c'}];
const TREE={pine,
  palm:(x,y,s,c)=>`<g transform="translate(${x},${y}) scale(${s*1.100})"><path d="M0 0Q5-18 2-34" stroke="${mix(c,'#5a3a3a',.4)}" stroke-width="3" fill="none"/>${[-95,-55,-12,28,68].map((a,i)=>`<path d="M2-34q10-8 21-1-11 0-21 1Z" fill="${mix(c,'#1f8a78',.28+i*.05)}" transform="rotate(${a} 2 -34)"/>`).join('')}</g>`,
  cactus:(x,y,s,c)=>`<g transform="translate(${x},${y}) scale(${s*.9})" stroke="${mix(c,'#1f7a68',.45)}" fill="none" stroke-linecap="round"><path d="M0 0V-30" stroke-width="8"/><path d="M-1-10h-10v-10M1-14h11v-9" stroke-width="5"/></g>`,
  blossom:(x,y,s,c)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0V-20M0-12l7-9M0-14l-7-8" stroke="#4a2c4a" stroke-width="3" fill="none"/><g fill="#f29cc4"><circle cx="-9" cy="-26" r="9"/><circle cx="9" cy="-26" r="9"/><circle cy="-33" r="11"/></g><g fill="#ffc9de"><circle cx="-5" cy="-34" r="5"/><circle cx="6" cy="-29" r="4"/><circle cx="-11" cy="-26" r="3"/></g></g>`,
  birch:(x,y,s)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0V-28" stroke="#efe6ee" stroke-width="3.500"/><path d="M-1.500-8h2M0-15h1.700" stroke="#4a3a55" stroke-width="1.300"/><path d="M0-48q14 12 9 24-9 8-18 0-5-12 9-24Z" fill="#ffb74a"/><path d="M0-48q14 12 9 24-4 4-9 4Z" fill="#e58b3b"/></g>`};
const MARK={
  boat:()=>`<g class="bob"><path d="M0-22V-2L-13-3Z" fill="#fff" opacity=".95"/><path d="M2-18V-2h9Z" fill="#ffd9c0"/><path d="M-13 0h26l-5 6H-8Z" fill="#5a3048"/></g>`,
  light:(id,lit)=>`<path d="M-34 6q34-20 68 0Z" fill="#3a2f58"/><path d="M-6-2L-4-44H4L6-2Z" fill="#fff"/><path d="M-5.300-14l.7-12h9.200l.7 12Z" fill="#e8574f"/><path d="M-5-44h10v-8H-5Z" fill="#ffd86b"/><path d="M-7-52h14L0-60Z" fill="#e8574f"/><path d="M4-48L92-66V-32Z" fill="#ffe9a0" opacity="${lit?.35:.16}"/>`,
  arch:()=>`<path d="M-46 8V-18q4-24 26-22 40-6 44 14 14 6 16 34H20q2-30-16-30-20 0-20 30Z" fill="#b5523f"/><path d="M24-26q14 6 16 34H20q2-18-6-26Z" fill="#8a3a3a"/>`,
  mill:()=>`<path d="M-30 6q30-16 60 0Z" fill="#6a4a7a"/><path d="M-9 0L-6-36H6L9 0Z" fill="#fff4ea"/><path d="M-8-35h16L0-47Z" fill="#b5485a"/><g transform="translate(0,-36)"><g class="spin">${[0,90,180,270].map(a=>`<path d="M-1 0V-27h7V-6Z" fill="#ffd9c0" transform="rotate(${a+20})"/>`).join('')}</g><circle r="2.500" fill="#5a3048"/></g>`,
  domes:(id,lit)=>{const b=`<path d="M-44 0V-16H44V0Z" fill="#fff6ea"/><path d="M-18-16V-28H18v12Z" fill="#fffdf6"/><path d="M-15-28q-7-14 15-29 22 15 15 29Z" fill="#ffcf6b"/><path d="M0-57q22 15 15 29H4q8-14-4-29Z" fill="#e0a040"/><path d="M0-57v-8" stroke="#e0a040" stroke-width="2"/>${[-37,37].map(x=>`<path d="M${x-6}-16q-3-7 6-14 9 7 6 14Z" fill="#ffcf6b"/>`).join('')}<g fill="${lit?'#ffb84d':'#b98a9c'}">${[-34,-22,-10,2,14,26].map(x=>`<path d="M${x} 0v-7q4-5 8 0v7Z"/>`).join('')}</g>`;return b+`<g transform="scale(1,-.55)" opacity=".28">${b}</g>`}
};
/* ---- the meadow: used full width as the hero and, smaller, as each day's print ---- */
let gid=0;
const scene=o=>{
  const {W,H,sky='gold',flowers=[],home=0,fire=0,seed=1,month=5,tap=false,wild=0,place=0,sunY=.5,rain=0,lanterns=0,k=1}=o;
  const P=PLACES[place],tn=(c,t)=>P.tint?mix(c,P.tint,t):c,S=SKY[sky].map((c,i)=>tn(c,sky=='night'?.05:.1)),id='g'+(++gid),r=rng(seed),gr=rng(seed+99),night=sky=='night'||sky=='m0',hz=H*.57,far=tn(mix(S[1],'#2f2560',.5),P.s||.32),midc=tn(mix(S[1],'#231d52',.68),(P.s||.36)*.55),near=mix('#1d3a48',S[1],.1),winter=month==12||month<3;
  const sunX=W*.7,sy=hz-(hz-H*.12)*sunY,warm=night?'#fffbe9':'#fff0c4';
  let s=`<defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="${S[0]}"/><stop offset=".55" stop-color="${S[1]}"/><stop offset="1" stop-color="${S[2]}"/></linearGradient><linearGradient id="${id}w" x2="0" y2="1"><stop stop-color="${S[2]}"/><stop offset="1" stop-color="${mix(S[0],S[1],.5)}"/></linearGradient><linearGradient id="${id}n" x2="0" y2="1"><stop stop-color="${near}"/><stop offset=".9" stop-color="${GROUND}"/></linearGradient><radialGradient id="${id}g"><stop stop-color="${warm}" stop-opacity=".75"/><stop offset="1" stop-color="${warm}" stop-opacity="0"/></radialGradient><radialGradient id="${id}r" gradientUnits="userSpaceOnUse" cx="${sunX}" cy="${sy}" r="${200*k}"><stop stop-color="${warm}"/><stop offset="1" stop-color="${warm}" stop-opacity="0"/></radialGradient><radialGradient id="${id}h"><stop stop-color="#ffcf6b" stop-opacity=".6"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${hz+H*.06}" fill="url(#${id}s)"/>`;
  if(night||sky=='gold'||sky=='dawn')for(let i=0;i<W/14;i++){const o=(night?.85:.35)*(.3+r()*.7);s+=`<circle cx="${(r()*W).toFixed(1)}" cy="${(r()*hz*.75).toFixed(1)}" r="${(.5+r()*1.100).toFixed(1)}" fill="#fff" opacity="${o.toFixed(2)}"/>`}
  if(o.aurora&&night)s+=[['#7dffc8',0],['#8fb8ff',.05]].map(([c,d])=>`<path class="drift" d="M0 ${H*(.26+d)}Q${W*.2} ${H*(.1+d)} ${W*.42} ${H*(.22+d)}T${W} ${H*(.12+d)}V${H*(.3+d)}Q${W*.75} ${H*(.3+d)} ${W*.5} ${H*(.42+d)}T0 ${H*(.42+d)}Z" fill="${c}" opacity=".2"/>`).join('');
  if(!rain){s+=`<circle cx="${sunX}" cy="${sy}" r="${88*k}" fill="url(#${id}g)"/>`;
    if(sky=='m4'||sky=='gold')s+=`<g opacity=".34" fill="url(#${id}r)">${Array.from({length:12},(_,i)=>`<path d="M${sunX} ${sy}l${-7*k} ${-190*k}h${14*k}Z" transform="rotate(${i*30+8} ${sunX} ${sy})"/>`).join('')}</g>`;
    s+=`<circle cx="${sunX}" cy="${sy}" r="${23*k}" fill="${warm}"/>`+(night?`<g fill="#cfc8e6" opacity=".6"><circle cx="${sunX-7*k}" cy="${sy-5*k}" r="${4.500*k}"/><circle cx="${sunX+6*k}" cy="${sy+6*k}" r="${3.200*k}"/><circle cx="${sunX+4*k}" cy="${sy-9*k}" r="${2*k}"/></g>`:'')}
  const cc=night?mix(S[1],'#ffffff',.12):mix(S[2],'#ffffff',.35);
  s+=`<g class="drift">${cloud(W*.42,H*.27,k*.9,cc)}${cloud(W*.93,H*.36,k*.6,cc,.5)}${cloud(W*.05,H*.41,k*.7,cc,.5)}${rain?cloud(W*.7,H*.17,k*1.500,'#5b5f86',.8):''}</g>`;
  for(let i=0;i<lanterns;i++){const x=W*(.3+r()*.62),y=H*(.12+r()*.3);s+=`<g transform="translate(${x},${y}) scale(${k})"><g class="bob"><circle r="17" fill="url(#${id}h)"/><path d="M-5-7h10l1.500 12h-13Z" fill="#ffd383"/><path d="M-3 5h6v2.500h-6Z" fill="#e58b3b"/></g></g>`}
  const mesa=(cx,w,h,c)=>`<path d="M${cx-w/2} ${hz+4}L${cx-w*.36} ${hz-h*.45} ${cx-w*.33} ${hz-h}H${cx+w*.31}L${cx+w*.36} ${hz-h*.4} ${cx+w/2} ${hz+4}Z" fill="${c}"/><path d="M${cx+w*.12} ${hz-h}H${cx+w*.31}L${cx+w*.36} ${hz-h*.4} ${cx+w/2} ${hz+4}H${cx+w*.18}Z" fill="#140f3a" opacity=".2"/><path d="M${cx-w*.345} ${hz-h*.72}H${cx+w*.33}" stroke="#fff" opacity=".12" stroke-width="${3*k}"/>`,f2=mix(far,S[1],.25);
  s+={peaks:()=>peakPath(W*.2,hz+4,Math.max(230*k,W*.3),H*.24,far,1)+peakPath(W*.47,hz+4,Math.max(200*k,W*.26),H*.17,f2,1),mesas:()=>mesa(W*.46,Math.max(150*k,W*.2),H*.13,f2)+mesa(W*.17,Math.max(200*k,W*.27),H*.21,far),hills:()=>`<path d="${ridge(W,hz-H*.1,H*.1,7,3,hz+10)}" fill="${f2}"/><path d="${ridge(W,hz-H*.05,H*.09,12,4,hz+10)}" fill="${far}"/>`,isles:()=>`<path d="M${-W*.05} ${hz+4}Q${W*.1} ${hz-H*.2} ${W*.3} ${hz+4}Z" fill="${far}"/><path d="M${W*.22} ${hz+4}Q${W*.34} ${hz-H*.1} ${W*.46} ${hz+4}Z" fill="${f2}"/>`}[P.far]()+`<path d="${ridge(W,hz-H*.035,H*.05,seed+3,5,hz+10)}" fill="${mix(far,midc,.4)}"/>`;
  s+=`<rect y="${hz}" width="${W}" height="${H*.2}" fill="url(#${id}w)"/><g stroke="${warm}" stroke-linecap="round" opacity=".5">${rain?'':[0,1,2,3,4].map(i=>`<path d="M${sunX-(20-i*2)*k} ${hz+(5+i*6)*k}h${(40-i*4-r()*8)*k}" stroke-width="${1.800*k}"/>`).join('')}</g>`;
  s+=`<g transform="translate(${W*.52},${hz+H*.045}) scale(${k})">${MARK[P.l](id,night||sky=='gold')}</g>`;
  const midY=hz+H*.12;
  s+=`<path d="M0 ${midY-H*.06}C${W*.16} ${midY-H*.075} ${W*.3} ${midY+H*.03} ${W*.5} ${midY+H*.035}S${W*.82} ${midY-H*.085} ${W} ${midY-H*.07}V${H}H0Z" fill="${midc}"/>`;
  const pc=mix(midc,'#0d1230',.35);[[.02,-.052,1],[.055,-.055,1.300],[.095,-.05,.9],[.13,-.045,1.100],[.7,-.03,.9],[.735,-.045,1.200],[.93,-.066,1.300],[.965,-.066,1],[.995,-.066,1.400]].forEach(([x,y,z])=>s+=TREE[P.t](W*x,midY+H*y+3,z*k,pc,winter));
  const hx=W*.835,hy=midY-H*.062;
  s+=`<g transform="translate(${hx},${hy+4}) scale(${k*1.250})">${home?`<circle cy="-10" r="42" fill="url(#${id}h)"/>`:''}<path d="M-15 1V-14H15V1Z" fill="#4a2f4e"/><path d="M-19-13L0-29 19-13Z" fill="#33203f"/><rect x="8" y="-29" width="5" height="10" fill="#33203f"/><rect x="-10" y="-10" width="7" height="7" fill="${home?'#ffd56b':'#6b5577'}"/><rect x="3" y="-11" width="7" height="12" fill="${home?'#ffb84d':'#5a4568'}"/>${home?`<g fill="#fff" opacity=".35" class="bob"><circle cx="12" cy="-36" r="3"/><circle cx="16" cy="-44" r="4"/></g>`:''}</g>`;
  s+=`<path d="M0 ${H*.755}C${W*.25} ${H*.7} ${W*.45} ${H*.8} ${W*.65} ${H*.775}S${W*.9} ${H*.735} ${W} ${H*.75}V${H}H0Z" fill="url(#${id}n)"/>`;
  s+=`<g stroke="${mix(near,'#7fc0a0',.35)}" stroke-width="${1.500*k}" fill="none" stroke-linecap="round" opacity=".55">${Array.from({length:Math.round(W/26)},()=>{const x=gr()*W,y=H*(.82+gr()*.15);return`<path d="M${x.toFixed()} ${y.toFixed()}l${-4*k}${-7*k}m${4*k} ${7*k}v${-10*k}m0 ${10*k}l${4*k}${-7*k}"/>`}).join('')}</g>`;
  const wr=rng(77),wv=Math.min(wild,220),WC=Object.values(AREAS).map(a=>a.c);let ws='';for(let i=0;i<220;i++){const x=W*wr(),t=wr(),a=wr();if(i>=wv)continue;const y=H*(.79+t*.19),z=k*(1.500+t*1.500);ws+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}v${(z*3.500).toFixed(1)}" stroke="#4c9a78" stroke-width="${k}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${z.toFixed(1)}" fill="${WC[a*8|0]}"/>`}s+=`<g opacity=".8">${ws}</g>`;
  if(fire)s+=`<g transform="translate(${W*.62},${H*.835}) scale(${k})"><circle r="46" cy="-8" fill="url(#${id}h)"/><path d="M-46 4L-26-28-6 4Z" fill="#c9566a"/><path d="M-26-28L-6 4h-9l-11-20Z" fill="#8f3a58"/><path d="M8 4l16-4M8 0l16 4" stroke="#7a4a3a" stroke-width="3" stroke-linecap="round"/><g class="flick"><path d="M16 0q-9-5-3-13 1 4 3 4 0-7 5-11 0 7 4 10 3 7-3 10Z" fill="#ff9a4a"/><path d="M17 0q-4-4 1-9 5 5 2 9Z" fill="#ffe07a"/></g></g>`;
  const n=flowers.length,two=n>1&&W/n<74*k;
  flowers.map((f,i)=>({f,i,b:two&&i%2})).sort((a,b)=>b.b-a.b).forEach(({f,i,b})=>{
    const x=W*(i+.5)/n+(gr()-.5)*10*k,y=H*(b?.862:.95)-(two?0:(i%2)*H*.035);
    s+=`<g ${tap?`class="fw" data-act="habit" data-id="${f.id}" role="button" tabindex="0" aria-label="${f.label}"`:''} transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${k*(b?.9:1.080)})">${tap?`<rect x="-24" y="-88" width="48" height="96" fill="transparent"/>`:''}<ellipse rx="13" ry="3" cy="1" fill="#0a1626" opacity=".35"/>${flower(f.area,f.stage,f.h||62,(i%3)-1)}</g>`});
  if(rain)s+=`<g stroke="#cfd6ff" stroke-width="${1.300*k}" opacity=".45" stroke-linecap="round">${Array.from({length:46},()=>{const x=r()*W,y=r()*H*.9;return`<path d="M${x.toFixed()} ${y.toFixed()}l${-4*k} ${14*k}"/>`}).join('')}</g>`;
  const pt=winter?'#ffffff':month<6?'#ffc4dc':month<9?'#ffe489':'#ff9d5c';
  s+=`<g fill="${pt}">${Array.from({length:tap?16:9},(_,i)=>`<circle class="${tap?'fall':''}" style="animation-delay:-${(r()*14).toFixed(1)}s" cx="${(r()*W).toFixed()}" cy="${(H*(.15+r()*.75)).toFixed()}" r="${((winter?1.700:1.900)*k*(.7+r()*.7)).toFixed(1)}" opacity="${winter?.75:.8}"/>`).join('')}</g>`;
  return`<svg class="scene" viewBox="0 0 ${W} ${H}" ${tap?`width="${W}" height="${H}"`:''} role="${tap?'group':'img'}" aria-label="${o.label||'Your meadow'}">${s}</svg>`;
};
