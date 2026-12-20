(function(){
'use strict';
var PAGE=document.body.dataset.page, ROOT=document.body.dataset.root||'';
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var CHK=LS.get('d20.chk',{}), STATS=LS.get('d20.stats',{}), ITEMS=LS.get('d20.items',{}), CATALOG=window.ITEM_CATALOG||{pages:{},study:[],total:0};
// Migrate only unambiguous v1 text-derived keys; collided legacy keys are intentionally excluded.
Object.keys(CATALOG.aliases||{}).forEach(function(old){var next=CATALOG.aliases[old];if(ITEMS[old]&&!ITEMS[next])ITEMS[next]=1});
Object.keys(CATALOG.bundles||{}).forEach(function(old){if(ITEMS[old])CATALOG.bundles[old].forEach(function(id){ITEMS[id]=1})});
if(Object.keys(CATALOG.aliases||{}).length||Object.keys(CATALOG.bundles||{}).length)LS.set('d20.items',ITEMS);
function hash(s){var h=5381;for(var i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))|0}return (h>>>0).toString(36)}
function ownerOf(cb){return cb.closest('.lc')||cb.closest('li')||cb.closest('tr')||cb.parentNode}
function textOf(el){var c=el.cloneNode(true);c.querySelectorAll('ul,ol,details,.tbl').forEach(function(n){n.remove()});return c.textContent.replace(/\s+/g,' ').trim().slice(0,160)}
// ---------- checkboxes
var boxes=[].slice.call(document.querySelectorAll('article input.chk'));
var seen={}, mine=CHK[PAGE]||{}, pageIds=(CATALOG.pages&&CATALOG.pages[PAGE])||[];
boxes.forEach(function(cb,index){
  var o=ownerOf(cb), t=textOf(o), h=hash(t); seen[h]=(seen[h]||0)+1; var legacy=h+'.'+seen[h],cid=pageIds[index]||('legacy:'+PAGE+':'+legacy);
  cb.setAttribute('aria-label','Mark complete: '+(t||'study item'));
  cb.dataset.key=cid;
  if(ITEMS[cid]||mine[legacy]){cb.checked=true;if(mine[legacy])ITEMS[cid]=1}
  mark(cb);
  cb.addEventListener('change',function(){
    if(cb.checked)ITEMS[cid]=1;else delete ITEMS[cid];LS.set('d20.items',ITEMS);
    boxes.forEach(function(peer){if(peer!==cb&&peer.dataset.key===cid){peer.checked=cb.checked;mark(peer)}});
    mark(cb);stats()
  });
});
if(boxes.length)LS.set('d20.items',ITEMS);
function mark(cb){var o=ownerOf(cb);if(o&&(o.tagName==='TR'||o.tagName==='LI'||o.tagName==='SPAN'))o.classList.toggle('checked',cb.checked)}
function lcRefs(){document.querySelectorAll('a.lcref[data-lc]').forEach(function(a){a.classList.toggle('solved',!!ITEMS['lc:'+a.dataset.lc])})}
function stats(){
  if(boxes.length){var u={};boxes.forEach(function(b){u[b.dataset.key]=u[b.dataset.key]||b.checked});var ks=Object.keys(u),d=ks.filter(function(k){return u[k]}).length; STATS[PAGE]=[d,ks.length]; LS.set('d20.stats',STATS)}
  var s=STATS[PAGE]||[0,boxes.length]; var pf=document.getElementById('pfill'), pt=document.getElementById('ptext');
  var pb=document.querySelector('.pagebar'); if(pb&&!boxes.length&&!document.querySelector('article details')) pb.classList.add('empty');
  if(pb&&!boxes.length){var b1=pb.querySelector('.pbar'),t1=document.getElementById('ptext');if(b1)b1.style.display='none';if(t1)t1.style.display='none'}
  if(pf){pf.style.width=(s[1]?100*s[0]/s[1]:0)+'%'; pt.textContent=s[0]+' / '+s[1]+' done'}
  navPct(); global(); lcRefs(); lcSummary();
}
function navPct(){document.querySelectorAll('aside.side a[data-page]').forEach(function(a){var s=STATS[a.dataset.page],sp=a.querySelector('.pct');if(!sp)return;if(s&&s[1]){var p=Math.round(100*s[0]/s[1]);sp.textContent=p+'%';sp.classList.toggle('done',p===100)}else sp.textContent=''})}
function totals(filter){var d=0,t=0,v=0;Object.keys(window.PAGES||{}).forEach(function(p){var m=window.PAGES[p]||{};if(m.r)return;if(filter&&!filter(p))return;var s=STATS[p];if(s){d+=s[0];t+=s[1];v++}});return {d:d,t:t,v:v}}
function global(){
  var g=document.getElementById('gfill'); if(g){var study=CATALOG.study||[],d=study.reduce(function(n,id){return n+(ITEMS[id]?1:0)},0),t=study.length;var T=totals();var n=Object.keys(window.PAGES||{}).filter(function(p){var m=window.PAGES[p]||{};return !m.r&&m.n>0}).length;
    g.style.width=(t?100*d/t:0)+'%'; document.getElementById('gtext').textContent='Overall: '+d+' / '+t+' unique study items completed · '+T.v+' of '+n+' trackable pages visited'}
  document.querySelectorAll('.card[data-mod]').forEach(function(c){var m=c.dataset.mod;var T=totals(function(p){return (window.PAGES[p]||{}).m===m});var f=c.querySelector('.pfill');if(f)f.style.width=(T.t?100*T.d/T.t:0)+'%'});
}
// ---------- problem tracker
function lcSummary(){
  var el=document.getElementById('lcSummary'); if(!el)return;
  var seenIds={},tot=[0,0,0,0],done=[0,0,0,0];
  document.querySelectorAll('article .lc input.chk').forEach(function(cb){var id=cb.dataset.key;if(seenIds[id])return;seenIds[id]=1;var d=+((/\bd([0-3])\b/.exec(cb.closest('.lc').className)||[0,0])[1]);tot[d]++;if(cb.checked)done[d]++});
  var T=tot.reduce(function(a,b){return a+b},0),D=done.reduce(function(a,b){return a+b},0);
  el.innerHTML='<b>'+D+' / '+T+'</b> solved · <span class="dot d1"></span>Easy '+done[1]+'/'+tot[1]+' · <span class="dot d2"></span>Medium '+done[2]+'/'+tot[2]+' · <span class="dot d3"></span>Hard '+done[3]+'/'+tot[3];
}
document.querySelectorAll('.lctools .lcfilter button').forEach(function(b){b.onclick=function(){
  document.querySelectorAll('.lctools .lcfilter button').forEach(function(x){x.classList.toggle('on',x===b)});
  var f=b.dataset.f;document.querySelectorAll('article .lc').forEach(function(c){var cb=c.querySelector('input.chk');
    c.style.display=(f==='all'||(f==='todo'&&cb&&!cb.checked)||c.classList.contains(f))?'':'none'})}});
// ---------- flashcards
var fcList=document.getElementById('fcList');
if(fcList){
  document.getElementById('fcShuffle').onclick=function(){var a=[].slice.call(fcList.children);for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}a.forEach(function(x){x.open=false;fcList.appendChild(x)})};
  document.getElementById('fcReveal').onclick=function(){fcList.querySelectorAll('details.fc').forEach(function(d){if(d.style.display!=='none')d.open=true})};
  document.getElementById('fcHide').onclick=function(){fcList.querySelectorAll('details.fc').forEach(function(d){d.open=false})};
  document.querySelectorAll('.fctools .lcfilter button').forEach(function(b){b.onclick=function(){
    document.querySelectorAll('.fctools .lcfilter button').forEach(function(x){x.classList.toggle('on',x===b)});
    var a=b.dataset.a;fcList.querySelectorAll('details.fc').forEach(function(d){d.style.display=(a==='all'||d.dataset.a===a)?'':'none'})}});
}
// ---------- this week (dashboard)
var tw=document.getElementById('thisweek');
if(tw){try{var st=new Date(tw.dataset.start+'T00:00:00'),now=new Date(),wk=Math.floor((now-st)/(7*864e5))+1,months=JSON.parse(tw.dataset.months);
  var n=Math.max(1,Math.min(26,wk)),mo=Object.keys(months).filter(function(m){return months[m][0]<=n&&n<=months[m][1]})[0];
  tw.href='plan/month-'+mo+'/week-'+(n<10?'0':'')+n+'.html';
  tw.querySelector('span').textContent=(wk<1?'Plan starts '+tw.dataset.start+' · preview Week 01':wk>26?'Plan finished · review Week 26':'Week '+n+' of 26 · Month '+mo)}catch(e){}}
// ---------- role filter
var RANK={all:9,sse:1,lead:2,principal:3,architect:3};
function tierOf(el){
  if(el.tagName==='TR'){var cells=[].slice.call(el.children).map(function(c){return c.textContent.trim()});
    for(var i=0;i<cells.length;i++){var m=/^T([123])(\/T[123])?$/.exec(cells[i]);if(m)return +m[1]}
    var first=cells.join(' ');if(/🟢/.test(first))return 3; return 0}
  var t=textOf(el); if(/🟢/.test(t.slice(0,80)))return 3; var m=/\((T[23])\)/.exec(t.slice(0,120)); return m?+m[1][1]:0;
}
function applyRole(){
  var r=document.getElementById('role').value, hide=document.getElementById('hideAbove').checked; LS.set('d20.role',r); LS.set('d20.hide',hide);
  document.body.classList.toggle('hideabove',hide);
  var lim=RANK[r]; document.querySelectorAll('article li, article tbody tr, article h3, article h4').forEach(function(el){var t=el._tier;if(t===undefined)t=el._tier=tierOf(el); el.classList.toggle('above',t>0&&t>lim)});
}
var rs=document.getElementById('role'), ha=document.getElementById('hideAbove');
if(rs){rs.value=LS.get('d20.role','all');ha.checked=LS.get('d20.hide',false);rs.onchange=applyRole;ha.onchange=applyRole;applyRole()}
// ---------- misc UI
var th=document.getElementById('theme'); if(th) th.onclick=function(){var t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;localStorage.setItem('d20.theme',t)};
var nt=document.getElementById('navToggle'); if(nt) nt.onclick=function(){var side=document.getElementById('side'),open=side.classList.toggle('open');nt.setAttribute('aria-expanded',open?'true':'false');nt.setAttribute('aria-label',open?'Close navigation':'Open navigation')};
var ea=document.getElementById('expandAll'), ca=document.getElementById('collapseAll');
if(ea) ea.onclick=function(){document.querySelectorAll('article details').forEach(function(d){d.open=true})};
if(ca) ca.onclick=function(){document.querySelectorAll('article details').forEach(function(d){d.open=false})};
var act=document.querySelector('aside.side a.active'); if(act) act.scrollIntoView({block:'center'});
if(location.hash){var tgt=document.getElementById(decodeURIComponent(location.hash.slice(1)));var p=tgt&&tgt.closest('details');while(p){p.open=true;p=p.parentElement.closest('details')}}
// ---------- search
var q=document.getElementById('q'), box=document.getElementById('results'), sel=-1;
function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function search(){
  var v=q.value.trim().toLowerCase(); sel=-1; if(v.length<2){box.style.display='none';q.setAttribute('aria-expanded','false');return}
  var terms=v.split(/\s+/), out=[];
  (window.SEARCH||[]).forEach(function(c){var hay=(c.t+' '+c.h+' '+c.x).toLowerCase(),sc=0;
    for(var i=0;i<terms.length;i++){if(hay.indexOf(terms[i])<0)return; if(c.h.toLowerCase().indexOf(terms[i])>=0)sc+=5; if(c.t.toLowerCase().indexOf(terms[i])>=0)sc+=3; sc+=1}
    out.push([sc,c])});
  out.sort(function(a,b){return b[0]-a[0]}); out=out.slice(0,40);
  box.innerHTML=out.length?out.map(function(o){var c=o[1],x=c.x,i=x.toLowerCase().indexOf(terms[0]),snip=esc(x.slice(Math.max(0,i-60),i+140));
    terms.forEach(function(t){snip=snip.replace(new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});
    return '<a href="'+ROOT+c.p+(c.a?'#'+c.a:'')+'"><div class="rg">'+esc(c.g)+' › '+esc(c.t)+'</div><div class="rt">'+esc(c.h)+'</div><div class="rx">…'+snip+'…</div></a>'}).join(''):'<a>No results</a>';
  box.style.display='block';q.setAttribute('aria-expanded','true');
}
if(q){q.addEventListener('input',search);q.addEventListener('focus',search);
  q.addEventListener('keydown',function(e){var as=box.querySelectorAll('a[href]');if(e.key==='ArrowDown'||e.key==='ArrowUp'){sel=Math.max(0,Math.min(as.length-1,sel+(e.key==='ArrowDown'?1:-1)));as.forEach(function(a,i){a.classList.toggle('sel',i===sel)});e.preventDefault()}else if(e.key==='Enter'&&as.length){location.href=as[Math.max(sel,0)].getAttribute('href')}else if(e.key==='Escape'){box.style.display='none';q.blur()}});
  document.addEventListener('click',function(e){if(!e.target.closest('.search'))box.style.display='none'});
  document.addEventListener('keydown',function(e){if(e.key==='/'&&document.activeElement!==q&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();q.focus()}});}
// ---------- progress page
var pt=document.getElementById('progressTable');
if(pt){
  var groups={},order=[];Object.keys(window.PAGES).forEach(function(p){var m=window.PAGES[p];if(m.r)return;if(!groups[m.g]){groups[m.g]=[];order.push(m.g)}groups[m.g].push(p)});
  var h='';order.forEach(function(g){var T=totals(function(p){return window.PAGES[p].g===g});
    h+='<h2>'+esc(g)+' <small style="font-weight:400;color:var(--mut)">'+T.d+' / '+T.t+'</small></h2><div class="tbl"><table><tr><th>Page</th><th>Done</th><th style="width:240px">Progress</th></tr>';
    groups[g].forEach(function(p){var s=STATS[p],pc=s&&s[1]?Math.round(100*s[0]/s[1]):0;
      h+='<tr><td><a href="'+p+'">'+esc(window.PAGES[p].t)+'</a></td><td>'+(s?s[0]+' / '+s[1]:'<span style="color:var(--mut)">not visited</span>')+'</td><td><div class="pbar" style="width:220px"><div class="pfill" style="width:'+pc+'%"></div></div></td></tr>'});
    h+='</table></div>'});
  pt.innerHTML=h;
  document.getElementById('exportBtn').onclick=function(){var data={items:ITEMS,chk:CHK,stats:STATS,role:LS.get('d20.role','all'),exported:new Date().toISOString()};var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:'application/json'}));a.download='interview-prep-progress-'+new Date().toISOString().slice(0,10)+'.json';a.click()};
  document.getElementById('importFile').onchange=function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var d=JSON.parse(r.result);LS.set('d20.items',d.items||{});LS.set('d20.chk',d.chk||{});LS.set('d20.stats',d.stats||{});alert('Progress imported.');location.reload()}catch(x){alert('Invalid file')}};r.readAsText(f)};
  document.getElementById('resetBtn').onclick=function(){if(confirm('Erase ALL progress in this browser? Export first if unsure.')){localStorage.removeItem('d20.items');localStorage.removeItem('d20.chk');localStorage.removeItem('d20.stats');location.reload()}};
}
stats();
})();
