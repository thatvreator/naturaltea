(function(){
'use strict';
var PAGE=48, all=[], view=[], shown=0;
var $=function(id){return document.getElementById(id)};
var fmt=function(n){return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ')+" so'm"};
var NOIMG='<div class="noimg"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M32 8c14 10 18 24 10 38-5 8-16 10-21 3-8-11-5-29 11-41z"/><path d="M32 18v36"/></svg>Rasm yo\'q</div>';
var MINB=3, state={q:'',kind:'',brand:'',sort:'def'};

function norm(s){return s.toLowerCase().replace(/[‘’`ʻʼ']/g,"'")}
function card(p){
  var b=document.createElement('button');b.type='button';b.className='card';b.dataset.id=p.id;
  b.setAttribute('aria-label',p.name+', '+fmt(p.price));
  var img=p.img?'<img loading="lazy" decoding="async" alt="'+esc(p.name)+'" src="'+p.img+'">':NOIMG;
  b.innerHTML='<div class="ph-img">'+img+(p.pack?'<span class="pk">'+esc(p.pack)+'</span>':'')+'</div>'+
   '<div class="info"><span class="tag">'+esc(p.brand)+'</span><h3>'+esc(p.name)+'</h3>'+
   '<div class="rows"><div><span>Dona narxi</span><b>'+fmt(p.price)+'</b></div>'+
   '<div><span>1 blokda</span><b>'+p.qty+' dona</b></div>'+
   '<div class="big"><span>Blok narxi</span><b>'+fmt(p.block)+'</b></div></div><span class="ord" data-ord="1">Buyurtma berish</span></div>';
  var im=b.querySelector('img');
  if(im)im.addEventListener('error',function(){im.parentNode.innerHTML=NOIMG+(p.pack?'<span class="pk">'+esc(p.pack)+'</span>':'')});
  return b;
}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

function apply(){
  var q=norm(state.q.trim()).split(/\s+/).filter(Boolean);
  view=all.filter(function(p){
    if(state.kind&&p.kind!==state.kind)return false;
    if(state.brand&&p.bgroup!==state.brand)return false;
    for(var i=0;i<q.length;i++){if(p.s.indexOf(q[i])<0)return false}
    return true;
  });
  var s=state.sort;
  if(s==='name')view.sort(function(a,b){return a.name.localeCompare(b.name)});
  else if(s==='pa')view.sort(function(a,b){return a.price-b.price});
  else if(s==='pd')view.sort(function(a,b){return b.price-a.price});
  else if(s==='ba')view.sort(function(a,b){return a.block-b.block});
  else if(s==='bd')view.sort(function(a,b){return b.block-a.block});
  else view.sort(function(a,b){return (b.brand==='Natural')-(a.brand==='Natural')||a.id-b.id});
  shown=0;$('grid').innerHTML='';more();
  $('count').textContent=view.length+" ta mahsulot topildi";
  $('empty').hidden=view.length>0;
  document.querySelectorAll('.chip').forEach(function(c){c.classList.toggle('on',c.dataset.v===state.brand)});
}
function more(){
  var f=document.createDocumentFragment(),end=Math.min(shown+PAGE,view.length);
  for(var i=shown;i<end;i++)f.appendChild(card(view[i]));
  $('grid').appendChild(f);shown=end;$('more').hidden=shown>=view.length;
}
function opts(sel,vals){vals.forEach(function(v){var o=document.createElement('option');o.value=v;o.textContent=v;sel.appendChild(o)})}

function tgLink(p){return 'https://t.me/Fayzullo_adc?text='+encodeURIComponent('Assalomu alaykum! Buyurtma bermoqchiman: '+p.name+' ('+fmt(p.price)+', blok: '+p.qty+' dona, '+fmt(p.block)+')')}
function openM(p){
  $('m-img').innerHTML=p.img?'<img alt="'+esc(p.name)+'" src="'+p.img+'">':NOIMG;
  var im=$('m-img').querySelector('img');if(im)im.addEventListener('error',function(){$('m-img').innerHTML=NOIMG});
  $('m-brand').textContent=p.brand;$('m-title').textContent=p.name;
  var rows=[['Dona narxi',fmt(p.price)],['1 blokda',p.qty+' dona'],['Blok narxi',fmt(p.block),1]];
  if(p.pack)rows.unshift(['Qadoq',p.pack]);
  $('m-prices').innerHTML=rows.map(function(r){return '<div'+(r[2]?' class="hl"':'')+'><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd></div>'}).join('');
  $('m-tg').href=tgLink(p);
  $('modal').hidden=false;document.body.style.overflow='hidden';$('mx').focus();
}
function closeM(){$('modal').hidden=true;document.body.style.overflow=''}

fetch('data/products.json?v=3').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){
  var cnt={};d.forEach(function(p){cnt[p.brand]=(cnt[p.brand]||0)+1});
  d.forEach(function(p){p.bgroup=cnt[p.brand]>=MINB?p.brand:'Boshqa brendlar';p.s=norm(p.name+' '+p.brand+' '+p.kind+' '+p.pack)});
  all=d;
  var kinds=Array.from(new Set(d.map(function(p){return p.kind}))).sort();
  var brands=Object.keys(cnt).filter(function(b){return cnt[b]>=MINB}).sort(function(a,b){return cnt[b]-cnt[a]});
  brands.push('Boshqa brendlar');
  opts($('kind'),kinds);opts($('brand'),brands);
  var ch=$('chips');
  var bc=$('bcar');
  brands.forEach(function(b){var n=b==='Boshqa brendlar'?d.filter(function(p){return p.bgroup===b}).length:cnt[b];var c=document.createElement('button');c.type='button';c.className='bcard chip';c.dataset.v=b;c.innerHTML='<b>'+esc(b)+'</b><span>'+n+' ta mahsulot</span>';
    c.addEventListener('click',function(){state.brand=state.brand===b?'':b;$('brand').value=state.brand;apply();if(state.brand)$('catalog').scrollIntoView({behavior:'smooth'})});bc.appendChild(c)});
  $('bp').addEventListener('click',function(){bc.scrollBy({left:-420,behavior:'smooth'})});$('bn').addEventListener('click',function(){bc.scrollBy({left:420,behavior:'smooth'})});
  apply();
}).catch(function(e){
  $('count').textContent="Katalogni yuklab bo'lmadi. Sahifani yangilang.";
  console.error(e);
});

var t;
$('q').addEventListener('input',function(){clearTimeout(t);var v=this.value;t=setTimeout(function(){state.q=v;apply()},150)});
$('kind').addEventListener('change',function(){state.kind=this.value;apply()});
$('brand').addEventListener('change',function(){state.brand=this.value;apply()});
$('sort').addEventListener('change',function(){state.sort=this.value;apply()});
$('more').addEventListener('click',more);
$('reset').addEventListener('click',function(){state={q:'',kind:'',brand:'',sort:'def'};$('q').value='';$('kind').value='';$('brand').value='';$('sort').value='def';apply()});
$('grid').addEventListener('click',function(e){var c=e.target.closest('.card');if(!c)return;var id=+c.dataset.id;if(e.target.closest('[data-ord]')){for(var j=0;j<all.length;j++)if(all[j].id===id){window.open(tgLink(all[j]),'_blank','noopener');break}return}for(var i=0;i<all.length;i++)if(all[i].id===id){openM(all[i]);break}});
$('mx').addEventListener('click',closeM);
$('modal').addEventListener('click',function(e){if(e.target===this)closeM()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('modal').hidden)closeM()});
})();
