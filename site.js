/* AJA Pharma, option 2 behaviour. Each block runs only when its markup is on the page. */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(pointer:fine)").matches;
const qs=k=>{try{return new URLSearchParams(location.search).get(k)}catch(e){return null}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ARROW='<svg viewBox="0 0 256 256" fill="currentColor" class="ic"><path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg>';

/* ---------- header: hide on scroll down, show on scroll up ---------- */
const hd=$("#hd"),top=$(".totop");let lastY=scrollY;
const onScroll=()=>{const y=scrollY;
  if(hd){hd.classList.toggle("sh",y>10);if(!document.body.classList.contains("menu-open")&&!$(".has-mm.open"))hd.classList.toggle("hide",y>lastY&&y>240)}
  if(top)top.classList.toggle("on",y>900);lastY=y};
addEventListener("scroll",onScroll,{passive:true});onScroll();
const setH=()=>{if(hd)document.documentElement.style.setProperty("--hdh",hd.offsetHeight+"px")};setH();addEventListener("resize",setH);

/* ---------- smooth scrolling (Lenis) on pointer devices ---------- */
let lenis=null;
if(window.Lenis&&fine&&!reduce){
  lenis=new Lenis({duration:1.15,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),smoothWheel:true});
  const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
  $$(".srch-res,.ac-more,.xp-b,.modal,.gnav").forEach(e=>e.setAttribute("data-lenis-prevent",""));
  new MutationObserver(()=>{const lock=document.body.style.overflow==="hidden";lock?lenis.stop():lenis.start()}).observe(document.body,{attributes:true,attributeFilter:["style"]});
}
const goTo=(y)=>{if(lenis)lenis.scrollTo(y);else scrollTo({top:y,behavior:reduce?"auto":"smooth"})};
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute("href").length<2)return;const t=document.getElementById(a.getAttribute("href").slice(1));if(!t)return;
  e.preventDefault();history.replaceState(null,"",a.getAttribute("href"));goTo(t.getBoundingClientRect().top+scrollY-(hd?hd.offsetHeight:0)-12)});
if(top)top.onclick=()=>lenis?lenis.scrollTo(0):scrollTo({top:0,behavior:reduce?"auto":"smooth"});
/* the floating button steps aside over the footer, which has its own Back to top */
const ftrEl=$(".ftr");if(top&&ftrEl){new IntersectionObserver(([e])=>top.classList.toggle("inftr",e.isIntersecting)).observe(ftrEl);$$(".ftr-up").forEach(b=>b.onclick=top.onclick)}
/* the on-page subnav leaves once the closing bands are reached */
const snav=$(".subnav"),snEnd=$("main>section.cont,main>section.pvs");if(snav&&snEnd)new IntersectionObserver(([e])=>snav.classList.toggle("off",e.isIntersecting||e.boundingClientRect.top<0)).observe(snEnd);

/* ---------- mega menu ---------- */
const mms=$$(".has-mm");
const closeMM=()=>mms.forEach(m=>{m.classList.remove("open");$(".nl",m).setAttribute("aria-expanded","false")});
mms.forEach(m=>{const b=$(".nl",m);let t;
  b.onclick=e=>{const o=!m.classList.contains("open");closeMM();if(o){m.classList.add("open");b.setAttribute("aria-expanded","true")}};
  if(fine){m.onmouseenter=()=>{if(innerWidth<=980)return;clearTimeout(t);closeMM();m.classList.add("open");b.setAttribute("aria-expanded","true")};
    m.onmouseleave=()=>{if(innerWidth<=980)return;t=setTimeout(()=>{m.classList.remove("open");b.setAttribute("aria-expanded","false")},180)}}
});
document.addEventListener("click",e=>{if(!e.target.closest(".has-mm"))closeMM()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMM()});
const mb=$(".menu-btn"),gn=$("#gnav");
if(mb&&gn)mb.onclick=()=>{const o=gn.classList.toggle("open");mb.setAttribute("aria-expanded",o);document.body.classList.toggle("menu-open",o);document.body.style.overflow=o?"hidden":""};

/* ---------- site search (zero reload) ---------- */
const sw=$("#srch"),sq=$("#sq"),sres=$("#sres"),IDX=JSON.parse(($("#siteIndex")||{}).textContent||"[]");
if(sw){
  let sel=0,last=null;
  const hl=(s,t)=>{if(!t)return esc(s);const i=s.toLowerCase().indexOf(t.toLowerCase());return i<0?esc(s):esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+t.length))+"</mark>"+esc(s.slice(i+t.length))};
  const draw=()=>{const t=sq.value.trim().toLowerCase();
    let hits=t?IDX.filter(x=>t.split(/\s+/).every(w=>x.q.includes(w)||x.t.toLowerCase().includes(w))):IDX.filter(x=>x.k!=="Medicine").slice(0,8);
    hits.sort((a,b)=>(b.t.toLowerCase().startsWith(t)?1:0)-(a.t.toLowerCase().startsWith(t)?1:0));hits=hits.slice(0,12);sel=0;
    sres.innerHTML=hits.length?hits.map((x,i)=>`<a href="${x.h}" class="${i===0?"on":""}"><b>${hl(x.t,t)}</b><span>${esc(x.s)}</span><em>${x.k}</em></a>`).join(""):`<p class="none">Nothing matches “${esc(sq.value)}”. Try an active ingredient, like clopidogrel.</p>`};
  const open=()=>{last=document.activeElement;sw.hidden=false;document.body.style.overflow="hidden";sq.value="";draw();setTimeout(()=>sq.focus(),30)};
  const close=()=>{sw.hidden=true;document.body.style.overflow="";last&&last.focus&&last.focus()};
  $$("[data-search]").forEach(b=>b.onclick=open);
  $("[data-close]",sw).onclick=close;
  sw.onclick=e=>{if(e.target===sw)close()};
  sq.oninput=draw;
  sq.onkeydown=e=>{const as=$$("a",sres);if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=clamp(sel+(e.key==="ArrowDown"?1:-1),0,as.length-1);as.forEach((a,i)=>a.classList.toggle("on",i===sel));as[sel]&&as[sel].scrollIntoView({block:"nearest"})}
    if(e.key==="Enter"&&as[sel]){location.href=as[sel].href}if(e.key==="Escape")close()};
  document.addEventListener("keydown",e=>{if(e.key==="/"&&sw.hidden&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();open()}});
}

/* ---------- split headings into rising words ---------- */
$$("[data-split]").forEach(h=>{if(reduce){h.classList.add("in");return}
  let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(w);return}
      const o=document.createElement("span");o.className="w";const s=document.createElement("span");s.textContent=w;s.style.setProperty("--i",i++);o.append(s);f.append(o)});c.replaceWith(f)}else if(c.nodeType===1)walk(c)})};
  walk(h);requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.add("in")))});

/* ---------- home hero slideshow ---------- */
const hero=$("[data-hero]");
if(hero){
  const ss=$$(".hs",hero),ds=$$(".hdot",hero),pb=$(".hpause",hero);let i=0,timer,paused=reduce,DUR=6500;
  hero.style.setProperty("--dur",DUR+"ms");
  const go=n=>{i=(n+ss.length)%ss.length;ss.forEach((s,k)=>s.classList.toggle("on",k===i));ds.forEach((d,k)=>{d.classList.remove("on");void d.offsetWidth;d.classList.toggle("on",k===i)});sched()};
  const sched=()=>{clearTimeout(timer);if(!paused)timer=setTimeout(()=>go(i+1),DUR)};
  ds.forEach((d,k)=>d.onclick=()=>go(k));
  const setP=p=>{paused=p;hero.classList.toggle("paused",p);pb.setAttribute("aria-pressed",p);pb.setAttribute("aria-label",p?"Play slideshow":"Pause slideshow");sched()};
  pb.onclick=()=>setP(!paused);
  if(reduce)setP(true);else sched();
  document.addEventListener("visibilitychange",()=>{if(document.hidden)clearTimeout(timer);else sched()});
}

/* ---------- word-by-word reveal of big statements as they scroll through ---------- */
const bigs=$$("[data-words]");
if(bigs.length&&!reduce){
  const upd=()=>bigs.forEach(b=>{const r=b.getBoundingClientRect(),vh=innerHeight;const p=clamp((vh*.85-r.top)/(r.height+vh*.35),0,1);const ws=b.children,n=Math.round(p*ws.length);
    for(let k=0;k<ws.length;k++)ws[k].classList.toggle("on",k<n)});
  addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd();
}else bigs.forEach(b=>[...b.children].forEach(w=>w.classList.add("on")));

/* ---------- media that opens up to full width on scroll: at rest its edges line up with the text column above ---------- */
const xm=$$("[data-expand]");
if(xm.length){
  const side=()=>xm.forEach(m=>{const w=m.previousElementSibling;if(!w)return;const r=w.getBoundingClientRect();m.style.setProperty("--side",(r.left+parseFloat(getComputedStyle(w).paddingLeft)).toFixed(1)+"px")});
  side();addEventListener("resize",side);
  if(!reduce){
    const upd=()=>xm.forEach(m=>{if(innerWidth<640)return;const r=m.getBoundingClientRect(),vh=innerHeight;const p=clamp((vh*.75-r.top)/(vh*.65),0,1);
      m.style.setProperty("--k",(1-p).toFixed(3));m.style.setProperty("--s",(1.15-.15*p).toFixed(3))});
    addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd();
  }
}

/* ---------- Arabic switch: says the Arabic site is on its way ---------- */
$$("[data-lang-soon]").forEach(b=>{const tip=b.nextElementSibling;let t;b.onclick=e=>{e.stopPropagation();tip.hidden=false;clearTimeout(t);t=setTimeout(()=>tip.hidden=true,2600)}});

/* ---------- count-up figures ---------- */
const counters=$$("[data-count]");
if(counters.length&&"IntersectionObserver" in window&&!reduce){
  const run=el=>{const raw=el.textContent,m=raw.match(/[\d,.]+/);if(!m)return;const target=parseFloat(m[0].replace(/,/g,""));if(!target||/^(19|20)\d\d$/.test(raw.trim()))return;
    const dec=(m[0].split(".")[1]||"").length,comma=m[0].includes(","),pre=raw.slice(0,m.index),post=raw.slice(m.index+m[0].length);const t0=performance.now(),D=1600;
    const fmt=v=>{let s=v.toFixed(dec);if(comma)s=Number(s).toLocaleString("en-US");return pre+s+post};
    const step=t=>{const k=clamp((t-t0)/D,0,1),e=1-Math.pow(1-k,4);el.textContent=fmt(target*e);if(k<1)requestAnimationFrame(step);else el.textContent=raw};requestAnimationFrame(step)};
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){run(en.target);io.unobserve(en.target)}}),{threshold:.6});
  counters.forEach(c=>io.observe(c));
}

/* ---------- pinned horizontal sections: vertical scroll drives the track sideways ---------- */
const pinOK=()=>innerWidth>980&&fine&&!reduce;
const pins=$$("[data-hpin],[data-hline]").map(sec=>({sec,line:sec.hasAttribute("data-hline"),track:sec.hasAttribute("data-hline")?$(".hl-list",sec):$(".rail",sec),dist:0,p:0}));
const pinDraw=o=>{const vh=innerHeight;
  if(o.sec.classList.contains("pinned")){const r=o.sec.getBoundingClientRect();o.p=o.dist?clamp(-r.top/o.dist,0,1):0;o.track.style.setProperty("--hx",(-o.p*o.dist).toFixed(1)+"px")}
  if(o.line){const ms=$$(".ms",o.sec),rule=$(".hl-rule",o.sec);
    if(o.sec.classList.contains("pinned")){rule.style.setProperty("--hp",(.08+o.p*.92).toFixed(3));ms.forEach(m=>{const b=m.getBoundingClientRect();m.classList.toggle("on",b.left<innerWidth*.62)})}
    else{const lr=$(".hl-list",o.sec).getBoundingClientRect();rule.style.setProperty("--hp",clamp((vh*.65-lr.top)/lr.height,0,1).toFixed(3));ms.forEach(m=>m.classList.toggle("on",m.getBoundingClientRect().top<vh*.7))}}
  else if(o.ui)o.ui()};
const pinLayout=()=>pins.forEach(o=>{const want=pinOK();o.sec.classList.toggle("pinned",want);o.track.style.setProperty("--hx","0px");
  if(!want){o.sec.style.height="";o.dist=0;pinDraw(o);return}
  const kids=o.track.children,last=kids[kids.length-1],tr=o.track.getBoundingClientRect(),pr=parseFloat(getComputedStyle(o.track).paddingRight)||0;
  o.dist=Math.max(0,last.getBoundingClientRect().right+pr-tr.right);
  o.sec.style.height=(innerHeight+o.dist)+"px";pinDraw(o)});
if(pins.length){addEventListener("scroll",()=>pins.forEach(pinDraw),{passive:true});addEventListener("resize",pinLayout);
  addEventListener("load",pinLayout);document.fonts&&document.fonts.ready.then(pinLayout)}

/* ---------- rails: buttons, progress, drag, keyboard (native sideways scroll on touch and small screens) ---------- */
$$("[data-rail]").forEach(w=>{
  const r=$(".rail",w),bar=$(".rail-prog i",w),[pv,nx]=$$(".rbtn",w),o=pins.find(x=>x.track===r);
  const sp=()=>{r.style.scrollPaddingInline=getComputedStyle(r).paddingLeft};sp();addEventListener("resize",sp);r.scrollLeft=0;
  const pinned=()=>o&&o.sec.classList.contains("pinned");
  const step=()=>{const c=r.children[0];return c?c.getBoundingClientRect().width+(parseFloat(getComputedStyle(r).columnGap)||20):300};
  const upd=()=>{let p,vis;if(pinned()){vis=innerWidth/(innerWidth+o.dist);p=o.p}else{const max=r.scrollWidth-r.clientWidth;vis=r.clientWidth/r.scrollWidth;p=max>0?r.scrollLeft/max:0}
    bar.style.width=Math.max(8,vis*100)+"%";bar.style.transform=`translateX(${(p*((1-vis)/vis)*100).toFixed(2)}%)`;pv.disabled=p<.005;nx.disabled=p>.995;w.classList.toggle("static",vis>=.999)};
  if(o)o.ui=upd;
  r.addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd();
  const move=d=>{if(pinned()){const n=Math.round((o.p*o.dist)/step())+d;goTo(o.sec.getBoundingClientRect().top+scrollY+clamp(n*step(),0,o.dist)+1)}else r.scrollBy({left:d*step(),behavior:"smooth"})};
  [pv,nx].forEach(b=>b.onclick=()=>move(+b.dataset.dir));
  r.onkeydown=e=>{if(e.key==="ArrowRight"){move(1);e.preventDefault()}if(e.key==="ArrowLeft"){move(-1);e.preventDefault()}};
  if(fine){let down=false,x0=0,s0=0,moved=0;
    r.addEventListener("pointerdown",e=>{if(pinned()||e.button!==0||e.target.closest("button"))return;down=true;moved=0;x0=e.clientX;s0=r.scrollLeft});
    addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-x0;moved=Math.abs(dx);if(moved>6){r.classList.add("drag");r.scrollLeft=s0-dx}});
    addEventListener("pointerup",()=>{if(!down)return;down=false;setTimeout(()=>r.classList.remove("drag"),0)});
    r.addEventListener("click",e=>{if(moved>6){e.preventDefault();e.stopPropagation()}},true);
    r.addEventListener("dragstart",e=>e.preventDefault())}
});
pinLayout();

/* ---------- heritage scale: page scroll moves the cursor along the milestones ---------- */
/* the camera pans right: milestones, ruler and marks all travel left together, so the progress bar moves with the story */
$$("[data-tline]").forEach(sec=>{const items=$$(".tli",sec),marks=$$(".tl-marks li",sec),ruler=$(".tl-ruler",sec),stage=$(".tl-stage",sec),n=items.length;let dist=0,cur=-1,step=0;
  const set=k=>{if(k===cur)return;cur=k;items.forEach((x,j)=>{x.classList.toggle("on",j===k);x.classList.toggle("past",j<k)});marks.forEach((m,j)=>m.classList.toggle("on",j<=k))};
  const draw=()=>{if(!sec.classList.contains("pinned"))return;const p=dist?clamp(-sec.getBoundingClientRect().top/dist,0,1):0,f=p*(n-1);
    sec.style.setProperty("--pan",(f*step).toFixed(1)+"px");ruler.style.setProperty("--tp",p.toFixed(4));
    items.forEach((x,j)=>x.style.opacity=Math.max(.14,1-Math.abs(j-f)*1.15).toFixed(3));set(Math.round(f))};
  const lay=()=>{const want=pinOK();sec.classList.toggle("pinned",want);if(!want){sec.style.height="";sec.style.removeProperty("--pan");items.forEach(x=>{x.classList.remove("past");x.style.opacity=""});return}
    const cs=getComputedStyle(stage);step=stage.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)+96;sec.style.setProperty("--step",step+"px");
    dist=innerHeight*.7*(n-1);sec.style.height=(innerHeight+dist)+"px";cur=-1;draw()};
  $$("button[data-tl]",sec).forEach(b=>b.onclick=()=>goTo(sec.getBoundingClientRect().top+scrollY+dist*(+b.dataset.tl)/(n-1)+2));
  addEventListener("scroll",draw,{passive:true});addEventListener("resize",lay);addEventListener("load",lay);lay()});

/* ---------- stacking production-area cards: a tab brings its card to the top of the stack ---------- */
$$("[data-stk] .sk-tab").forEach(t=>t.addEventListener("click",e=>{const c=t.parentElement,cs=getComputedStyle(c);if(cs.position!=="sticky")return;
  e.preventDefault();e.stopPropagation();goTo(c.previousElementSibling.getBoundingClientRect().top+scrollY-parseFloat(cs.top))}));

/* ---------- one 3D render at a time, crossfading (home routing card) ---------- */
$$("[data-xfade]").forEach(x=>{const ims=$$(".xf",x),cap=$(".xf-cap b",x),no=$(".xf-cap i",x);let i=0,t=null,vis=false;
  if(reduce||ims.length<2)return;
  const go=()=>{i=(i+1)%ims.length;ims.forEach((m,j)=>m.classList.toggle("on",j===i));cap.textContent=ims[i].dataset.n;no.textContent=String(i+1).padStart(2,"0")};
  const run=()=>{clearInterval(t);t=vis&&!document.hidden?setInterval(go,3400):null};
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;run()}).observe(x);document.addEventListener("visibilitychange",run)});

/* ---------- expanding production-area panels ---------- */
$$("[data-xps]").forEach(x=>{const ps=$$(".xp",x);
  const open=k=>ps.forEach(p=>{const on=p.dataset.xp===k;p.classList.toggle("on",on);$(".xp-h",p).setAttribute("aria-expanded",on)});
  ps.forEach(p=>{$(".xp-h",p).onclick=()=>open(p.dataset.xp)});
  const h=location.hash.replace("#cap-","");if(ps.some(p=>p.dataset.xp===h))open(h)});

/* ---------- Instagram has no web share link: use the device share sheet, or copy the link ---------- */
$$("[data-ig]").forEach(b=>b.onclick=()=>{const u=b.dataset.ig,note=b.closest(".blk").querySelector(".sh-note");
  if(navigator.share){navigator.share({url:u,title:document.title}).catch(()=>{});return}
  const say=t=>{note.hidden=false;note.textContent=t};
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>say("Link copied. Paste it into your Instagram post or story."),()=>say(u));else say(u)});

/* ---------- 3D area cards: expand, tilt and float offsets ---------- */
$$(".acard").forEach((c,i)=>{const b=$(".ac-plus",c),img=$(".a3d img",c);if(img)img.style.setProperty("--d",(i*1.3)%7);
  if(b)b.onclick=e=>{e.stopPropagation();const o=!c.classList.contains("open");c.style.setProperty("--bh",$(".ac-b",c).offsetHeight+"px");c.classList.toggle("open",o);b.setAttribute("aria-expanded",o)}});

/* ---------- scroll story (sticky image follows the active step) ---------- */
$$("[data-story]").forEach(s=>{const ims=$$(".sty-im",s),sts=$$(".sty-s",s),ci=$(".sty-ci",s),ct=$(".sty-ct",s);
  const set=k=>{ims.forEach((m,j)=>m.classList.toggle("on",j===k));sts.forEach((m,j)=>m.classList.toggle("on",j===k));if(ci){ci.textContent=String(k+1).padStart(2,"0");ct.textContent=$("h3",sts[k]).textContent}};
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)set(sts.indexOf(en.target))}),{rootMargin:"-45% 0px -45% 0px"});
  sts.forEach(x=>io.observe(x))});

/* ---------- careers teams accordion ---------- */
$$("[data-teams] button").forEach(b=>b.onclick=()=>b.setAttribute("aria-expanded",b.getAttribute("aria-expanded")!=="true"));

/* ---------- copy buttons ---------- */
$$("[data-copy]").forEach(b=>b.onclick=()=>{
  const t=b.dataset.copy,sel=()=>{const r=document.createRange();r.selectNodeContents(b.previousElementSibling);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent="Selected"};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>b.textContent="Copied",sel);else sel();
});

/* ---------- sub-navigation highlight ---------- */
const sn=$$(".subnav a[href^='#']");
if(sn.length){const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)sn.forEach(a=>{const on=a.getAttribute("href")==="#"+en.target.id;a.classList.toggle("on",on);if(on)a.scrollIntoView({block:"nearest",inline:"center"})})}),{rootMargin:"-40% 0px -55% 0px"});
  sn.forEach(a=>{const t=document.getElementById(a.getAttribute("href").slice(1));t&&io.observe(t)})}

/* ---------- therapeutic portfolio: zero-reload directory ---------- */
const pg=$("#pgrid");
if(pg){
  const cards=$$("li[data-area]",pg),q=$("#pq"),clr=$("#pclr"),btns=$$(".fchip[data-area-btn]"),cnt=$("#pcount"),title=$("#ptitle"),empty=$("#pempty"),az=$("#az"),vbs=$$("[data-view]");
  const norm=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  let area=(location.hash||"#all").slice(1);if(!btns.some(b=>b.dataset.areaBtn===area))area="all";
  let view=location.hash==="#az"?"az":"grid";
  const hit=(c,t)=>!t||norm(t).split(/\s+/).every(w=>c.dataset.q.includes(w));
  const draw=(anim)=>{const t=q.value.trim();clr.hidden=!t;
    let shown=0,k=0;cards.forEach(c=>{const v=hit(c,t)&&(area==="all"||c.dataset.area===area);c.hidden=!v;if(v){shown++;if(anim&&!reduce){c.classList.remove("flip");void c.offsetWidth;c.style.setProperty("--k",k++);c.classList.add("flip")}}});
    btns.forEach(b=>{const a=b.dataset.areaBtn,n=cards.filter(c=>hit(c,t)&&(a==="all"||c.dataset.area===a)).length;b.setAttribute("aria-pressed",a===area);$(".fc-n",b).textContent=n});
    const ab=btns.find(b=>b.dataset.areaBtn===area),nm=$("b",ab).textContent;title.textContent=area==="all"?"All therapeutic areas":nm;
    const pa=$("#parea");if(pa){pa.hidden=area==="all";const card=$(`.acard[data-area-card="${area}"] h3 a`),href=card?card.getAttribute("href"):ab.dataset.href;if(href){pa.href=href;$("span",pa).textContent="Open the "+nm+" page"}}
    cnt.textContent=shown+(shown===1?" medicine":" medicines")+(t?` matching “${t}”`:"");
    empty.hidden=shown>0||view==="az";if(!shown)$("#pemptyq").textContent=t?`“${t}”`:"this filter";
    pg.hidden=view==="az";az.hidden=view!=="az";vbs.forEach(b=>b.setAttribute("aria-pressed",b.dataset.view===view));
    $$(".fchips,.res-h").forEach(x=>x.style.display=view==="az"?"none":"")};
  btns.forEach(b=>$("button",b).onclick=()=>{area=b.dataset.areaBtn;view="grid";history.replaceState(null,"",area==="all"?location.pathname:"#"+area);draw(true)});
  vbs.forEach(b=>b.onclick=()=>{view=b.dataset.view;draw(true)});
  $$('a[href="#az"],a[href="products.html#az"]').forEach(a=>a.addEventListener("click",()=>{view="az";draw()}));
  const iq=qs("q");if(iq)q.value=iq;
  /* search box in the hero mirrors the directory search; Enter takes you to the results */
  const hq=$("#hq"),hsn=$("#hsn"),dir=$("#directory");
  const hint=()=>{if(!hsn)return;const t=q.value.trim(),n=cards.filter(c=>!c.hidden).length;
    hsn.innerHTML=t?`${n} ${n===1?"medicine matches":"medicines match"} <a href="#directory">See results</a>`:"34 medicines across 12 therapeutic areas"};
  if(hq){hq.value=q.value;hq.oninput=()=>{q.value=hq.value;view="grid";area="all";draw(false);hint()};
    $("#hsf").onsubmit=e=>{e.preventDefault();goTo(dir.getBoundingClientRect().top+scrollY-(hd?hd.offsetHeight:0)-12)}}
  q.oninput=()=>{view="grid";draw(false);if(hq)hq.value=q.value;hint()};clr.onclick=()=>{q.value="";q.focus();draw(true)};
  $("#preset").onclick=()=>{q.value="";area="all";history.replaceState(null,"",location.pathname);draw(true)};
  addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(h==="az"){view="az";draw()}else if(btns.some(b=>b.dataset.areaBtn===h)){area=h;view="grid";draw(true)}});
  draw(false);
  if(btns.some(b=>b.dataset.areaBtn===location.hash.slice(1)))setTimeout(()=>$("#directory").scrollIntoView(),50);
}

/* ---------- HCP verification for dosing and the SmPC, remembered for the session ---------- */
function hcp(then,orElse){
  if(store.get("aja-hcp")==="1"){then();return}
  const md=$("#hcpModal");md.hidden=false;const last=document.activeElement;
  md.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-labelledby="hcpT"><h2 id="hcpT">Healthcare professional confirmation</h2>
  <p>The information you are about to access is intended for healthcare professionals in Saudi Arabia, in accordance with Saudi Food and Drug Authority regulations. It is not intended for patients or the general public.</p>
  <label><input type="checkbox" id="hcpChk">I confirm that I am a healthcare professional licensed to prescribe or dispense medicines in Saudi Arabia.</label>
  <div class="acts" style="gap:10px;margin-top:8px"><button class="btn-p" id="hcpYes" disabled>Confirm and continue</button><button class="btn" id="hcpNo">I am not a healthcare professional</button></div></div>`;
  $("#hcpChk").focus();
  $("#hcpChk").onchange=e=>$("#hcpYes").disabled=!e.target.checked;
  const close=()=>{md.hidden=true;md.innerHTML="";last&&last.focus&&last.focus()};
  $("#hcpYes").onclick=()=>{store.set("aja-hcp","1");close();then()};
  $("#hcpNo").onclick=()=>{close();orElse&&orElse()};
  md.onkeydown=e=>{if(e.key==="Escape")close()};
  md.onclick=e=>{if(e.target===md)close()};
}
const unlock=()=>{$$("[data-hcp-content]").forEach(c=>c.hidden=false);$$("[data-locked]").forEach(l=>l.hidden=true)};
const decline=()=>{const l=$("[data-locked] p");if(l)l.textContent="Please speak to your doctor or pharmacist about this medicine."};
if(store.get("aja-hcp")==="1")unlock();
$$("[data-smpc]").forEach(b=>b.onclick=()=>hcp(unlock,decline));

/* ---------- product tabs with a sliding underline ---------- */
const tabs=$$("[data-tab]");
if(tabs.length){
  const panes=$$("[data-pane]"),ink=$(".tab-ink");
  const move=t=>{if(ink){ink.style.left=t.offsetLeft+"px";ink.style.width=t.offsetWidth+"px"}};
  const show=k=>{tabs.forEach(t=>{const on=t.dataset.tab===k;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1;if(on)move(t)});panes.forEach(p=>p.hidden=p.dataset.pane!==k)};
  tabs.forEach(t=>{t.onclick=()=>{const k=t.dataset.tab;show(k);if(k==="dose"&&store.get("aja-hcp")!=="1")hcp(unlock,decline)};
    t.onkeydown=e=>{const i=tabs.indexOf(t);let n=null;if(e.key==="ArrowRight")n=tabs[(i+1)%tabs.length];if(e.key==="ArrowLeft")n=tabs[(i-1+tabs.length)%tabs.length];if(n){e.preventDefault();n.focus();n.click()}}});
  show(tabs[0].dataset.tab);addEventListener("resize",()=>move($("[data-tab][aria-selected=true]")));
  document.fonts&&document.fonts.ready.then(()=>move($("[data-tab][aria-selected=true]")));
}

/* ---------- contact tabs and business development brief ---------- */
const ct=$$("[data-ctab]");
if(ct.length){
  const show=k=>{ct.forEach(t=>t.setAttribute("aria-selected",t.dataset.ctab===k));$$("[data-cpane]").forEach(p=>p.hidden=p.dataset.cpane!==k)};
  ct.forEach(t=>t.onclick=()=>{show(t.dataset.ctab);history.replaceState(null,"","#"+t.dataset.ctab)});
  show("general");
  /* "Partner with us" opens #bd: preselect the business development topic */
  const bdTopic=()=>{if(location.hash==="#bd"){const tp=$("#g-topic");if(tp)tp.value="bd"}};bdTopic();addEventListener("hashchange",bdTopic);
  const check=ids=>{let bad=null;ids.forEach(id=>{const i=$("#"+id),f=i.closest(".fld");f.classList.remove("err");f.querySelector(".msg")?.remove();
      const ok=i.value.trim()&&(i.type!=="email"||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value));
      if(!ok){f.classList.add("err");f.insertAdjacentHTML("beforeend",`<span class="msg">${i.type==="email"?"Enter an email address, like name@company.com.":i.tagName==="TEXTAREA"?"Add a short message so we know how to help.":"Add your name so we know who to reply to."}</span>`);bad=bad||i}});
    if(bad)bad.focus();return !bad};
  const done=(pane,title,rows,mail)=>{pane.innerHTML=`<div class="done-card"><h2>${title}</h2><dl>${rows.map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl><p class="proto">Prototype: this form is not connected yet, so nothing has been sent. Until it is, email ${mail}.</p></div>`};
  const gf=$("#gen");if(gf)gf.onsubmit=e=>{e.preventDefault();if(!check(["g-name","g-email","g-msg"]))return;
    done(gf.parentElement,"Message ready",[["From",$("#g-name").value+", "+$("#g-email").value],["Topic",$("#g-topic").selectedOptions[0].text],["Message",$("#g-msg").value]],"info@ajapharma.com")};
}

/* ---------- media filter on the Media Center page ---------- */
const mf=$$("[data-mf]");
if(mf.length&&$$("[data-mtype]").length&&mf.some(b=>b.dataset.mf==="all"&&b.getAttribute("aria-pressed")==="true")){mf.forEach(b=>b.onclick=e=>{e.preventDefault();mf.forEach(x=>x.setAttribute("aria-pressed",x===b));const k=b.dataset.mf;
  $$(".mgrid [data-mtype]").forEach(c=>c.parentElement.hidden=k!=="all"&&c.dataset.mtype!==k)})}

/* ---------- article reading progress ---------- */
const rb=$(".readbar");
if(rb){const body=$(".art-body");const u=()=>{const r=body.getBoundingClientRect();rb.style.setProperty("--p",clamp((innerHeight*.5-r.top)/r.height,0,1))};addEventListener("scroll",u,{passive:true});u();
  rb.querySelector("i").style.transform="scaleX(var(--p))"}

/* ---------- pharmacovigilance: one-page report in four sections ---------- */
const ae=$("#aeApp");
if(ae){
  const PRODS=JSON.parse($("#aeProducts").textContent);
  const S={d:{},done:false};
  const pre=qs("product")||location.hash.slice(1);if(PRODS.some(p=>p.slug===pre))S.d.product=pre;
  const val=k=>esc(S.d[k]||"");
  const radios=(n,o)=>`<div class="radios" role="radiogroup">${o.map(([v,t])=>`<label><input type="radio" name="${n}" value="${v}" ${S.d[n]===v?"checked":""}><span>${t}</span></label>`).join("")}</div>`;
  const REQ='<abbr class="req" title="required">*</abbr>';
  const inp=(id,k,label,extra="",cls="")=>`<div class="fld ${cls}"><label for="${id}">${label}</label><input id="${id}" data-k="${k}" value="${val(k)}" ${extra}></div>`;
  const date=(id,k,label)=>inp(id,k,label,'inputmode="numeric" placeholder="dd/mm/yyyy" maxlength="10" autocomplete="off" data-date');
  const sec=(n,t,help,body)=>`<fieldset class="aesec" id="aes${n}"><legend><span class="num">${n}</span>${t}</legend><p class="helper">${help}</p><div class="form">${body}</div></fieldset>`;
  const ref=()=>{const d=new Date(),p=x=>String(x).padStart(2,"0");return `AE-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${Math.random().toString(36).slice(2,6).toUpperCase()}`};
  const STEPS=[["You",()=>S.d.who],["Patient",()=>S.d.init||S.d.age||S.d.sex],["Medicine",()=>S.d.product],["Reaction",()=>S.d.what&&S.d.what.trim()]];
  const render=()=>{
    if(S.done){
      ae.innerHTML=`<div class="done-card"><h2>Report received</h2><p>Thank you. Your report has been received by AJA's pharmacovigilance team. If we need more information, we will contact you using the details you provided.</p><div class="ref"><span>Your reference</span><code>${S.ref}</code></div><p class="hint">Keep this reference. Quote it if you contact the team about this report.</p></div><p class="proto" style="margin-top:16px">Prototype: this form is not connected yet, so no report has been sent. To report now, email <b>pv@ajapharma.com</b> or call <b>+966 55 011 3712</b>.</p><div class="fnav"><button id="aeNew">Report another reaction</button></div>`;
      $("#aeNew").onclick=()=>{S.d={};S.done=false;render()};return}
    const p=sec(1,"About you","Tell us who is reporting, so our team can follow up if needed.",`<div class="fld full"><span class="lbl">I am a…${REQ}</span>${radios("who",[["hcp","Healthcare professional"],["patient","Patient"],["carer","Carer or family member"]])}</div>${inp("ae-name","name","Name",'autocomplete="name"')}${inp("ae-contact","contact","Phone or email")}<p class="hint full">Your contact details are confidential and used only for follow-up.</p>`)
      +sec(2,"About the patient","Identify the person who experienced the reaction. Initials are enough. Give at least one of initials, age or sex (required).",`${inp("ae-init","init","Initials",'maxlength="4"')}${inp("ae-age","age","Age or date of birth")}<div class="fld full"><span class="lbl">Sex</span>${radios("sex",[["f","Female"],["m","Male"],["u","Prefer not to say"]])}</div>${inp("ae-weight","weight","Weight (optional)")}<div class="fld"><span class="lbl">Pregnant? (if applicable)</span>${radios("preg",[["no","No"],["yes","Yes"],["na","Not applicable"]])}</div>`)
      +sec(3,"About the medicine","Name the AJA medicine you suspect, and any others taken at the same time.",`<div class="fld full"><label for="ae-prod">AJA medicine${REQ}</label><select id="ae-prod" data-k="product"><option value="">Choose a medicine</option>${PRODS.map(x=>`<option value="${x.slug}" ${S.d.product===x.slug?"selected":""}>${esc(x.brand)} (${esc(x.inn)})</option>`).join("")}</select></div>${inp("ae-batch","batch","Batch number (on the pack)")}${inp("ae-dose","dose","Dose and frequency")}${date("ae-start","start","Start date")}${date("ae-stop","stop","Stop date")}${inp("ae-why","why","Reason for use")}${inp("ae-other","other","Other medicines taken")}<div class="fld full"><label for="ae-photo">Photo of the pack (optional)</label><input type="file" id="ae-photo" accept="image/*"><span class="hint">A photo of the pack or its batch number helps us trace the product.</span></div>`)
      +sec(4,"About the reaction","Describe what happened, in your own words.",`<div class="fld full"><label for="ae-what">Description of the reaction${REQ}</label><textarea id="ae-what" data-k="what">${val("what")}</textarea></div>${date("ae-onset","onset","Date it started")}<div class="fld"><span class="lbl">Was it serious?</span>${radios("serious",[["no","No"],["hosp","Hospitalisation"],["life","Life-threatening"],["other","Other"]])}</div><div class="fld full"><span class="lbl">Outcome</span>${radios("outcome",[["rec","Recovered"],["recovering","Recovering"],["not","Not recovered"],["unk","Unknown"]])}</div>`);
    const prog=`<ol class="aeprog" aria-label="Report progress">${STEPS.map((x,i)=>`<li><i>${i+1}</i><span>${x[0]}</span></li>`).join("")}</ol>`;
    const consent=`<label class="consent" id="aeConsentL"><input type="checkbox" id="aeConsent" ${S.d.consent?"checked":""}><span>I agree that AJA Pharma may use the information in this report for pharmacovigilance, as described in the <a href="https://ajapharma.com/en/privacy-policy/" target="_blank" rel="noopener">privacy policy</a> and in line with Saudi Arabia's Personal Data Protection Law (PDPL).${REQ}</span></label>`;
    ae.innerHTML=`${prog}<form id="aeForm" novalidate>${p}${consent}<div class="formmsg" id="aeMsg" role="alert" hidden></div><div class="fnav"><button type="submit" class="btn p"><span>Submit report</span><i>${ARROW}</i></button></div></form>`;
    const save=()=>{$$("[data-k]",ae).forEach(i=>S.d[i.dataset.k]=i.value);$$("input[type=radio]:checked",ae).forEach(r=>S.d[r.name]=r.value);S.d.consent=$("#aeConsent").checked};
    const tick=()=>{save();$$(".aeprog li",ae).forEach((li,i)=>{const ok=!!STEPS[i][1]();li.classList.toggle("ok",ok);li.setAttribute("aria-label",`Section ${i+1}, ${STEPS[i][0]}: ${ok?"complete":"to do"}`)})};
    $("#aeForm").addEventListener("input",tick);$("#aeForm").addEventListener("change",tick);tick();
    /* dates typed as dd/mm/yyyy, slashes added as you type */
    $$("[data-date]",ae).forEach(i=>i.addEventListener("input",e=>{if(e.inputType&&e.inputType.startsWith("delete"))return;const d=i.value.replace(/\D/g,"").slice(0,8);
      i.value=d.length>4?`${d.slice(0,2)}/${d.slice(2,4)}/${d.slice(4)}`:d.length>2?`${d.slice(0,2)}/${d.slice(2)}`:d}));
    $("#aeForm").onsubmit=e=>{e.preventDefault();save();
      const need=[["Choose who is reporting.",STEPS[0][1]],["Add the patient's initials, age or sex so we can identify the case.",STEPS[1][1]],["Choose the AJA medicine involved.",STEPS[2][1]],["Describe the reaction in a few words.",STEPS[3][1]],["Tick the box to agree to how we use this report.",()=>S.d.consent]];
      const bad=$$("[data-date]",ae).filter(i=>i.value&&!/^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d\d$/.test(i.value));
      bad.forEach(i=>need.push([`Check the ${i.previousElementSibling.textContent.toLowerCase()}: use dd/mm/yyyy.`,()=>false]));
      const miss=need.filter(n=>!n[1]());
      $("#aeConsentL").classList.toggle("err",!S.d.consent);
      if(miss.length){const m=$("#aeMsg");m.innerHTML=`<b>Please complete the following:</b><ul>${miss.map(n=>`<li>${n[0]}</li>`).join("")}</ul>`;m.hidden=false;m.scrollIntoView({block:"center",behavior:"smooth"});return}
      S.ref=ref();S.done=true;render();ae.scrollIntoView({block:"start",behavior:"smooth"})};
  };
  render();
}

/* ---------- 404 search hands off to the portfolio ---------- */
const nf=$(".nf-search");if(nf)nf.onsubmit=e=>{e.preventDefault();const v=$("#nfq").value.trim();location.href="products.html"+(v?"?q="+encodeURIComponent(v):"")};

/* ---------- staggered reveal ---------- */
if(!reduce&&"IntersectionObserver" in window){
  const els=$$(".shead,.stc,.acard,.icard,.pgrid>li,.mgrid>li,.mlc,.crcard,.partners>li,.pwall>li,.atiles>li,.scch-in,.rt,.kv>div,.pvb,.split,.mfeat,.mtl>li,.cont-in,.cta-in,.gb-in,.tgrid>li,.tl-head,.tl-stage");
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}}),{rootMargin:"0px 0px -8% 0px"});
  els.forEach(el=>{const sib=el.parentElement?[...el.parentElement.children].indexOf(el):0;el.style.setProperty("--d",Math.min(sib,6)*80+"ms");el.classList.add("rv");io.observe(el)});
}
})();
