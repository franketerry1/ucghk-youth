{
const $=i=>document.getElementById(i),all=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mem={},store={get(k,d){try{const v=localStorage.getItem('y-'+k);if(v!=null)return JSON.parse(v)}catch(e){}return k in mem?mem[k]:d},set(k,v){mem[k]=v;try{localStorage.setItem('y-'+k,JSON.stringify(v))}catch(e){}}};
const obj=k=>{const v=store.get(k,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- pictures ---------- */
$('art-dawn').innerHTML=Art.morning();$('art-dusk').innerHTML=Art.dusk();$('door-teens').innerHTML=Art.dusk().replace(/id="dk"/,'id="dk2"').replace('url(#dk)','url(#dk2)').replace('viewBox="0 0 1440 900"','viewBox="470 560 520 300"');
$('door-kids').innerHTML=Art.sticker('lion');$('herd').innerHTML=Art.herd();
$('orbs').innerHTML=Art.sticker('sun')+Art.sticker('moon');
$('hello').textContent=[...new Set(CITIES.map(c=>c[4]))].filter(h=>!/^(Hello|Helo)$/.test(h)).filter((h,i)=>[0,1,3,4,6,7,10,12].includes(i)).join('  ·  ');
$('f-main').href=MAIN;$('course').href=MAIN+'course/lesson-01.html';

/* ---------- the sun ---------- */
const R=Math.PI/180,DAY=864e5;
function alt(lat,lon,t){const d=t/DAY-10957.5,g=(357.529+.98560028*d)*R,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R;
 const dec=Math.asin(Math.sin(e)*Math.sin(L)),ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),h=(280.46062+360.98564737*d+lon)*R-ra;
 return Math.asin(Math.sin(lat*R)*Math.sin(dec)+Math.cos(lat*R)*Math.cos(dec)*Math.cos(h))/R}
// sunset of a calendar day (given as its midnight in world time) at a place
function sunset(day,lat,lon){let a=day+(12-lon/15)*36e5,b=a+11*36e5;for(let i=0;i<26;i++){const m=(a+b)/2;alt(lat,lon,m)>-.833?a=m:b=m}return Math.round(a/6e4)*6e4}
const F=(t,tz,o)=>new Intl.DateTimeFormat('en-GB',{timeZone:tz,...o}).format(t);
const clock=(t,tz)=>new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'numeric',minute:'2-digit'}).format(t).toLowerCase().replace(/\u202f/g,' ');
const D=s=>Date.parse(s+'T00:00:00Z');
const today=tz=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(Date.now()).map(x=>[x.type,x.value]));return D(`${p.year}-${p.month}-${p.day}`)};
let city=CITIES.find(c=>c[0]===store.get('city','Hong Kong'))||CITIES.find(c=>c[0]==='Hong Kong');
function sabbath(c){const[,la,lo,tz]=c,t=today(tz),dow=new Date(t).getUTCDay();let fri=t+((5-dow+7)%7)*DAY;if(dow===6)fri=t-DAY;let a=sunset(fri,la,lo),b=sunset(fri+DAY,la,lo);
 if(Date.now()>b){fri+=7*DAY;a=sunset(fri,la,lo);b=sunset(fri+DAY,la,lo)}return{fri,a,b,now:Date.now()>=a}}

const names=CITIES.map(c=>c[0]).sort().map(n=>`<option>${n}</option>`).join('');
for(const i of['city','city2']){$(i).innerHTML=names;$(i).value=city[0];$(i).onchange=e=>{city=CITIES.find(c=>c[0]===e.target.value);store.set('city',city[0]);$('city').value=$('city2').value=city[0];stop();drawSab();drawNext();drawDays()}}

/* ---------- the map of Friday's sunset ---------- */
const cv=$('map'),cx=cv.getContext('2d'),dots=[];
LAND.forEach((h,r)=>{const b=BigInt('0x'+h).toString(2).padStart(91,'0');for(let i=0;i<91;i++)if(b[i]==='1')dots.push([60+i,52-r])});
let T0=0,playing=0;const span=10*36e5;
const tone=a=>a>18?'#FFE9AE':a>5?'#FFC93C':a>-.8?'#FF9466':a>-7?'#C9527C':'#3F5A95';
function drawMap(){const w=cv.clientWidth;if(!w)return;const k=Math.min(devicePixelRatio||1,2),h=w*66/91;if(cv.width!==Math.round(w*k)){cv.width=Math.round(w*k);cv.height=Math.round(h*k)}
 cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,w,h);const u=w/91,t=T0+$('map-t').value/1000*span;
 for(const[lo,la]of dots){cx.fillStyle=tone(alt(la,lo,t));cx.beginPath();cx.arc((lo-59.5)*u,(52.5-la)*u,u*.39,0,7);cx.fill()}
 for(const c of CITIES){const x=(c[2]-59.5)*u,y=(52.5-c[1])*u,me=c===city;cx.beginPath();cx.arc(x,y,me?Math.max(7,u):Math.max(2.6,u*.42),0,7);cx.fillStyle=me?'#F2523D':'#fff';cx.fill();cx.lineWidth=me?3:1.4;cx.strokeStyle=me?'#fff':'#0F2347';cx.stroke()}
 const x=(city[2]-59.5)*u,y=(52.5-city[1])*u,fs=Math.max(15,w/42);cx.font=`600 ${fs}px Fredoka,"Noto Sans",sans-serif`;const s=city[0]+'  '+city[4],tw=cx.measureText(s).width+22,left=x+tw+18>w,bx=left?Math.max(2,x-tw-14):x+14,by=Math.max(2,y-fs*.9);
 cx.fillStyle='#fff';cx.beginPath();cx.roundRect(bx,by,tw,fs*1.8,fs*.9);cx.fill();cx.fillStyle='#14203A';cx.textBaseline='middle';cx.fillText(s,bx+11,by+fs*.94);
 const n=CITIES.filter(c=>sunset(T0-6*36e5,c[1],c[2])<=t).length;$('map-o').textContent=clock(t,city[3])+', Fri';cv.setAttribute('aria-label',`Map of Asia at ${clock(t,city[3])} on Friday in ${city[0]}. The sun has set in ${n} of ${CITIES.length} cities.`)}
const ic=p=>`<svg viewBox="0 0 24 24" fill="currentColor"><path d="${p}"/></svg>`,icon=()=>{$('map-play').innerHTML=playing?ic('M6 4h4v16H6zM14 4h4v16h-4z'):ic('M7 4l14 8-14 8z');$('map-play').setAttribute('aria-label',playing?'Pause':'Play the sunset')};
function stop(){cancelAnimationFrame(playing);playing=0;icon()}
$('map-play').onclick=()=>{if(playing)return stop();const s=$('map-t');if(+s.value>=990)s.value=0;let last=performance.now();// the slider moves in whole steps, so the exact place is kept here
 let pos=+s.value;const step=n=>{pos+=Math.max(0,n-last)/14;last=n;s.value=pos;drawMap();if(pos>=1000)return stop();playing=requestAnimationFrame(step)};playing=requestAnimationFrame(step);icon()};
$('map-t').oninput=()=>{stop();drawMap()};
function drawSab(){const s=sabbath(city),tz=city[3];T0=s.fri+6*36e5;$('map-t').value=(s.a-T0)/span*1000;
 $('sab-when').textContent=s.now?'It is the Sabbath now':`${clock(s.a,tz)} on ${F(s.a,tz,{weekday:'long',day:'numeric',month:'long'})}`;
 $('sab-more').textContent=s.now?`It ends at sunset on ${F(s.b,tz,{weekday:'long'})}, ${clock(s.b,tz)} in ${city[0]}.`:`Sunset in ${city[0]}. The Sabbath ends on Saturday at ${clock(s.b,tz)}.`;drawMap()}
new ResizeObserver(drawMap).observe(cv);icon();

/* ---------- Holy Days ---------- */
const mkey=n=>/^First.*Unleavened/.test(n)?'Unleavened Bread':n,eve=d=>sunset(D(d)-DAY,city[1],city[2]);
const len=n=>n==='Feast of Tabernacles'?7:1;
function drawNext(){const t=Date.now(),h=HOLY.find(h=>sunset(D(h[0])+(len(h[1])-1)*DAY,city[1],city[2])>t);const b=$('nx-name').closest('section');b.hidden=!h;if(!h)return;const s=eve(h[0]),n=Math.round((D(h[0])-DAY-today(city[3]))/DAY);
 $('nx-name').textContent=s<=t?h[1]+' is here':n<1?h[1]+' begins tonight':n===1?h[1]+' begins tomorrow':`${h[1]} is ${n} days away`;$('nx-when').textContent=`${MEANING[mkey(h[1])][1]} ${s<=t?'It began':'It begins'} at sunset on ${F(s,city[3],{weekday:'long',day:'numeric',month:'long'})}.`}
const years=[...new Set(HOLY.map(h=>h[0].slice(0,4)))];let yr=years.find(y=>HOLY.some(h=>h[0].startsWith(y)&&D(h[0])+7*DAY>Date.now()))||years.at(-1),who=store.get('who','k');
$('yr').innerHTML=years.map(y=>`<button data-y="${y}">${y}</button>`).join('');
$('yr').onclick=e=>{const y=e.target.dataset.y;if(y){yr=y;drawDays()}};$('who').onclick=e=>{const w=e.target.dataset.w;if(w){who=w;store.set('who',w);drawDays()}};
function drawDays(){all('#yr button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.y===yr));all('#who button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===who));
 $('day-list').innerHTML=HOLY.filter(h=>h[0].startsWith(yr)).map(([d,n])=>{const m=MEANING[mkey(n)],t=D(d),o=x=>F(x,'UTC',{weekday:'long',day:'numeric',month:'long'}),past=t+(len(n))*DAY<today(city[3]),s=eve(d);
 return`<article class="day${past?' past':''}"><div class="d${/FFC93C|F08A32|FF7A59/.test(m[0])?' dark':''}" style="background:${m[0]}">${F(t,'UTC',{day:'numeric'})}<small>${F(t,'UTC',{month:'short'})}</small></div><div><h2>${n}</h2><p class="m">${o(t)}${len(n)>1?' to '+o(t+6*DAY):''}<br>${n==='Passover'?'Kept on the evening it begins: ':'Begins at sunset, '}${F(s,city[3],{weekday:'short',day:'numeric',month:'short'})}, ${clock(s,city[3])} in ${city[0]}</p></div><div><p>${who==='k'?m[1]:m[3]}</p><p class="${who==='k'?'do':'m'}">${who==='k'?m[2]:'Read '+m[4]}</p>${who==='k'&&HOLYPIC[n]?`<a class="pic1" href="#color-${HOLYPIC[n]}">Color the picture</a>`:''}</div></article>`}).join('')}
const dl=window.claude?.use?window.claude.use('downloads').catch(()=>null):null;
async function save(name,blob){if(!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);return'Saved. Look in your downloads.'}
 const d=await Promise.race([dl,new Promise(r=>setTimeout(()=>r(null),5e3))]);if(!d)return'This preview cannot save files. The live site can.';try{await d.save({filename:name,data:blob});return'Saved. Look in your downloads.'}catch(e){return e&&e.code==='declined'?'Not saved.':'That did not save. Try once more.'}}
$('ics').onclick=async()=>{try{const t=await(await fetch('holy-days.ics')).text();$('ics-say').textContent=await save('holy-days.ics',new Blob([t],{type:'text/calendar'}))+' Open the file to add the days.'}catch(e){$('ics-say').textContent='The calendar file could not be opened. Check your connection.'}};

/* ---------- stars ---------- */
let PAGES=[];const starIds=()=>[...forKids().map(p=>'c:'+p.id),...STORIES.map(s=>'s:'+s.id),...VERSES.map((v,i)=>'v:'+i),'g:match','g:quiz'];
const got=()=>{const g=store.get('stars',[]);return Array.isArray(g)?g:[]};
function drawStars(fresh){const g=got(),L=starIds(),n=L.filter(i=>g.includes(i)).length;$('sky-n').textContent=n===L.length?'Every star is shining!':n?`${n} of ${L.length} stars are shining`:`Finish something to light a star`;
 $('stars').innerHTML=L.map((id,i)=>`<svg viewBox="0 0 24 24" class="${i<n?'got':''}${fresh&&i===n-1?' pop':''}"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z"/></svg>`).join('')}
function award(id){const g=got();if(g.includes(id))return false;store.set('stars',[...g,id]);drawStars(true);return true}
$('jump').innerHTML=[['k-color','flower','Color'],['k-story','lamb','Stories'],['k-games','fish','Games'],['k-quiz','sun','Quiz']].map(([h,s,t])=>`<a href="#${h}">${Art.sticker(s)}${t}</a>`).join('');

/* ---------- coloring ---------- */
const PAL=[['Red','#F2523D'],['Orange','#F08A32'],['Yellow','#FFC93C'],['Light yellow','#FFF0A8'],['Lime','#B5DB5A'],['Green','#5FAE4B'],['Dark green','#2F7C4B'],['Turquoise','#3FB6A8'],['Pale blue','#A9E1F8'],['Blue','#48A9E6'],['Dark blue','#24519E'],['Purple','#7A5AE0'],['Lilac','#C4AEF5'],['Pink','#FF9FC0'],['Deep pink','#E8508A'],['Peach','#FFC7A8'],['Light brown','#D9A074'],['Brown','#9A5F36'],['Dark brown','#5A3A2A'],['Gray','#9AA9BD'],['Black','#2A2A33']];
const cleanSvg=t=>{const d=new DOMParser().parseFromString(t,'image/svg+xml'),s=d.documentElement;if(s.nodeName!=='svg')throw 0;all('script,foreignObject,style,image,use,a',s).forEach(e=>e.remove());all('*',s).forEach(e=>[...e.attributes].forEach(a=>/^on|href/i.test(a.name)&&e.removeAttribute(a.name)));const v=document.importNode(s,true);
 [...v.querySelector('g').children].forEach((e,i)=>{if(!e.getAttribute('fill'))e.dataset.i=i});return v};
const svgOf={},getSvg=p=>svgOf[p.id]??=fetch('coloring/'+(p.file||p.id+'.svg')).then(r=>r.ok?r.text():Promise.reject()).then(cleanSvg);
const paint=(svg,w)=>{all('[data-i]',svg).forEach(e=>{const c=w.f?.[e.dataset.i];/^#[0-9a-f]{6}$/i.test(c||'')?e.setAttribute('fill',c):e.removeAttribute('fill')});
 let g=svg.querySelector('.cray');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','cray');g.setAttribute('fill','none');g.setAttribute('stroke-linecap','round');g.setAttribute('stroke-linejoin','round');g.setAttribute('style','mix-blend-mode:multiply');svg.append(g)}
 g.replaceChildren(...(w.s||[]).map(line));return svg};
const line=([c,d])=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);p.setAttribute('stroke',c);p.setAttribute('stroke-width',13);p.setAttribute('opacity','.85');return p};
const work=id=>{const w=store.get('col-'+id,null);return w&&w.f?w:{f:{},s:[]}},begun=w=>Object.keys(w.f).length+w.s.length;
let set='',shownN=8,ready;const SETNOTE={'Creation':'Seven days, seven pictures.','God’s Holy Days':'Passover and the seven Holy Days, in the order they come each year.','The Ten Commandments':'The story of how God gave His ten good rules, and why they matter.','Why God Made You':'Eight pictures about the wonderful plan God has for you.','The Incredible Human Potential':'Why you were born, and what God has in mind for you.','God and His Kingdom':'Who made it all, what God is like, and the good news Jesus brought.','Living God’s Way':'The commandments, the Sabbath, faith and the Church, in everyday life.','Who Made Everything?':'Clocks, chicks, bread and birds all help us see that God is real.','Does God Exist?':'Eight good reasons to look around you and think it through.','Your Future':'Goals worth having, and the world God has promised.'};
// one set at a time, and never more than eight pictures until the child asks for more (a ninth is shown too, as three rows of three)
const inSet=()=>PAGES.filter(p=>p.set===set),forKids=()=>PAGES.filter(p=>p.age!=='teens'),forTeens=()=>PAGES.filter(p=>p.age==='teens');
const tile=p=>`<a href="#color-${esc(p.id)}"><div class="pg"></div><small>${esc(p.label||p.set)}</small><span class="${got().includes('c:'+p.id)?'done':''}">${esc(p.title)}</span></a>`;
// each picture shows the young person's own coloring once begun, and the finished example until then
const fillTiles=(box,L)=>Promise.all(L.map(async(p,i)=>{try{const s=(await getSvg(p)).cloneNode(true),w=work(p.id);paint(s,begun(w)?w:{f:p.colors||{}});box.children[i].firstChild.replaceChildren(s)}catch(e){}}));
// a button for each set, used on both pages
const drawChips=(box,sets,on,pick)=>{box.hidden=sets.length<2;box.innerHTML=sets.map((s,i)=>`<button class="chip" data-i="${i}" aria-pressed="${s===on}">${esc(s)}<small>${PAGES.filter(p=>p.set===s).length} pictures</small></button>`).join('');box.onclick=e=>{const c=e.target.closest('.chip');if(!c)return;const i=+c.dataset.i;pick(sets[i]);box.children[i]?.focus()}};
let tset='';const inTeenSet=()=>forTeens().filter(p=>p.set===tset);
function drawTeenSheets(){const sets=[...new Set(forTeens().map(p=>p.set))];$('t-color').hidden=!sets.length;if(!sets.includes(tset)){const k=store.get('tset','');tset=sets.includes(k)?k:sets[0]}
 drawChips($('tc-sets'),sets,tset,s=>{tset=s;store.set('tset',s);drawTeenSheets();$('tc-say').textContent=''});
 const L=inTeenSet();$('tc-note').textContent=SETNOTE[tset]||'';$('tc-sheets').classList.toggle('nine',L.length===9);$('tc-sheets').innerHTML=L.map(tile).join('');$('tc-print').textContent=`Print all ${L.length}`;$('tc-pdf').textContent=`Get all ${L.length} as a PDF`;return fillTiles($('tc-sheets'),L)}
async function drawSheets(){const sets=[...new Set(forKids().map(p=>p.set))];if(!sets.includes(set)){const k=store.get('set','');set=sets.includes(k)?k:sets[0]}
 drawChips($('sets'),sets,set,s=>{set=s;shownN=8;store.set('set',set);drawSheets();$('all-say').textContent=''});
 const A=inSet(),L=A.slice(0,A.length-shownN===1?A.length:shownN),room=8-L.length;$('set-note').textContent=SETNOTE[set]||'';$('more').hidden=A.length===L.length;$('sheets').classList.toggle('nine',L.length===9);$('all-print').textContent=`Print all ${A.length}`;$('all-pdf').textContent=`Get all ${A.length} as a PDF`;
 $('sheets').innerHTML=L.map(tile).join('')+(room>0?`<div class="more"><div class="pg">${Art.sticker('raincloud')}</div><small style="display:block;margin-top:10px">Coming soon</small><b style="font:600 21px var(--fun)">More pictures to color</b></div>`:'');
 await fillTiles($('sheets'),L)}
$('more').onclick=()=>{const n=shownN;shownN+=8;drawSheets();$('sheets').children[n]?.focus()};
let pg=null,wk=null,hist=[],mode='fill',ink=PAL[2][1],svg=null,stroke=null;
$('pal').innerHTML=PAL.map(([n,c])=>`<button aria-label="${n}" title="${n}" data-c="${c}" style="background:${c}" aria-pressed="${c===ink}"></button>`).join('');
const setMode=m=>{mode=m;all('#seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));$('paper').classList.toggle('cr',m==='cray')};
$('pal').onclick=e=>{const c=e.target.dataset.c;if(!c)return;ink=c;all('#pal button').forEach(b=>b.setAttribute('aria-pressed',b===e.target));if(mode==='rub')setMode('fill')};$('seg').onclick=e=>e.target.dataset.m&&setMode(e.target.dataset.m);
const keep=()=>{hist.push(JSON.stringify(wk));if(hist.length>60)hist.shift()};
function saved(){store.set('col-'+pg.id,wk);const need=Math.min(8,Math.ceil(all('[data-i]',svg).length*.3));if(Object.keys(wk.f).length+Math.floor(wk.s.length/2)>=need&&pg.age!=='teens'&&award('c:'+pg.id))$('co-say').textContent='Beautiful! You lit a star in your sky.'}
let zoom=1;const setZoom=z=>{const P=$('paper');if(!svg)return;z=Math.max(1,Math.min(3,z));const cx=(P.scrollLeft+P.clientWidth/2)/P.scrollWidth,cy=(P.scrollTop+P.clientHeight/2)/P.scrollHeight;if(zoom===1&&z>1){const b=svg.getBoundingClientRect();P.style.height=P.offsetHeight+'px';P.dataset.w=Math.max(b.width,P.clientWidth-28)}zoom=z;P.classList.toggle('zoomed',z>1);if(z>1){svg.style.width=P.dataset.w*z+'px';P.scrollLeft=cx*P.scrollWidth-P.clientWidth/2;P.scrollTop=cy*P.scrollHeight-P.clientHeight/2}else{svg.style.width=P.style.height=''}$('z-in').disabled=z===3;$('z-out').disabled=z===1};
$('z-in').onclick=()=>setZoom(zoom+.75);$('z-out').onclick=()=>setZoom(zoom-.75);addEventListener('resize',()=>zoom>1&&innerWidth!==lastW&&setZoom(1)||(lastW=innerWidth));let lastW=innerWidth;
async function openColor(id){await ready;setZoom(1);pg=PAGES.find(p=>p.id===id);if(!pg){location.hash='kids';return}wk=work(id);hist=[];$('co-t').textContent=pg.title;$('co-story').textContent=pg.story||'';$('co-v').textContent=pg.verse?`“${pg.verse.replace(/“/g,'‘').replace(/”/g,'’')}” ${pg.ref}`:'';const teen=pg.age==='teens',S0=PAGES.filter(p=>p.set===pg.set);$('co-back').href=teen?'#t-color':'#kids';if(teen)tset=pg.set;else{set=pg.set;shownN=Math.max(8,Math.ceil((S0.indexOf(pg)+1)/8)*8)}{const S=S0,n=S[(S.indexOf(pg)+1)%S.length];$('co-next').href='#color-'+n.id;$('co-next').hidden=S.length<2;$('co-next').querySelector('span').textContent=n.title}$('co-say').textContent='';$('paper').textContent='';
 try{svg=(await getSvg(pg)).cloneNode(true)}catch(e){$('paper').textContent='This picture could not be opened. Check your connection and try again.';return}paint(svg,wk);$('paper').replaceChildren(svg);setZoom(1)}
const at=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return p.x.toFixed(1)+','+p.y.toFixed(1)};
$('paper').onclick=e=>{const i=e.target.dataset?.i;if(i==null||mode==='cray'||!svg)return;const v=mode==='rub'?undefined:ink;if(wk.f[i]===v&&!(mode==='rub'&&wk.s.length))return;keep();if(v)wk.f[i]=v;else{delete wk.f[i];
  // rubbing out also takes away crayon lines that pass under the finger
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());wk.s=wk.s.filter(s=>!(s[1].match(/-?[\d.]+,-?[\d.]+/g)||[]).some(q=>{const[x,y]=q.split(',');return Math.hypot(x-p.x,y-p.y)<16}))}paint(svg,wk);saved()};
// a pencil always wins over a resting hand, and a second finger (to pinch or move) never leaves a mark
let penAt=-1e9;const drop=()=>{if(!stroke)return;stroke.el.remove();stroke=null;hist.pop()};
$('paper').onpointerdown=e=>{if(mode!=='cray'||!svg||!svg.contains(e.target))return;if(e.pointerType==='pen'){if(stroke&&stroke.type!=='pen')drop();penAt=e.timeStamp}else if(e.pointerType==='touch'&&e.timeStamp-penAt<1500)return;
 if(stroke){if(stroke.type==='touch'&&e.pointerType==='touch'&&stroke.n<12)drop();return}
 if(e.button>0)return;e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch(x){}keep();const p=at(e);stroke=[ink,`M${p}L${p}`];stroke.el=line(stroke);stroke.id=e.pointerId;stroke.type=e.pointerType;stroke.n=0;svg.querySelector('.cray').append(stroke.el)};
$('paper').onpointermove=e=>{if(!stroke||e.pointerId!==stroke.id)return;if(stroke.type==='pen')penAt=e.timeStamp;const L=e.getCoalescedEvents?.()||[];for(const q of L.length?L:[e]){stroke[1]+='L'+at(q);stroke.n++}stroke.el.setAttribute('d',stroke[1])};
$('paper').onpointerup=e=>{if(!stroke||e.pointerId!==stroke.id)return;wk.s.push([stroke[0],stroke[1]]);if(wk.s.length>400)wk.s.shift();stroke=null;saved()};
$('paper').onpointercancel=e=>{if(stroke&&e.pointerId===stroke.id)drop()};
$('co-undo').onclick=()=>{if(hist.length&&svg){wk=JSON.parse(hist.pop());paint(svg,wk);store.set('col-'+pg.id,wk)}};
$('co-clear').onclick=()=>{if(begun(wk)&&svg){keep();wk={f:{},s:[]};paint(svg,wk);store.set('col-'+pg.id,wk);$('co-say').textContent='A clean page. Tap Undo if you want the old one back.'}};
function wrapText(c,t,x,y,w,lh){let l='';for(const s of t.split(' ')){if(l&&c.measureText(l+' '+s).width>w){c.fillText(l,x,y);y+=lh;l=s}else l=l?l+' '+s:s}c.fillText(l,x,y);return y+lh}
// an A4 page built around the scripture: words to color in the picture, the whole verse, then a line to trace or to write on
const TASK=p=>p.age==='teens'?'What does this verse mean to you?':'Trace the words:';
function keyPage(x,p,im,B){const f=(z,w=600)=>x.font=`${w} ${z}px Fredoka,sans-serif`;let z=46;do f(z);while(x.measureText(p.title).width>640&&(z-=2)>24);x.fillText(p.title,80,112);f(28);x.textAlign='right';x.fillText('Name',830,112);x.fillRect(845,114,315,3);x.textAlign='center';
 // measure the words first, so the picture gets all the room that is left
 const v=`“${p.verse.replace(/“/g,'‘').replace(/”/g,'’')}”`,vz=v.length>210?32:v.length>140?36:42,n=(t,w)=>{let l='',k=1;for(const s of t.split(' ')){if(l&&x.measureText(l+' '+s).width>w){k++;l=s}else l=l?l+' '+s:s}return k};f(vz);const vh=n(v,1060)*vz*1.28;f(27,500);const sh=n(p.story||'',1040)*35,teen=p.age==='teens',h=Math.min(1080*B.height/B.width,1690-150-vh-sh-(teen?270:235)),w=h*B.width/B.height;
 x.drawImage(im,620-w/2,146,w,h);let y=146+h+vz+26;f(vz);y=wrapText(x,v,620,y,1060,vz*1.28);f(32);x.fillText(p.ref,620,y+2);y+=54;f(27,500);y=wrapText(x,p.story||'',620,y,1040,35)+18;
 f(25);x.textAlign='left';x.fillText(TASK(p),80,y);if(teen){x.fillRect(80,y+58,1080,2);x.fillRect(80,y+116,1080,2)}else{let t=64;do f(t,500);while(x.measureText(p.key).width>1060&&(t-=2)>24);x.textAlign='center';x.fillStyle='#b9bec9';x.fillText(p.key,620,y+76);x.fillStyle='#1a1a1a';x.fillRect(80,y+92,1080,2)}}
// draw one picture with its title and verse: as a keepsake image, or as an A4 sheet with a line for a name
async function drawPage(p,w,a4){const s=paint((await getSvg(p)).cloneNode(true),w);const B=s.viewBox.baseVal;s.setAttribute('width',1080);s.setAttribute('height',Math.round(1080*B.height/B.width));const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s));await im.decode();await Promise.all(['600 60px Fredoka','500 38px Fredoka'].map(f=>document.fonts.load(f)));
 const k=a4?4/3:1,H=a4?1754:1500,top=a4?120:0,c=document.createElement('canvas');c.width=Math.round(1240*k);c.height=Math.round(H*k);const x=c.getContext('2d');x.scale(k,k);x.fillStyle='#fff';x.fillRect(0,0,1240,H);x.fillStyle='#1a1a1a';
 if(a4&&!p.key){x.font='600 30px Fredoka,sans-serif';x.fillText(p.label||'',80,110);x.textAlign='right';x.fillText('Name',800,110);x.fillRect(815,112,345,3)}
 if(a4&&p.key)return keyPage(x,p,im,B),c;
 x.textAlign='center';let z=84;do x.font=`600 ${z}px Fredoka,sans-serif`;while(x.measureText(p.title).width>1080&&(z-=4)>30);x.fillText(p.title,620,130+top);{const w=Math.min(1080,990*B.width/B.height);x.drawImage(im,620-w/2,180+top,w,990)}let y=1246+top;if(a4&&p.story){x.font='600 32px Fredoka,sans-serif';y=wrapText(x,p.story,620,y-8,1080,41)+14}{const f=a4&&p.story?31:p.verse?.length>150?33:38;x.font=`500 ${f}px Fredoka,sans-serif`;y=wrapText(x,p.verse||'',620,y,1060,f*1.3)}x.font='600 28px Fredoka,sans-serif';x.fillText(p.ref||'',620,y+4);return c}
const blobOf=(c,type,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('no picture')),type,q));
// a small PDF: one full-page picture on each A4 page, so it prints the same from any phone or shop
async function pdfOf(pages){const E=new TextEncoder(),out=[],pos=[];let n=0;const put=b=>{b=typeof b==='string'?E.encode(b):b;out.push(b);n+=b.length},obj=(i,...b)=>{pos[i]=n;put(i+' 0 obj\n');b.forEach(put);put('\nendobj\n')};put('%PDF-1.4\n');
 obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((p,i)=>3+i*3+' 0 R').join(' ')}]>>`);
 for(let i=0;i<pages.length;i++){const c=await drawPage(...pages[i],true),d=new Uint8Array(await(await blobOf(c,'image/jpeg',.9)).arrayBuffer()),a=3+i*3,q='q 595 0 0 842 0 0 cm /I Do Q';
  obj(a,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${a+1} 0 R>>>>/Contents ${a+2} 0 R>>`);obj(a+1,`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${d.length}>>stream\n`,d,'\nendstream');obj(a+2,`<</Length ${q.length}>>stream\n${q}\nendstream`);c.width=c.height=0}
 const x=n;put(`xref\n0 ${pos.length}\n0000000000 65535 f \n`+pos.slice(1).map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${pos.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
// on a phone or iPad the share sheet can put a picture in Photos, send it to family, or print it
async function hand(name,blob){if(!window.claude&&matchMedia('(pointer:coarse)').matches){const f=new File([blob],name,{type:blob.type});if(navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return'Done.'}catch(e){if(e.name==='AbortError')return'Not saved.'}}return save(name,blob)}
const blank={f:{},s:[]};let busy=false;
async function make(say,fn){if(busy)return;busy=true;say.textContent='Getting it ready…';try{say.textContent=await fn()}catch(e){say.textContent='That did not work. Try once more.'}busy=false}
$('co-save').onclick=()=>svg&&make($('co-say'),async()=>hand(pg.id+'.png',await blobOf(await drawPage(pg,wk),'image/png')));
async function printPages(L){const s=await Promise.all(L.map(async([p,w])=>paint((await getSvg(p)).cloneNode(true),w)));$('sheet').innerHTML=L.map(([p])=>p.key?`<section class="key"><div class="r"><h1>${esc(p.title)}</h1><span>Name ________________</span></div><div class="p"></div><p class="kv">“${esc(p.verse.replace(/“/g,'‘').replace(/”/g,'’'))}”<br><small>${esc(p.ref)}</small></p><p class="st">${esc(p.story||'')}</p><div class="task">${TASK(p)}</div>${p.age==='teens'?'<div class="ln"></div><div class="ln"></div>':`<div class="tr" style="font-size:${Math.min(34,960/p.key.length).toFixed(1)}pt">${esc(p.key)}</div>`}</section>`:`<section><div class="r"><span>${esc(p.label||'')}</span><span>Name ______________________</span></div><h1>${esc(p.title)}</h1><div class="p"></div>${p.story?`<p class="st">${esc(p.story)}</p>`:''}<p>${esc(p.verse||'')}<br><small>${esc(p.ref||'')}</small></p></section>`).join('');all('#sheet .p').forEach((e,i)=>e.append(s[i]));await document.fonts.load('600 60px Fredoka');
 if(window.claude)return'Printing works on the live site. '+await save(L.length>1?'coloring-book.pdf':L[0][0].id+'-to-print.pdf',await pdfOf(L));window.print();return''}
$('co-print').onclick=()=>svg&&make($('co-say'),()=>printPages([[pg,wk]]));$('co-blank').onclick=()=>svg&&make($('co-say'),()=>printPages([[pg,blank]]));
$('co-pdf').onclick=()=>svg&&make($('co-say'),async()=>hand(pg.id+'-to-print.pdf',await pdfOf([[pg,blank]])));
const shown=()=>inSet().map(p=>[p,blank]);
$('all-print').onclick=()=>PAGES.length&&make($('all-say'),()=>printPages(shown()));$('all-pdf').onclick=()=>PAGES.length&&make($('all-say'),async()=>hand('coloring-book.pdf',await pdfOf(shown())));
const teenAll=()=>inTeenSet().map(p=>[p,blank]);$('tc-print').onclick=()=>make($('tc-say'),()=>printPages(teenAll()));$('tc-pdf').onclick=()=>make($('tc-say'),async()=>hand('coloring-book.pdf',await pdfOf(teenAll())));
ready=fetch('coloring/pages.json').then(r=>r.json()).then(L=>{PAGES=L.filter(p=>p&&/^[\w-]+$/.test(p.id))}).catch(()=>{}).then(()=>{drawSheets();drawTeenSheets();drawStars()});

/* ---------- stories ---------- */
const drawBooks=()=>{$('books').innerHTML=STORIES.map(s=>`<a href="#story-${s.id}"><div class="pic">${Art.story(s.id)}</div><h3 class="${got().includes('s:'+s.id)?'done':''}">${s.t}</h3><p>${s.who}, ${s.ref}</p></a>`).join('')};drawBooks();
let st=null,si=0;const say=window.speechSynthesis;
function hush(){try{say&&say.cancel()}catch(e){}}
function openStory(id){st=STORIES.find(s=>s.id===id);if(!st){location.hash='kids';return}si=0;$('v-story').style.background=id==='samuel'?'#C9D6F2':st.c;$('st-pic').innerHTML=Art.story(id);$('st-t').textContent=st.t;$('st-r').textContent='Read it in your Bible: '+st.ref;drawStory()}
function drawStory(){hush();const n=st.p.length,end=si===n;$('st-p').textContent=end?st.q:st.p[si];$('st-d').innerHTML=Array.from({length:n+1},(_,i)=>`<i class="${i<=si?'on':''}"></i>`).join('');$('st-b').disabled=!si;$('st-n').textContent=end?'Another story':si===n-1?'Something to think about':'Next';if(end)award('s:'+st.id)}
$('st-n').onclick=()=>{if(si<st.p.length){si++;drawStory()}else location.hash='story-'+STORIES[(STORIES.indexOf(st)+1)%STORIES.length].id};$('st-b').onclick=()=>{if(si){si--;drawStory()}};
if(say&&window.SpeechSynthesisUtterance){$('st-say').hidden=false;$('st-say').onclick=()=>{hush();const u=new SpeechSynthesisUtterance($('st-p').textContent);u.lang='en';u.rate=.88;say.speak(u)}}

/* ---------- pairs ---------- */
let up=[],lock=false;function deal(){up=[];lock=false;$('mt-say').textContent='Turn over two cards. Do they match?';const k=shuffle(Object.keys(STICKERS).filter(n=>!['bird2','starfish','raincloud'].includes(n))).slice(0,6);$('cards').innerHTML=shuffle([...k,...k]).map((n,i)=>`<button data-n="${n}" aria-label="Card ${i+1}">${Art.sticker(n)}</button>`).join('')}
$('cards').onclick=e=>{const b=e.target.closest('button');if(!b||lock||b.classList.contains('up'))return;b.classList.add('up');b.setAttribute('aria-label',b.dataset.n);up.push(b);if(up.length<2)return;const[a,c]=up;up=[];
 if(a.dataset.n===c.dataset.n){a.classList.add('ok');c.classList.add('ok');if(!all('#cards button:not(.ok)').length){$('mt-say').textContent=award('g:match')?'You found them all, and you lit a star!':'You found them all!'}else $('mt-say').textContent='A pair! God made the '+a.dataset.n+'.';return}
 lock=true;setTimeout(()=>{for(const x of[a,c]){x.classList.remove('up');x.setAttribute('aria-label','Card')}lock=false},950)};$('mt-new').onclick=deal;deal();

/* ---------- build a verse ---------- */
let vi=Math.max(0,VERSES.findIndex((v,i)=>!got().includes('v:'+i))),vp=0;const words=()=>VERSES[vi][1].split(' ');
function drawVerse(){const w=words(),done=vp===w.length;$('vb-slot').innerHTML=(vp?esc(w.slice(0,vp).join(' '))+' ':'')+(done?`<i>${VERSES[vi][0]}</i>`:'<i>…</i>');if(done){$('vb-tiles').innerHTML=`<p style="font:600 23px var(--fun)">${award('v:'+vi)?'Well done! You lit a star.':'Well done!'} Now say it without looking.</p>`}}
function newVerse(){vp=0;$('vb-tiles').innerHTML=shuffle(words()).map(w=>`<button>${esc(w)}</button>`).join('');drawVerse()}
$('vb-tiles').onclick=e=>{const b=e.target;if(b.tagName!=='BUTTON')return;if(b.textContent===words()[vp]){b.disabled=true;vp++;drawVerse()}else{b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}};
$('vb-next').onclick=()=>{vi=(vi+1)%VERSES.length;newVerse()};$('vb-again').onclick=newVerse;newVerse();

/* ---------- quizzes: the first answer in the list is always the right one ---------- */
function quiz(box,Q,{title,pic,end}){let i=0,score=0;const h=t=>`<div class="n">${t}</div>`;
 const ask=()=>{const[q,A,why,ref,s]=Q[i];box.innerHTML=`${title?`<h2 style="margin-bottom:22px">${title}</h2>`:''}${h(`Question ${i+1} of ${Q.length}`)}<div class="q"><h3>${esc(q)}</h3>${pic&&s?Art.sticker(s):''}</div><div class="ans">${shuffle(A.map((a,k)=>[a,k])).map(([a,k])=>`<button data-k="${k}">${esc(a)}</button>`).join('')}</div><div class="why" aria-live="polite"></div>`;
  box.querySelector('.ans').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const ok=b.dataset.k==='0';if(ok)score++;all('.ans button',box).forEach(x=>{x.disabled=true;if(x.dataset.k==='0')x.className='r'});if(!ok)b.className='x';
   box.querySelector('.why').innerHTML=`<b>${ok?'Yes!':'Not quite.'}</b> ${esc(why)} ${pic?`<br>Look it up: ${esc(ref)}`:`<q>${esc(ref[0])}</q>${esc(ref[1])}`}<div class="acts"><button class="btn gold">${i<Q.length-1?'Next question':'See my score'}</button></div>`;const n=box.querySelector('.why button');n.focus({preventScroll:true});n.onclick=()=>{if(++i<Q.length)ask();else{box.innerHTML=(title?`<h2>${title}</h2>`:'')+`<h3 style="font-size:clamp(34px,5vw,60px);margin-top:14px">${score} out of ${Q.length}</h3><p class="lead">${end(score,Q.length)}</p><div class="acts"><button class="btn gold">Play again</button></div>`;box.querySelector('button').onclick=()=>{i=score=0;ask()}}}}};ask()}
quiz($('kq'),KIDQUIZ,{title:'What do you know?',pic:true,end:(s,n)=>(s===n?'Every single one! ':'Good work. Look up the ones you missed and try again. ')+(award('g:quiz')?'You lit a star.':'')});
let tq=0;function drawTq(){$('tq-sets').innerHTML=TEENQUIZ.map((t,i)=>`<button class="chip" data-i="${i}" aria-pressed="${i===tq}">${t.t}</button>`).join('');const t=TEENQUIZ[tq];quiz($('tq'),t.q.map(q=>[q[0],q[1],q[2],[q[3],q[4]]]),{end:(s,n)=>`${s===n?'Full marks.':s>n/2?'Solid. Read the study and get the rest.':'Now you know where to start reading.'} <a href="${MAIN+t.p}">Open the study</a>`})}
$('tq-sets').onclick=e=>{const i=e.target.dataset.i;if(i!=null){tq=+i;drawTq()}};drawTq();

/* ---------- teens ---------- */
const wide=matchMedia('(min-width:861px)');let qa=0;
const replyBox=$('reply');
function drawAsk(){replyBox.remove();$('qs').innerHTML=ASK.map((a,i)=>`<button data-i="${i}" aria-expanded="${i===qa}">${a[0]}</button>`).join('');const a=ASK[qa],r=replyBox;r.hidden=!a;if(!a){$('qs').after(r);return}
 r.innerHTML=`<h3>${a[0]}</h3>${a[1].map(p=>`<p>${p}</p>`).join('')}<blockquote>“${a[2][0]}”<cite>${a[2][1]}</cite></blockquote><ul><li><a href="${MAIN+a[3][1]}">${a[3][0]}</a> <span>${a[3][1].startsWith('questions')?'short answer':'study'}, ${a[3][2]}</span></li>${a[4]?`<li><a href="${AIDS+a[4][1]}">${a[4][0]}</a> <span>booklet, free</span></li>`:''}</ul>`;
 if(wide.matches)$('qs').after(r);else $('qs').children[qa].after(r)}
$('qs').onclick=e=>{const b=e.target.closest('button[data-i]');if(!b)return;const i=+b.dataset.i,y=b.getBoundingClientRect().top;qa=!wide.matches&&i===qa?-1:i;drawAsk();const n=$('qs').querySelector(`[data-i="${i}"]`);n.focus({preventScroll:true});if(!wide.matches)scrollBy(0,n.getBoundingClientRect().top-y)};
wide.addEventListener('change',()=>{if(qa<0)qa=0;drawAsk()});drawAsk();
const dom=new Date().getDate(),pr=PROVERBS[dom-1];$('pv-n').textContent=dom;$('pv-t').textContent='“'+pr[1]+'”';$('pv-r').textContent=pr[0];
function drawPv(){const now=new Date(),k=`${now.getFullYear()}-${now.getMonth()+1}`,r=obj('prov'),L=Array.isArray(r[k])?r[k]:[],b=$('pv-b'),on=L.includes(dom);b.textContent=on?`Read. ${L.length} ${L.length===1?'chapter':'chapters'} this month`:`I’ve read chapter ${dom}`;b.setAttribute('aria-pressed',on);b.onclick=()=>{store.set('prov',{[k]:on?L.filter(x=>x!==dom):[...L,dom]});drawPv()}}drawPv();
$('laws').innerHTML=LAWS.map((l,i)=>`<div class="law"><div><h3>${i+1}. ${l[0]}</h3><p>${l[1]}</p><cite>“${l[2]}” ${l[3]}</cite></div><textarea id="law-${i}" rows="3" aria-label="${l[0]}" placeholder="For example: ${esc(l[4])}"></textarea></div>`).join('');
const plan=()=>obj('plan');LAWS.forEach((_,i)=>{const t=$('law-'+i);t.value=plan()[i]||'';t.oninput=()=>store.set('plan',{...plan(),[i]:t.value})});
async function copy(t,say){try{await navigator.clipboard.writeText(t);say.textContent='Copied. Paste it wherever you like.'}catch(e){say.textContent='Copying is blocked here. Select the words and copy them yourself.'}}
$('pl-copy').onclick=()=>{const t=LAWS.map((l,i)=>($('law-'+i).value.trim()?`${i+1}. ${l[0]}\n${$('law-'+i).value.trim()}`:'')).filter(Boolean).join('\n\n');t?copy('My plan\n\n'+t,$('pl-say')):$('pl-say').textContent='Fill in at least one line first.'};
let oldPlan=null;$('pl-clear').onclick=()=>{if(oldPlan){store.set('plan',oldPlan);oldPlan=null;$('pl-clear').textContent='Clear it';$('pl-say').textContent=''}else{oldPlan=plan();store.set('plan',{});$('pl-clear').textContent='Put it back';$('pl-say').textContent='Cleared.'}LAWS.forEach((_,i)=>$('law-'+i).value=plan()[i]||'')};
// the letter
const HK=HOLY.filter(h=>h[1]!=='Passover'&&D(h[0])+len(h[1])*DAY>Date.now()).slice(0,8);
$('lt-kind').innerHTML='<option value="sat">Something on a Saturday</option><option value="fri">Something on a Friday evening</option>'+HK.map(h=>`<option value="${h[0]}">${h[1]} ${h[0].slice(0,4)}</option>`).join('');
const LF=['kind','what','date','teacher','name','parent'];let own=false;
const long=d=>F(d,'UTC',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(/^(\w+) /,'$1, ').replace(',,',',');
function letter(){const v=i=>$('lt-'+i).value.trim(),k=v('kind'),h=HK.find(x=>x[0]===k),what=v('what'),dt=v('date')?long(D(v('date'))):'[date]';$('lt-date').closest('label').hidden=!!h;
 const you=v('name')||'[your name and class]',to=v('teacher')||'[teacher’s name]';let a,b;
 if(h){const n=len(h[1]),e=D(h[0])+(n-1)*DAY;a=`I am writing to ask for leave from school ${n>1?`from ${long(D(h[0]))} to ${long(e)}`:`on ${long(D(h[0]))}`}. My family belongs to the United Church of God, and this is the ${h[1].replace(/^Pentecost$/,'Feast of Pentecost')}, one of the festivals in the Bible (Leviticus 23) that we keep each year. ${n>1?'We attend services on each of the days.':'We rest from school and work and attend services on this day.'}`;b=`${what?`I understand that I would miss ${what}. `:''}I would like to do any missed work before I go. Please tell me what to prepare.`}
 else{a=`I am writing about ${what||'[what you would miss]'} on ${dt}. My family belongs to the United Church of God, and we keep the Sabbath from sunset on Friday to sunset on Saturday. It is a day of rest and worship for us, so I am not able to take part ${k==='fri'?'after sunset that evening':'on that day'}.`;b='I do want to do the work. Could I please do it on another day, or earlier in the week? I am happy to fit in with whatever is easiest for you.'}
 return`Dear ${to},\n\n${a}\n\n${b}\n\nI am writing early so that there is time to plan. My parents would be glad to talk with you if that would help. Thank you for your understanding.\n\nYours sincerely,\n${you}\n\nParent or guardian: ${v('parent')||'[name]'}\nSignature:`}
const ltSave=()=>store.set('letter',{...Object.fromEntries(LF.map(i=>[i,$('lt-'+i).value])),own,out:own?$('lt-out').value:''});
{const s=obj('letter');for(const i of LF)if(s[i])$('lt-'+i).value=s[i];if(!$('lt-kind').value)$('lt-kind').value='sat';own=!!s.own&&!!s.out;$('lt-out').value=own?s.out:letter();if(HK.some(h=>h[0]===$('lt-kind').value))$('lt-date').closest('label').hidden=true}
let typed='';LF.forEach(i=>$('lt-'+i).oninput=()=>{if(own){typed=$('lt-out').value;own=false;$('lt-say').innerHTML='The letter was written again from your answers. <button class="btn line" style="min-height:44px" type="button">Bring back my own wording</button>';$('lt-say').querySelector('button').onclick=()=>{$('lt-out').value=typed;own=true;$('lt-say').textContent='';ltSave()}}$('lt-out').value=letter();ltSave()});
$('lt-out').oninput=()=>{own=true;$('lt-say').textContent='';ltSave()};$('lt-copy').onclick=()=>copy($('lt-out').value,$('lt-say'));$('lt-clear').onclick=()=>{LF.slice(1).forEach(i=>$('lt-'+i).value='');$('lt-kind').value='sat';own=false;$('lt-out').value=letter();ltSave();$('lt-say').textContent='Cleared.'};
$('young').innerHTML=YOUNG.map(y=>`<div><b>${/^\d+$/.test(y[1])?'Age '+y[1]:y[1]}</b><h3>${y[0]}</h3><p>${y[2]}</p><small>${y[3]}</small></div>`).join('');
$('stud').innerHTML=TEENSTUDY.map(s=>`<a href="${MAIN+s[1]}">${s[0]}<small>${s[2]}</small></a>`).join('');


/* ---------- which page ---------- */
function route(){hush();const h=location.hash.slice(1);let v='home',go=null;if(['kids','teens','days'].includes(h))v=h;else if(/^color-/.test(h)){v='color';openColor(h.slice(6))}else if(/^story-/.test(h)){v='story';openStory(h.slice(6))}else if(/^k-/.test(h)&&$(h)){v='kids';go=h}else if(/^t-/.test(h)&&$(h)){v='teens';go=h}else if(h==='parents')go=h;
 all('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));const tab={color:/^color-teen-/.test(h)?'teens':'kids',story:'kids'}[v]||v;all('.tabs a').forEach(a=>a.dataset.v===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(v==='kids'){drawBooks();if(PAGES.length){drawSheets();drawStars()}}if(v==='teens'&&PAGES.length)drawTeenSheets();if(v==='home')drawMap();if(v!=='home')stop();
 if(go)$(go).scrollIntoView({behavior:'auto'});else scrollTo(0,0)}
addEventListener('hashchange',route);drawSab();drawNext();drawDays();route();document.fonts?.ready.then(drawMap);
}
