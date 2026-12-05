(function(){
"use strict";
var DAY=86400000, KEY="gate-forest-v2", OLD="gate-forest-v1";
var T=window.TEMPLATES, Tr=window.Tree, QUOTES=window.QUOTES||[];
var REDUCED=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function uid(){return Math.random().toString(36).slice(2,9)}
function parse(iso){var p=String(iso||"").split("-");if(p.length!==3)return null;var d=new Date(+p[0],+p[1]-1,+p[2]);return isNaN(d)?null:d}
function today(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
function fmt(d){return d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})}
function fmtS(d){return d.toLocaleDateString("en-IN",{day:"numeric",month:"short"})}
function num(v,def){v=parseFloat(v);return isNaN(v)?def:v}

/* ---------- model ---------- */
var QUOTE_FALLBACK=["A tree is a day. Plant today's."];
var LEVELS=[[0,"Seed"],[.04,"Sprout"],[.1,"Sapling"],[.2,"Young grove"],[.33,"Grove keeper"],[.5,"Woodland"],[.7,"Forest warden"],[.9,"Ancient forest"]];
var REWARDS={25:"A good coffee or chai",50:"A movie night",75:"A day trip or favourite meal",100:"Something you have wanted for a long time"};
var DB;

function makeSession(key,opts){
  opts=opts||{};
  var tpl=T[key]||T.blank, start=opts.start||tpl.start;
  var days=tpl.build(parse(start)).map(function(d){
    return {title:d.title,tasks:d.tasks.map(function(t){return {id:uid(),t:t.t,tag:t.tag||"Task",done:false}})};
  });
  return {id:opts.id||(key==="gate"?"gate":uid()),tpl:key,name:opts.name||tpl.name,emoji:tpl.emoji,
    start:start,exam:tpl.exam||"",examLabel:tpl.examLabel,goalLabel:tpl.goalLabel,unit:tpl.unit,
    base:tpl.base,target:tpl.target,mapping:!!tpl.mapping,style:"oak",days:days,rest:{},freezes:2,
    focus:0,notes:{},letter:"",rewards:{25:REWARDS[25],50:REWARDS[50],75:REWARDS[75],100:REWARDS[100]},got:{}};
}
function migrateV1(s){
  try{
    var raw=localStorage.getItem(OLD);if(!raw)return;
    var o=JSON.parse(raw);if(!o||!o.done)return;
    var ids=Array.isArray(o.done)?o.done:Object.keys(o.done);
    ids.forEach(function(id){var p=String(id).split("-"),d=s.days[+p[0]];if(d&&d.tasks[+p[1]])d.tasks[+p[1]].done=true});
  }catch(e){}
}
function load(){
  try{var raw=localStorage.getItem(KEY);if(raw){var o=JSON.parse(raw);if(o&&o.sessions&&o.sessions.length){DB=o;return}}}catch(e){}
  var g=makeSession("gate");migrateV1(g);
  DB={v:2,active:"gate",theme:"auto",sound:true,sessions:[g]};
}
var saveFail=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB));saveFail=false}catch(e){saveFail=true}}
function cur(){for(var i=0;i<DB.sessions.length;i++)if(DB.sessions[i].id===DB.active)return DB.sessions[i];DB.active=DB.sessions[0].id;return DB.sessions[0]}

function dayDate(s,i){var d=parse(s.start)||today();return new Date(d.getFullYear(),d.getMonth(),d.getDate()+i)}
function rawIdx(s){return Math.round((today()-(parse(s.start)||today()))/DAY)}
function todayIdx(s){return Math.max(0,Math.min(s.days.length-1,rawIdx(s)))}
function doneCount(d){var c=0;d.tasks.forEach(function(t){if(t.done)c++});return c}
function isRest(s,i){return !!s.rest[i]}
function complete(s,i){var d=s.days[i];return isRest(s,i)||(d.tasks.length>0&&doneCount(d)===d.tasks.length)}
function dayP(d){return d.tasks.length?doneCount(d)/d.tasks.length:0}
function totals(s){var t=0,d=0;s.days.forEach(function(x){t+=x.tasks.length;d+=doneCount(x)});return {t:t,d:d}}
function progress(s){var x=totals(s);return x.t?x.d/x.t:0}
function projection(s){return s.base+(s.target-s.base)*progress(s)}
function trees(s){var c=0;s.days.forEach(function(d,i){if(complete(s,i))c++});return c}
function streak(s){var k=todayIdx(s);if(rawIdx(s)<0)return 0;if(!complete(s,k))k--;var n=0;while(k>=0&&complete(s,k)){n++;k--}return n}
function bestStreak(s){var b=0,r=0;s.days.forEach(function(d,i){if(complete(s,i)){r++;if(r>b)b=r}else r=0});return b}
function xp(s){var x=totals(s);return x.d*10+trees(s)*50+Math.round(s.focus)*2}
function maxXp(s){var x=totals(s);return Math.max(1,x.t*10+s.days.length*50)}
function level(s){var f=xp(s)/maxXp(s),i=0;LEVELS.forEach(function(l,k){if(f>=l[0])i=k});var nx=LEVELS[i+1];return {name:LEVELS[i][1],n:i+1,next:nx?nx[1]:null,need:nx?Math.ceil(nx[0]*maxXp(s))-xp(s):0}}
function freezesLeft(s){var u=0;for(var k in s.rest)if(s.rest[k])u++;return s.freezes-u}

var MS=[[26,350],[32,400],[40,500],[50,600],[56,700],[65,800],[75,900],[100,1000]];
var MA=[[26,15000],[32,5000],[40,2000],[45,1300],[50,800],[56,400],[65,150],[75,30],[100,1]];
function interp(arr,x,lg){
  if(x<=arr[0][0])return arr[0][1];
  for(var i=1;i<arr.length;i++){if(x<=arr[i][0]){var x0=arr[i-1][0],y0=arr[i-1][1],x1=arr[i][0],y1=arr[i][1],f=(x-x0)/(x1-x0);return lg?Math.exp(Math.log(y0)+f*(Math.log(y1)-Math.log(y0))):y0+f*(y1-y0)}}
  return arr[arr.length-1][1];
}
function roundAir(a){return a>=1000?Math.round(a/100)*100:Math.round(a/50)*50}

/* ---------- ui state ---------- */
var ui={editing:false,openG:{},openD:{},focusId:null,lastProj:null,lastSess:null};
var timer={run:false,mode:"focus",len:25,left:25*60,end:0,iv:null};

/* ---------- sound + toast + burst ---------- */
var AC=null;
function beep(freqs){
  if(!DB.sound)return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    var t=AC.currentTime;
    freqs.forEach(function(f,i){var o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.value=f;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(0.0001,t+i*0.12);g.gain.exponentialRampToValueAtTime(0.12,t+i*0.12+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+i*0.12+0.35);o.start(t+i*0.12);o.stop(t+i*0.12+0.4)});
  }catch(e){}
}
var toastT;
function toast(msg){var el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastT);toastT=setTimeout(function(){el.classList.remove("show")},2600)}
function burst(n){
  if(REDUCED)return;
  var b=$("burst");if(!b)return;
  for(var i=0;i<(n||18);i++){
    var s=document.createElement("span");s.className="leafp";
    s.style.left=(10+Math.random()*80)+"%";s.style.setProperty("--dx",((Math.random()-0.5)*200)+"px");
    s.style.animationDelay=(Math.random()*0.3)+"s";
    s.style.background=["var(--leaf)","var(--leaf-light)","var(--gold)"][i%3];
    b.appendChild(s);
  }
  setTimeout(function(){b.innerHTML=""},2000);
}

/* ---------- render ---------- */
function taskRow(s,di,t,pre){
  if(ui.editing){
    return '<li class="erow"><input type="text" value="'+esc(t.t)+'" data-ed="task" data-d="'+di+'" data-t="'+t.id+'" id="e-'+pre+t.id+'" aria-label="Task text"><input class="tg" type="text" value="'+esc(t.tag)+'" data-ed="tag" data-d="'+di+'" data-t="'+t.id+'" aria-label="Subject tag"><button class="ic sm warn" data-act="deltask" data-d="'+di+'" data-t="'+t.id+'" aria-label="Delete task" type="button">✕</button></li>';
  }
  return '<li class="task"><label for="'+pre+t.id+'"><input class="tk" type="checkbox" id="'+pre+t.id+'" data-d="'+di+'" data-t="'+t.id+'"'+(t.done?" checked":"")+'><span class="tx">'+esc(t.t)+'</span><span class="blk">'+esc(t.tag)+'</span></label></li>';
}
function renderSessions(){
  var h="";
  DB.sessions.forEach(function(s){
    h+='<button class="stab" role="tab" type="button" data-act="sess" data-sid="'+s.id+'" aria-selected="'+(s.id===DB.active)+'"><span aria-hidden="true">'+esc(s.emoji)+'</span>'+esc(s.name)+'<small>'+Math.round(progress(s)*100)+'%</small></button>';
  });
  h+='<button class="stab add" type="button" data-act="newsess">+ New session</button>';
  $("sessbar").innerHTML=h;
}
function renderTools(){
  $("tools").innerHTML=
   '<button type="button" data-act="edit" aria-pressed="'+ui.editing+'" class="'+(ui.editing?"pri":"")+'">'+(ui.editing?"✔ Done editing":"✏️ Edit plan")+'</button>'+
   '<button type="button" data-act="settings">⚙ Session settings</button><span class="sp"></span>'+
   '<button type="button" data-act="sound" aria-pressed="'+DB.sound+'" aria-label="Sound">'+(DB.sound?"🔔 Sound on":"🔕 Sound off")+'</button>'+
   '<button type="button" data-act="theme" aria-label="Theme">'+({auto:"🌗 Auto",light:"☀️ Light",dark:"🌙 Dark"}[DB.theme])+'</button>'+
   (deferredPrompt?'<button type="button" data-act="install" class="pri">⬇ Install app</button>':'');
}
function renderHeader(s){
  $("title").textContent=s.name;
  var d0=dayDate(s,0),d1=dayDate(s,s.days.length-1);
  $("sub").textContent=s.days.length+" days, one tree a day. "+fmtS(d0)+" to "+fmtS(d1)+".";
  var ex=parse(s.exam),box=$("count");
  if(ex){var left=Math.round((ex-today())/DAY);box.style.display="";$("cd").textContent=left>0?left:0;$("cdl").textContent=left>0?"days to "+s.examLabel:s.examLabel+" has arrived"}
  else{var l2=Math.round((d1-today())/DAY);box.style.display="";$("cd").textContent=l2>0?l2:0;$("cdl").textContent=l2>0?"days left in this session":"session finished"}
  var ri=rawIdx(s),b=$("banner");
  if(ri<0){b.style.display="";b.textContent="Starts in "+(-ri)+" day"+(-ri===1?"":"s")+". Today shows Day 1 so you can preview the plan."}
  else if(!ui.editing&&rawIdx(s)>s.days.length-1){b.style.display="";b.textContent="This session's dates are over. You can still tick tasks, or change the start date in Session settings."}
  else if(ui.editing){b.style.display="";b.textContent="Edit mode: change any text, add or delete tasks and days. Changes save automatically."}
  else b.style.display="none";
}
function renderHero(s){
  var ti=todayIdx(s),d=s.days[ti],tp=dayP(d),prog=progress(s),p=projection(s);
  $("treewrap").innerHTML=Tr.treeSVG(isRest(s,ti)?0.5:tp,s.style);
  var left=d.tasks.length-doneCount(d);
  $("treecap").innerHTML=isRest(s,ti)?'<b>Rest day.</b> The tree sleeps and your streak is safe.':(left===0&&d.tasks.length?'<b>Tree planted.</b> Day '+(ti+1)+' is done.':'Day '+(ti+1)+' tree: <b>'+doneCount(d)+' of '+d.tasks.length+'</b> done, '+left+' to go.');
  var lo=Math.max(0,p*0.88),hi=Math.min(s.mapping?100:s.target,p*1.1),line="";
  if(s.mapping){
    if(p<27)line=" Below the qualifying mark (about 26). Keep ticking.";
    else line=" About GATE score <b>"+(Math.round(interp(MS,p,false)/10)*10)+"</b> and AIR <b>~"+roundAir(interp(MA,p,true)).toLocaleString("en-IN")+"</b>.";
  }
  var lv=level(s),tr=trees(s),st=streak(s),pct=Math.round(prog*100);
  var xpF=Math.min(100,xp(s)/maxXp(s)*100);
  var unit=s.unit==="marks"?"/ "+(T.gate.outOf):"%";
  $("stats").innerHTML=
   '<div><div class="eyebrow">'+esc(s.goalLabel)+'</div><div class="big"><span id="pm">'+(ui.lastProj===null?p.toFixed(1):ui.lastProj.toFixed(1))+'</span><small>'+unit+'</small></div>'+
   '<p class="meta">'+(s.mapping?'Likely range <b>'+lo.toFixed(0)+' to '+hi.toFixed(0)+'</b>.'+line:'Goes from '+s.base+' toward '+s.target+' as you finish the plan.')+'</p></div>'+
   '<div><div class="eyebrow">Plan completed</div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><i style="width:'+(prog*100).toFixed(1)+'%"></i></div><p class="meta"><b>'+pct+'%</b> · '+totals(s).d+' of '+totals(s).t+' tasks</p></div>'+
   '<div class="row3"><div class="mini"><b>'+st+(st>=3?" 🔥":"")+'</b><span>day streak</span></div><div class="mini"><b>'+tr+' / '+s.days.length+'</b><span>trees planted</span></div><div class="mini"><b style="font-size:1.05rem;padding-top:4px">'+lv.name+'</b><span>level '+lv.n+'</span></div></div>'+
   '<div><div class="eyebrow">'+xp(s)+' XP'+(lv.next?' · '+lv.need+' to '+lv.next:'')+'</div><div class="bar xpbar"><i style="width:'+xpF.toFixed(1)+'%"></i></div></div>';
  tween($("pm"),ui.lastProj===null?p:ui.lastProj,p);ui.lastProj=p;
}
function tween(el,from,to){
  if(!el)return;
  if(REDUCED||from===to){el.textContent=to.toFixed(1);return}
  var t0=null,dur=600;
  function step(t){if(!t0)t0=t;var f=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-f,3);el.textContent=(from+(to-from)*e).toFixed(1);if(f<1)requestAnimationFrame(step)}
  requestAnimationFrame(step);
}
function renderToday(s){
  var ti=todayIdx(s),d=s.days[ti],q=(QUOTES.length?QUOTES:QUOTE_FALLBACK)[ti%(QUOTES.length||1)];
  var h='<div class="today-head"><h3>Day '+(ti+1)+' · '+fmt(dayDate(s,ti))+'</h3><span class="wk-s">'+esc(d.title)+'</span></div>';
  h+='<p class="quote">'+esc(q)+'</p>';
  if(isRest(s,ti)&&!ui.editing)h+='<p class="banner">Rest day is on. No tasks needed today. Come back tomorrow.</p>';
  h+='<ul class="tasks">';
  d.tasks.forEach(function(t){h+=taskRow(s,ti,t,"t-")});
  h+='</ul>';
  if(ui.editing)h+='<div class="btns"><button class="sm" type="button" data-act="addtask" data-d="'+ti+'">+ Add task</button></div>';
  else{
    h+='<div class="btns"><button class="sm" type="button" data-act="rest" data-d="'+ti+'" aria-pressed="'+isRest(s,ti)+'">😴 '+(isRest(s,ti)?"Undo rest day":"Take a rest day")+'</button><span class="fine">'+freezesLeft(s)+' rest day'+(freezesLeft(s)===1?"":"s")+' left. Rest keeps your streak alive.</span></div>';
    h+='<label class="fld"><span>Today\'s one-line reflection</span><input type="text" data-ed="note" data-d="'+ti+'" value="'+esc(s.notes[ti]||"")+'" placeholder="What went well? What will you fix tomorrow?"></label>';
  }
  $("today").innerHTML=h;
}
function renderFocus(s){
  var m=Math.floor(timer.left/60),sc=timer.left%60;
  $("focus").innerHTML=
   '<h3>Focus timer</h3><div class="focus"><div class="clock" id="clock" aria-live="off">'+(m<10?"0":"")+m+":"+(sc<10?"0":"")+sc+'</div>'+
   '<div><div class="eyebrow">'+(timer.mode==="focus"?"Focus session":"Break")+'</div><div class="btns" style="margin:4px 0 0">'+
   '<button class="pri" type="button" data-act="tstart">'+(timer.run?"Pause":"Start")+'</button><button type="button" data-act="treset">Reset</button>'+
   '<select id="tlen" aria-label="Focus length"><option value="15">15 min</option><option value="25">25 min</option><option value="45">45 min</option><option value="60">60 min</option></select></div></div></div>'+
   '<p class="fine">'+Math.round(s.focus)+' focus minutes logged in this session. Each minute is worth 2 XP.</p>';
  $("tlen").value=String(timer.len);
}
function renderHeat(s){
  var ti=todayIdx(s),h='<h3>Consistency map</h3><div class="heat" role="img" aria-label="Day by day completion map">';
  s.days.forEach(function(d,i){
    var c="",p=dayP(d);
    if(isRest(s,i))c="rest";
    else if(p>=1)c="l3";else if(p>=.5)c="l2";else if(p>0)c="l1";else if(i<todayIdx(s)||(rawIdx(s)>i))c="miss";
    if(i===ti&&rawIdx(s)>=0)c+=" now";
    h+='<i class="'+c+'" title="Day '+(i+1)+' · '+fmtS(dayDate(s,i))+'"></i>';
  });
  h+='</div><p class="fine">Darker green means more done. Dashed is a rest day. Reddish is a missed day: fix it by finishing it later.</p>';
  $("heat").innerHTML=h;
}
function renderForest(s){
  var tr=trees(s),ti=rawIdx(s),h='<div class="grid">';
  s.days.forEach(function(d,i){
    var st=isRest(s,i)?"rest":complete(s,i)?"done":(doneCount(d)>0?"part":(i<ti?"missed":"none"));
    h+=Tr.miniTree(st,dayP(d),s.style);
  });
  h+='</div>';
  h+=tr>=s.days.length?'<p class="fnote"><b>Forest complete.</b> '+s.days.length+' days, '+s.days.length+' trees. This is what the work looked like.</p>':'<p class="fnote">'+tr+' of '+s.days.length+' trees planted. Bare trunks are missed days; finish them and they grow back.</p>';
  $("forest").innerHTML=h;
}
function renderBars(s){
  var tot={},dn={};
  s.days.forEach(function(d){d.tasks.forEach(function(t){var k=t.tag||"Task";tot[k]=(tot[k]||0)+1;if(t.done)dn[k]=(dn[k]||0)+1})});
  var keys=Object.keys(tot).sort(function(a,b){return tot[b]-tot[a]}).slice(0,9);
  var h='<h3>By subject</h3>';
  keys.forEach(function(k){var pc=Math.round((dn[k]||0)/tot[k]*100);h+='<div class="subj"><span>'+esc(k)+'</span><div class="bar"><i style="width:'+pc+'%"></i></div><em>'+pc+'%</em></div>'});
  $("bars").innerHTML=h;
}
function renderBadges(s){
  var tr=trees(s),bs=bestStreak(s),pr=progress(s),n=s.days.length;
  var B=[["First tick",totals(s).d>0],["First tree",tr>=1],["3-day streak",bs>=3],["7-day streak",bs>=7],["14-day streak",bs>=14],
   ["25% done",pr>=.25],["Halfway",pr>=.5],["75% done",pr>=.75],["Focus: 100 min",s.focus>=100],["Focus: 10 hours",s.focus>=600],["Forest complete",tr>=n]];
  var h='<h3>Badges</h3><div class="chips">';
  B.forEach(function(b){h+='<span class="chip'+(b[1]?' on':'')+'">'+b[0]+'</span>'});
  h+='</div><p class="fine">Streaks count finished or rested days in a row, ending today or yesterday.</p>';
  $("badges").innerHTML=h;
}
function renderRewards(s){
  var pr=progress(s)*100,h='<h3>Rewards you set</h3><p class="fine">Decide the prize now. It unlocks when the progress bar reaches the milestone.</p>';
  [25,50,75,100].forEach(function(m){
    var got=pr>=m;
    h+='<div class="reward'+(got?" got":"")+'"><b>'+m+'%</b><input type="text" data-ed="reward" data-m="'+m+'" value="'+esc(s.rewards[m]||"")+'" aria-label="Reward at '+m+' percent"><span class="lock">'+(got?"Unlocked 🎉":"Locked")+'</span></div>';
  });
  h+='<label class="fld"><span>Letter to your future self (shown when you need it)</span><textarea rows="3" data-ed="letter" placeholder="Why did you start? What will passing change for you?">'+esc(s.letter||"")+'</textarea></label>';
  if(s.letter)h+='<div class="letter" id="letterShow" hidden>'+esc(s.letter)+'</div><button class="sm" type="button" data-act="letter">💌 I need a push: read my letter</button>';
  $("rewards").innerHTML=h;
}
function groupOf(s,i){return s.tpl==="gate"?(i===0?0:Math.floor((i-1)/7)):Math.floor(i/7)}
function renderPlanner(s){
  var groups={},order=[];
  s.days.forEach(function(d,i){var g=groupOf(s,i);if(!groups[g]){groups[g]=[];order.push(g)}groups[g].push(i)});
  var tg=todayIdx(s),h="";
  order.forEach(function(g){
    var idx=groups[g],fin=0,sum=0,tot=0;
    idx.forEach(function(i){if(complete(s,i))fin++;sum+=doneCount(s.days[i]);tot+=s.days[i].tasks.length});
    var open=(ui.editing||ui.openG[g]||(ui.openG[g]===undefined&&g===groupOf(s,tg)))?" open":"";
    var name=s.tpl==="gate"?s.days[idx[idx.length-1]].title:"";
    h+='<details class="week" data-g="'+g+'"'+open+'><summary><span class="wk-t">Week '+(g+1)+(name?' · '+esc(name):'')+'</span><span class="wk-n">'+fin+' / '+idx.length+' trees</span><span class="wk-s">'+fmtS(dayDate(s,idx[0]))+' to '+fmtS(dayDate(s,idx[idx.length-1]))+'</span><div class="bar wk-bar"><i style="width:'+(tot?sum/tot*100:0).toFixed(0)+'%"></i></div></summary><div class="wk-body">';
    idx.forEach(function(i){
      var d=s.days[i];
      if(ui.editing){
        h+='<div class="eday"><header><b>Day '+(i+1)+'</b><span class="wk-s">'+fmtS(dayDate(s,i))+'</span><input type="text" value="'+esc(d.title)+'" data-ed="dtitle" data-d="'+i+'" aria-label="Day title"><button class="ic sm warn" type="button" data-act="delday" data-d="'+i+'" aria-label="Delete day">🗑</button></header><ul class="tasks" style="gap:0">';
        d.tasks.forEach(function(t){h+=taskRow(s,i,t,"p-")});
        h+='</ul><button class="sm" type="button" data-act="addtask" data-d="'+i+'">+ Add task</button></div>';
      }else{
        var dopen=ui.openD[i]?" open":"";
        var tag=isRest(s,i)?'<span class="done-tag">Rest day</span>':complete(s,i)?'<span class="done-tag">Tree planted</span>':'<span class="wk-s">'+doneCount(d)+' / '+d.tasks.length+'</span>';
        h+='<details class="day" data-d="'+i+'"'+dopen+'><summary><span><b>Day '+(i+1)+'</b> · '+fmt(dayDate(s,i))+'</span>'+tag+'</summary><ul class="tasks">';
        d.tasks.forEach(function(t){h+=taskRow(s,i,t,"w-")});
        h+='</ul></details>';
      }
    });
    h+='</div></details>';
  });
  if(ui.editing)h+='<div class="btns"><button class="pri" type="button" data-act="addday">+ Add a day at the end</button></div>';
  $("weeks").innerHTML=h;
}
function renderAll(){
  var s=cur();
  if(ui.lastSess!==s.id){ui.lastProj=null;ui.lastSess=s.id}
  applyTheme();
  renderSessions();renderTools();renderHeader(s);renderHero(s);renderToday(s);renderFocus(s);renderHeat(s);renderForest(s);renderBars(s);renderBadges(s);renderRewards(s);renderPlanner(s);
  if(saveFail)toast("Could not save: browser storage is blocked or full. Use Export to keep your data.");
  if(ui.focusId){var el=$(ui.focusId);if(el){el.focus();if(el.select)el.select()}ui.focusId=null}
}
function applyTheme(){var r=document.documentElement;if(DB.theme==="auto")r.removeAttribute("data-theme");else r.setAttribute("data-theme",DB.theme)}

/* ---------- dialogs ---------- */
function dlg(html){var d=$("dlg");d.innerHTML=html;if(!d.open){if(d.showModal)d.showModal();else d.setAttribute("open","")}}
function closeDlg(){var d=$("dlg");if(d.close)d.close();else d.removeAttribute("open")}
var pickTpl="blank";
function newSessionDialog(){
  var h='<h3>New session</h3><p class="fine">Same layout and style, different content. Pick a starting plan; you can edit everything afterwards.</p><div class="tpls">';
  Object.keys(T).forEach(function(k){if(k==="iso"||k==="gate")return;var t=T[k];h+='<button class="tpl" type="button" data-act="pick" data-k="'+k+'" aria-pressed="'+(k===pickTpl)+'"><span class="em">'+t.emoji+'</span><span><b>'+esc(t.name)+'</b><small>'+esc(t.blurb)+'</small></span></button>'});
  h+='<button class="tpl" type="button" data-act="pick" data-k="gate" aria-pressed="'+(pickTpl==="gate")+'"><span class="em">'+T.gate.emoji+'</span><span><b>Another GATE copy</b><small>Fresh copy of the GATE plan with its own progress</small></span></button></div>'+
   '<div class="fld2"><label class="fld"><span>Name</span><input type="text" id="nsName" value="'+esc(T[pickTpl].name)+'"></label><label class="fld"><span>Start date</span><input type="date" id="nsStart" value="'+T.iso(today())+'"></label></div>'+
   '<div class="btns"><button class="pri" type="button" data-act="create">Create session</button><button type="button" data-act="close">Cancel</button></div>';
  dlg(h);
}
function settingsDialog(){
  var s=cur();
  var h='<h3>Session settings</h3><div class="fld2"><label class="fld"><span>Name</span><input type="text" id="sName" value="'+esc(s.name)+'"></label><label class="fld"><span>Emoji</span><input type="text" id="sEmoji" value="'+esc(s.emoji)+'" maxlength="4"></label></div>'+
   '<div class="fld2"><label class="fld"><span>Start date</span><input type="date" id="sStart" value="'+esc(s.start)+'"></label><label class="fld"><span>Target date (optional)</span><input type="date" id="sExam" value="'+esc(s.exam)+'"></label></div>'+
   '<div class="fld2"><label class="fld"><span>Target date label</span><input type="text" id="sExamL" value="'+esc(s.examLabel)+'"></label><label class="fld"><span>Progress meter name</span><input type="text" id="sGoalL" value="'+esc(s.goalLabel)+'"></label></div>'+
   '<div class="fld2"><label class="fld"><span>Meter starts at</span><input type="number" id="sBase" value="'+s.base+'"></label><label class="fld"><span>Meter ends at</span><input type="number" id="sTarget" value="'+s.target+'"></label></div>'+
   '<label class="fld"><span>Tree style</span><select id="sStyle"><option value="oak">Oak</option><option value="pine">Pine</option><option value="cherry">Cherry blossom</option></select></label>'+
   '<div class="btns"><button class="pri" type="button" data-act="savesettings">Save</button><button type="button" data-act="close">Cancel</button><span style="flex:1"></span>'+
   (s.id==="gate"?'<button class="warn" type="button" data-act="resetsess">Reset this plan</button>':'<button class="warn" type="button" data-act="delsess">Delete session</button>')+'</div>'+
   (s.id==="gate"?'<p class="fine">GATE is the default session and cannot be deleted. Reset restores the original 69-day plan and clears its progress.</p>':'');
  dlg(h);$("sStyle").value=s.style||"oak";
}

/* ---------- timer ---------- */
function tickTimer(){
  if(!timer.run)return;
  timer.left=Math.max(0,Math.round((timer.end-Date.now())/1000));
  var c=$("clock");if(c){var m=Math.floor(timer.left/60),sc=timer.left%60;c.textContent=(m<10?"0":"")+m+":"+(sc<10?"0":"")+sc}
  document.title=(timer.run?"("+$("clock").textContent+") ":"")+cur().name;
  if(timer.left<=0){
    clearInterval(timer.iv);timer.run=false;
    if(timer.mode==="focus"){cur().focus+=timer.len;save();beep([660,880,990]);toast("Focus session done: +"+timer.len*2+" XP. Take a 5 minute break.");timer.mode="break";timer.left=5*60}
    else{beep([523,659]);toast("Break over. Ready for the next focus session?");timer.mode="focus";timer.left=timer.len*60}
    document.title=cur().name;renderAll();
  }
}
function timerStart(){
  if(timer.run){timer.run=false;clearInterval(timer.iv);renderFocus(cur());document.title=cur().name;return}
  timer.run=true;timer.end=Date.now()+timer.left*1000;timer.iv=setInterval(tickTimer,500);renderFocus(cur());
}
function timerReset(){clearInterval(timer.iv);timer.run=false;timer.mode="focus";timer.left=timer.len*60;document.title=cur().name;renderFocus(cur())}

/* ---------- actions ---------- */
function findTask(s,di,id){var d=s.days[+di];if(!d)return null;for(var i=0;i<d.tasks.length;i++)if(d.tasks[i].id===id)return d.tasks[i];return null}
function milestoneCheck(s,before){
  var a=before*100,b=progress(s)*100;
  [25,50,75,100].forEach(function(m){
    if(a<m&&b>=m&&!s.got[m]){s.got[m]=true;toast("🎉 "+m+"% reached! Reward: "+(s.rewards[m]||"you earned it"));burst(34);beep([523,659,784,1047])}
  });
}
function onTick(el){
  var s=cur(),t=findTask(s,el.getAttribute("data-d"),el.getAttribute("data-t"));if(!t)return;
  var di=+el.getAttribute("data-d"),was=complete(s,di),before=progress(s);
  t.done=el.checked;save();
  var now=complete(s,di);
  if(el.checked)beep([740]);
  renderAll();
  var pj=$("treewrap");if(pj&&el.checked&&!REDUCED){pj.classList.remove("pop");void pj.offsetWidth;pj.classList.add("pop")}
  if(el.checked)toast("+10 XP · projected "+projection(s).toFixed(1)+(s.unit==="marks"?" marks":"%"));
  if(!was&&now){burst();beep([660,784,988]);toast("🌳 Day "+(di+1)+" done: tree planted! +50 XP")}
  milestoneCheck(s,before);save();
}
var deferredPrompt=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferredPrompt=e;if(DB)renderTools()});

document.addEventListener("change",function(e){
  var el=e.target,s=cur();
  if(el.classList.contains("tk")){onTick(el);return}
  if(el.id==="tlen"){timer.len=+el.value;if(!timer.run){timer.left=timer.len*60;timer.mode="focus"}renderFocus(s);return}
  var k=el.getAttribute&&el.getAttribute("data-ed");if(!k)return;
  var di=el.getAttribute("data-d"),t;
  if(k==="task"){t=findTask(s,di,el.getAttribute("data-t"));if(t&&el.value.trim())t.t=el.value.trim()}
  else if(k==="tag"){t=findTask(s,di,el.getAttribute("data-t"));if(t)t.tag=el.value.trim()||"Task"}
  else if(k==="dtitle"){s.days[+di].title=el.value.trim()||"Day "+(+di+1)}
  else if(k==="note"){s.notes[di]=el.value}
  else if(k==="reward"){s.rewards[el.getAttribute("data-m")]=el.value}
  else if(k==="letter"){s.letter=el.value;save();renderRewards(s);return}
  save();
  if(k==="tag")renderBars(s);
});
document.addEventListener("toggle",function(e){
  var el=e.target;if(!el.classList)return;
  if(el.classList.contains("week"))ui.openG[el.getAttribute("data-g")]=el.open;
  if(el.classList.contains("day"))ui.openD[el.getAttribute("data-d")]=el.open;
},true);

document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;
  var a=b.getAttribute("data-act"),s=cur(),di=b.getAttribute("data-d");
  switch(a){
   case "sess":DB.active=b.getAttribute("data-sid");ui.editing=false;save();renderAll();break;
   case "newsess":pickTpl="blank";newSessionDialog();break;
   case "pick":pickTpl=b.getAttribute("data-k");var nm=$("nsName").value,st=$("nsStart").value;newSessionDialog();$("nsStart").value=st;if(!nm||Object.keys(T).some(function(k){return k!=="iso"&&T[k].name===nm}))$("nsName").value=T[pickTpl].name;else $("nsName").value=nm;break;
   case "create":{var nn=makeSession(pickTpl,{id:uid(),name:($("nsName").value||"").trim()||T[pickTpl].name,start:$("nsStart").value||T.iso(today())});DB.sessions.push(nn);DB.active=nn.id;ui.editing=(pickTpl==="blank");save();closeDlg();renderAll();toast("Session created");break}
   case "close":closeDlg();break;
   case "edit":ui.editing=!ui.editing;if(!ui.editing)toast("Saved");renderAll();break;
   case "settings":settingsDialog();break;
   case "savesettings":{
     s.name=$("sName").value.trim()||s.name;s.emoji=$("sEmoji").value.trim()||s.emoji;
     if($("sStart").value)s.start=$("sStart").value;s.exam=$("sExam").value;s.examLabel=$("sExamL").value||s.examLabel;s.goalLabel=$("sGoalL").value||s.goalLabel;
     s.base=num($("sBase").value,s.base);s.target=num($("sTarget").value,s.target);s.style=$("sStyle").value;
     if(s.base===s.target)s.target=s.base+1;
     save();closeDlg();renderAll();toast("Settings saved");break}
   case "delsess":if(confirm("Delete the session \""+s.name+"\" and all its progress? This cannot be undone.")){DB.sessions=DB.sessions.filter(function(x){return x.id!==s.id});DB.active=DB.sessions[0].id;save();closeDlg();renderAll()}break;
   case "resetsess":if(confirm("Reset the GATE plan to the original 69 days and clear its progress?")){var g=makeSession("gate");g.style=s.style;for(var i=0;i<DB.sessions.length;i++)if(DB.sessions[i].id==="gate")DB.sessions[i]=g;save();closeDlg();renderAll()}break;
   case "addtask":{var nt={id:uid(),t:"New task",tag:"Task",done:false};s.days[+di].tasks.push(nt);ui.focusId="e-"+(b.closest("#today")?"t-":"p-")+nt.id;save();renderAll();break}
   case "deltask":{var d=s.days[+di];d.tasks=d.tasks.filter(function(x){return x.id!==b.getAttribute("data-t")});save();renderAll();break}
   case "addday":s.days.push({title:"Day "+(s.days.length+1),tasks:[{id:uid(),t:"New task",tag:"Task",done:false}]});save();renderAll();break;
   case "delday":if(s.days.length<=1){toast("A session needs at least one day");break}if(confirm("Delete Day "+(+di+1)+" and its tasks?")){s.days.splice(+di,1);var nr={};for(var k in s.rest){var n=+k;if(n<+di)nr[n]=true;else if(n>+di)nr[n-1]=true}s.rest=nr;save();renderAll()}break;
   case "rest":
     if(isRest(s,+di)){delete s.rest[di]}
     else if(freezesLeft(s)>0){s.rest[di]=true;toast("Rest day set. Your streak is safe.")}
     else{toast("No rest days left in this session");break}
     save();renderAll();break;
   case "tstart":timerStart();break;
   case "treset":timerReset();break;
   case "letter":{var L=$("letterShow");if(L){L.hidden=!L.hidden;beep([523])}break}
   case "sound":DB.sound=!DB.sound;save();renderTools();if(DB.sound)beep([660]);break;
   case "theme":DB.theme={auto:"light",light:"dark",dark:"auto"}[DB.theme];save();renderAll();break;
   case "install":if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;renderTools()}break;
   case "export":{var blob=new Blob([JSON.stringify(DB,null,1)],{type:"application/json"}),u=URL.createObjectURL(blob),a2=document.createElement("a");a2.href=u;a2.download="gate-forest-backup-"+T.iso(today())+".json";document.body.appendChild(a2);a2.click();a2.remove();setTimeout(function(){URL.revokeObjectURL(u)},500);break}
   case "import":$("file").click();break;
   case "resetall":if(confirm("Delete ALL sessions and progress in this browser? Export a backup first if unsure.")){try{localStorage.removeItem(KEY)}catch(e){}load();save();renderAll();toast("Everything reset")}break;
  }
});
$("file").addEventListener("change",function(e){
  var f=e.target.files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(){
    try{var o=JSON.parse(r.result);if(!o||!o.sessions||!o.sessions.length||!o.sessions[0].days)throw 0;
      if(!confirm("Replace everything in this browser with the backup ("+o.sessions.length+" sessions)?"))return;
      DB=o;if(!DB.sessions.some(function(x){return x.id===DB.active}))DB.active=DB.sessions[0].id;save();renderAll();toast("Backup restored")}
    catch(x){toast("That file is not a valid GATE Forest backup")}
    e.target.value="";
  };
  r.readAsText(f);
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeDlg()});
document.addEventListener("visibilitychange",function(){if(!document.hidden){tickTimer();renderAll()}});

load();timer.left=timer.len*60;renderAll();
if("serviceWorker" in navigator&&location.protocol.indexOf("http")===0){navigator.serviceWorker.register("sw.js").catch(function(){})}
})();
