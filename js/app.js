(function(){
var T=window.TOPICS, app=document.getElementById('app'), crumb=document.getElementById('crumb');
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a};
var norm=function(s){return s.toLowerCase().replace(/[^a-zα-ω]/g,'')};
var store={get:function(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var bi=function(en,he,extra){return '<div class="bi '+(extra||'')+'"><div class="en">'+en+'</div><div class="he">'+he+'</div></div>'};
function record(tid,mode,ok){var k='p:'+tid+':'+mode,p=store.get(k)||{c:0,n:0};p.n++;if(ok)p.c++;store.set(k,p)}
function prog(tid,mode){var p=store.get('p:'+tid+':'+mode);return p?p.c+'/'+p.n:'–'}

function home(){crumb.textContent='';
  app.innerHTML='<h1>Lessons · שיעורים</h1>'+T.map(function(t){return '<a class="tile" href="#/t/'+t.id+'">'+esc(t.title.en)+'<small>'+esc(t.title.he)+'</small></a>'}).join('<div style="height:10px"></div>');}
function menu(t){crumb.textContent=t.title.en;
  var m=[['summary','Summary · סיכום','Terms + processes · מונחים ותהליכים',''],['cards','Flashcards · כרטיסיות','Flip and self-test · הפוך ובדוק','g'],['mcq','Multiple choice · בחירה','Score '+prog(t.id,'mcq'),'o'],['fill','Fill the term · השלמה','Score '+prog(t.id,'fill'),'p'],['order','Order the process · סדר תהליך','Score '+prog(t.id,'order'),''],['mnemo','Memory tricks · שיטות זיכרון','Images and mnemonics · תמונות','g']];
  app.innerHTML='<h1>'+esc(t.title.en)+'</h1><div class="he"><h1>'+esc(t.title.he)+'</h1></div><div class="menu">'+m.map(function(x){return '<a class="tile '+x[3]+'" href="#/t/'+t.id+'/'+x[0]+'">'+x[1]+'<small>'+x[2]+'</small></a>'}).join('')+'</div>'+
  '<h2>Links to earlier topics · קישור לנושאים קודמים</h2>'+t.links.map(function(l){return '<p class="link">🔗 '+esc(l)+'</p>'}).join('');}
function summary(t){
  var rows=t.terms.map(function(x){return '<tr><td class="t">'+esc(x.en)+'</td><td>'+esc(x.d)+'</td><td class="he">'+esc(x.he)+'</td></tr>'}).join('');
  var procs=t.processes.map(function(p){var h=bi('<h2>'+esc(p.title.en)+'</h2>','<h2>'+esc(p.title.he)+'</h2>');
    h+=p.steps.map(function(s,i){return (i?bi('<div class="arrow">↓</div>','<div class="arrow">↓</div>'):'')+bi('<div class="nd">'+esc(s.en)+'</div>','<div class="nd">'+esc(s.he)+'</div>')}).join('');return h}).join('');
  app.innerHTML='<h1>Summary · סיכום</h1><h2>Terms · מונחים</h2><table><tr><th>Term</th><th>English definition</th><th class="he">הסבר בעברית</th></tr>'+rows+'</table><h2>Processes · תהליכים</h2>'+procs;}
function cards(t){var deck=shuffle(t.terms),i=0,flip=false;
  function draw(){var x=deck[i];app.innerHTML='<h1>Flashcards · כרטיסיות</h1><p class="score">'+(i+1)+' / '+deck.length+' · tap the card to flip · לחצי להפוך</p><div class="card" id="c">'+(flip?bi('<p>'+esc(x.d)+'</p>','<p>'+esc(x.he)+'</p>'):'<h3>'+esc(x.en)+'</h3><p class="score">What is it? · מה זה?</p>')+'</div><p><button class="btn alt" id="pv">← Back</button><button class="btn" id="nx">Next →</button></p>';
    document.getElementById('c').onclick=function(){flip=!flip;draw()};
    document.getElementById('nx').onclick=function(){i=(i+1)%deck.length;flip=false;draw()};
    document.getElementById('pv').onclick=function(){i=(i-1+deck.length)%deck.length;flip=false;draw()}}
  draw();}
function mcq(t){var qs=shuffle(t.mcq),i=0,ok=0,seen=0;
  function draw(){if(i>=qs.length){app.innerHTML='<h1>Done · סיימנו</h1><p class="score">'+ok+' / '+qs.length+'</p><button class="btn" id="re">Again · שוב</button>';document.getElementById('re').onclick=function(){mcq(t)};return}
    var q=qs[i],opts=shuffle(q.opts.map(function(o,k){return{o:o,c:k===q.a}})),answered=false;
    app.innerHTML='<p class="score">Q'+(i+1)+' / '+qs.length+' · Correct so far · נכון עד כה: '+ok+'</p><div class="bar"><i style="width:'+(i/qs.length*100)+'%"></i></div>'+bi('<h2>'+esc(q.q.en)+'</h2>','<h2>'+esc(q.q.he)+'</h2>')+'<div id="o">'+opts.map(function(x,k){return '<button class="opt" data-k="'+k+'">'+bi(esc(x.o.en),esc(x.o.he))+'</button>'}).join('')+'</div><div id="w"></div>';
    Array.prototype.forEach.call(document.querySelectorAll('.opt'),function(b){b.onclick=function(){if(answered)return;answered=true;var x=opts[+b.dataset.k];record(t.id,'mcq',x.c);if(x.c)ok++;
      Array.prototype.forEach.call(document.querySelectorAll('.opt'),function(bb){if(opts[+bb.dataset.k].c)bb.classList.add('ok')});if(!x.c)b.classList.add('bad');
      document.getElementById('w').innerHTML='<div class="why"><b>'+(x.c?'Correct · נכון':'Not quite · לא בדיוק')+'</b>'+bi(esc(q.why.en),esc(q.why.he))+'</div><button class="btn" id="n">Next · הבא</button>';
      document.getElementById('n').onclick=function(){i++;draw()}}})}
  draw();}
function fill(t){var qs=shuffle(t.fill),i=0,ok=0;
  function draw(){if(i>=qs.length){app.innerHTML='<h1>Done · סיימנו</h1><p class="score">'+ok+' / '+qs.length+'</p><button class="btn" id="re">Again · שוב</button>';document.getElementById('re').onclick=function(){fill(t)};return}
    var q=qs[i];app.innerHTML='<p class="score">'+(i+1)+' / '+qs.length+'</p><h2>Which term? · איזה מונח?</h2>'+bi('<p>'+esc(q.p.en)+'</p>','<p>'+esc(q.p.he)+'</p>')+'<input class="txt" id="a" placeholder="Type the English term · כתבי את המונח באנגלית" autocomplete="off" autocapitalize="none"><div id="w"></div><button class="btn" id="go">Check · בדיקה</button>';
    var inp=document.getElementById('a'),done=false;
    function check(){if(done){i++;draw();return}var good=q.ans.some(function(a){return norm(a)===norm(inp.value)});done=true;record(t.id,'fill',good);if(good)ok++;
      document.getElementById('w').innerHTML='<div class="why"><b>'+(good?'Correct · נכון':'Not quite · לא בדיוק')+'</b><p>Answer · תשובה: <b>'+esc(q.ans[0])+'</b></p></div>';document.getElementById('go').textContent='Next · הבא'}
    document.getElementById('go').onclick=check;inp.onkeydown=function(e){if(e.key==='Enter')check()};inp.focus()}
  draw();}
function order(t){var ps=shuffle(t.processes),i=0,ok=0;
  function draw(){if(i>=ps.length){app.innerHTML='<h1>Done · סיימנו</h1><p class="score">'+ok+' / '+ps.length+'</p><button class="btn" id="re">Again · שוב</button>';document.getElementById('re').onclick=function(){order(t)};return}
    var p=ps[i],steps=shuffle(p.steps.map(function(s,k){return{s:s,k:k}})),chosen=[],done=false;
    function paint(){app.innerHTML='<p class="score">'+(i+1)+' / '+ps.length+'</p>'+bi('<h2>'+esc(p.title.en)+'</h2>','<h2>'+esc(p.title.he)+'</h2>')+'<p class="score">Tap the steps in the right order · לחצי על השלבים לפי הסדר</p><div>'+steps.map(function(x){var n=chosen.indexOf(x.k);return '<button class="opt" data-k="'+x.k+'" '+(n>=0||done?'disabled':'')+'>'+(n>=0?'<b>'+(n+1)+'</b> ':'')+bi(esc(x.s.en),esc(x.s.he))+'</button>'}).join('')+'</div><div id="w"></div>'+(done?'':'<button class="btn alt" id="rs">Reset · איפוס</button>');
      Array.prototype.forEach.call(document.querySelectorAll('.opt'),function(b){b.onclick=function(){chosen.push(+b.dataset.k);if(chosen.length===steps.length)finish();else paint()}});
      var rs=document.getElementById('rs');if(rs)rs.onclick=function(){chosen=[];paint()}}
    function finish(){done=true;var good=chosen.every(function(k,n){return k===n});record(t.id,'order',good);if(good)ok++;paint();
      document.getElementById('w').innerHTML='<div class="why"><b>'+(good?'Correct · נכון':'Not quite · לא בדיוק')+'</b><p>Correct order · הסדר הנכון:</p>'+p.steps.map(function(s,n){return bi('<p>'+(n+1)+'. '+esc(s.en)+'</p>','<p>'+(n+1)+'. '+esc(s.he)+'</p>')}).join('')+'</div><button class="btn" id="n">Next · הבא</button>';
      document.getElementById('n').onclick=function(){i++;draw()}}
    paint()}
  draw();}
function mnemo(t){app.innerHTML='<h1>Memory tricks · שיטות זיכרון</h1>'+t.mnemo.map(function(m){return '<h2>'+esc(m.t)+'</h2>'+bi('<p>'+esc(m.en)+'</p>','<p>'+esc(m.he)+'</p>')}).join('');}
function route(){var h=location.hash.replace(/^#\/?/,'').split('/');window.scrollTo(0,0);
  if(h[0]!=='t'){return home()}var t=T.filter(function(x){return x.id===h[1]})[0];if(!t)return home();
  var f={summary:summary,cards:cards,mcq:mcq,fill:fill,order:order,mnemo:mnemo}[h[2]];
  if(f){crumb.textContent=t.title.en;f(t);var b=document.createElement('p');b.innerHTML='<a class="link" href="#/t/'+t.id+'">← Menu · תפריט</a>';app.appendChild(b)}else menu(t)}
window.addEventListener('hashchange',route);route();
})();
