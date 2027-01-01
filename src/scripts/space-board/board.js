// The interactive space board at /play/space. Movement rules: model.js. Scenes: scenes.js.
import './model.js';
import './scenes.js';

const M=globalThis.SpaceModel,SpaceScenes=globalThis.SpaceScenes,S=M.sports,$=i=>document.getElementById(i),hyp=Math.hypot;
const KINDS=[
 ['structural','Where you stand','Structural space','The space you build before anything happens. Good spots hold a lane open for a team-mate who needs it in four seconds.','freeze play and ask, "Is the floor right?" Let them fix it themselves.'],
 ['created','The space you make','Created space','It does not exist until somebody makes it, and it expires. One player opens it, another has to see it coming.','drill the pair, never the individual. Grade the timing.'],
 ['borrowed','The space someone pays for','Borrowed space','When one player draws two defenders, everyone else inherits room they did nothing to earn.','tell the others that two on the ball is their chance, and praise being ready.'],
 ['temporal','The half second','Temporal space','Some space is a moment, not a place. The ball moves, the defence follows, and the gap is open only in between.','call the window out loud when you see it: "There. That was it."'],
 ['transition','Before they get back','Transition space','The biggest space in the game, and the shortest lived. You can only race it.','reward the sprint, even when the runner never touches the ball.']];
const SAY={
 basketball:{
  structural:['All five have run to the ball. If 1 drives now, how many defenders can get there?','Spread out, and the helpers are too far away. 1 went from a crowd to 1 on 1, with an empty lane to attack.'],
  created:['3 is stuck in the corner with a defender close by. How can 2 help without the ball?','2 screens, 3 curls off the shoulder. 3 catches with their defender trailing, so 3 goes straight to the basket.'],
  borrowed:['1 has beaten the first defender. Attack, or pass?','Attack. It is 1 on 0, the best numbers there are. The other four paid for that lane by holding their defenders out wide. If a helper does step across, it becomes 2 on 1, and then you look for the pass.'],
  temporal:['The ball is swinging. Where will it be 1 on 1 with the defender still running?','In the corner. The ball beats the defence there, so 5 attacks while the defender is still arriving and turns 1 on 1 into 1 on 0.'],
  transition:['We just won the ball and only one defender is back. What does 1 do?','It is 2 on 1. The defender has to take the ball, so 1 gives it to 4, who is 1 on 0 to the basket.']},
 soccer:{
  structural:['Everyone wants the ball. How many defenders are in the way if 6 goes forward now?','Spread the pitch and the crowd thins out. 10 gets it at 2 on 2 and can run at somebody.'],
  created:['9 is marked and 8 has no room. What can 9 do for 8?','9 drops and the centre back follows. 8 is already running into that gap, and it is 1 on 0 with the keeper to beat.'],
  borrowed:['7 has the ball wide and a second defender is coming. Where is the overlap now?','Inside. Two went to 7, so 8 has better numbers. 8 drives forward until somebody has to leave their player.'],
  temporal:['The middle is full. Where will the numbers be best when the ball gets there?','Out wide, where 11 is 1 on 1 and the cover is still sliding across. 11 attacks before it arrives.'],
  transition:['6 has just won it, and the defence is short. Forward, or safe?','Forward. 7 is running at empty grass and gets it 1 on 0. Wait two seconds and the overlap is gone.']},
 netball:{
  structural:['Everyone is calling for it in the same pocket. Where should they be?','Pull the crowd out of the circle. GS goes from 2 on 2 to 1 on 1 under the post.'],
  created:['GA is standing in the space GS needs. What should GA do?','GA drives out and takes the defender along. GS moves into the space GA left and shoots 1 on 0.'],
  borrowed:['GD has left GA to help on GS. What should WA see?','GA in the circle, 1 on 0. A strong hold from GS pulled two defenders and paid for that shot.'],
  temporal:['C cannot run with it. So how do we move the defence?','Move the ball. Two quick passes, and GS steps away while the defence is still turning. That is a 1 on 0 shot.'],
  transition:['Centre court turnover. Who runs, and who waits?','GA and WA sprint past the ball. Hit the runner early, then GS for a 1 on 0 shot before the circle fills.']}};

const RUNGS=['1 on 0','2 on 1','3 on 2','4 on 3','1 on 1','2 on 2'];
// each scene points back to the post that explains it
const TITLES={
 'why-spacing-is-undertaught':'Why Spacing Is the Most Undertaught Fundamental','same-game-bigger-pitch':'Same Game, Bigger Pitch',
 'the-five-kinds-of-space':'The Five Kinds of Space','the-run-starts-before-the-pass':'The Run Starts Before the Pass',
 'great-players-dont-create-space-alone':"Great Players Don't Create Space Alone",'get-off-the-straight-line':'Get Off the Straight Line',
 'playing-off-the-gravity':'Playing Off the Gravity','rhythm-the-skill-nobody-teaches':'Rhythm: The Skill Nobody Teaches',
 'the-ball-moves-faster-than-the-defence':'The Ball Moves Faster Than the Defence','patience-is-an-attacking-skill':'Patience Is an Attacking Skill',
 'passing-ahead-in-transition':'Passing Ahead in Transition'};
const POSTS={
 structural:{basketball:'why-spacing-is-undertaught',soccer:'same-game-bigger-pitch',netball:'the-five-kinds-of-space'},
 created:{basketball:'the-run-starts-before-the-pass',soccer:'great-players-dont-create-space-alone',netball:'get-off-the-straight-line'},
 borrowed:{basketball:'playing-off-the-gravity',soccer:'playing-off-the-gravity',netball:'playing-off-the-gravity'},
 temporal:{basketball:'rhythm-the-skill-nobody-teaches',soccer:'the-ball-moves-faster-than-the-defence',netball:'patience-is-an-attacking-skill'},
 transition:{basketball:'passing-ahead-in-transition',soccer:'passing-ahead-in-transition',netball:'passing-ahead-in-transition'}};

let sport='basketball',kind='structural',frames=[],i=0,playing=false,asked=false,live=null,drag=null,last=0,pulse=-1,note='';
const cur=()=>live||frames[i];
const art=$('art'),heat=$('heat'),ctx=heat.getContext('2d');
const X=x=>20+x*S[sport].px,Y=y=>20+y*S[sport].px;

/* ---- the three floors, drawn in the site's court style ---- */
function floor(){
 const s=S[sport],w=s.w*s.px,h=s.h*s.px,l='fill="none" stroke="#8a7a63" stroke-width="2.2"',f='fill="#e9dfc6" stroke="#8a7a63" stroke-width="2.2"';
 let under='',over=`<rect x="20" y="20" width="${w}" height="${h}" ${l}/>`;
 if(sport==='basketball'){
  under=`<rect x="121" y="20" width="98" height="116" ${f}/>`;
  over+=`<rect x="121" y="20" width="98" height="116" ${l}/><circle cx="170" cy="136" r="36" ${l}/><path d="M38 20V80A135 135 0 0 0 302 80V20M134 300A36 36 0 0 1 206 300" ${l}/><path d="M152 44H188" stroke="#8a7a63" stroke-width="4"/><circle cx="170" cy="51.5" r="5.5" fill="none" stroke="#c2410c" stroke-width="2.5"/>`;
 }else if(sport==='soccer'){
  const p=s.px,c=X(34),b=(a,d)=>`<rect x="${c-a*p/2}" y="20" width="${a*p}" height="${d*p}"`;
  under=b(40.3,16.5)+` ${f}/>`;
  over+=b(40.3,16.5)+` ${l}/>`+b(18.3,5.5)+` ${l}/>`+`<path d="M${c-36.5} ${Y(16.5)}A45.75 45.75 0 0 0 ${c+36.5} ${Y(16.5)}M${c-45.75} ${20+h}A45.75 45.75 0 0 1 ${c+45.75} ${20+h}" ${l}/><path d="M${c-18.3} 20V12H${c+18.3}V20" fill="none" stroke="#c2410c" stroke-width="2.5"/>`;
 }else{
  const c=X(s.goal[0]),r=98,arc=`M${c-r} 20A${r} ${r} 0 0 0 ${c+r} 20`;
  under=`<path d="${arc}Z" ${f}/>`;
  over+=`<path d="${arc}" ${l}/><path d="M20 ${Y(10.17)}H${20+w}" ${l}/><circle cx="${c}" cy="${Y(15.25)}" r="9" ${l}/><circle cx="${c}" cy="20" r="6" fill="none" stroke="#c2410c" stroke-width="2.5"/>`;
 }
 const W=w+40,H=h+40;art.setAttribute('viewBox',`0 0 ${W} ${H}`);
 Object.assign(heat.style,{left:20/W*100+'%',top:20/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});
 const q=sport==='soccer'?3.4:12;heat.width=Math.round(s.w*q);heat.height=Math.round(s.h*q);
 // paint goes beneath the colouring, so draw it as the board's own background
 $('board').style.background=`#f6efe2 url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${under}</svg>`)}") 0 0/100% 100%`;
 const st=cur(),D=s.defs||st.d.map((_,k)=>k>=s.att.length?'GK':'x');
 const man=(side,k,lab)=>`<g class="pl" data-s="${side}" data-k="${k}" tabindex="0" role="button" aria-label="${side==='a'?'Attacker':'Defender'} ${lab}"><circle r="${s.disc+8}" fill="transparent"/><circle cx="2.5" cy="2.5" r="${s.disc}" fill="#5f5546" opacity=".18"/><circle r="${s.disc}" fill="${side==='a'?'#006437':'#7a6a50'}"/><circle class="ring" r="${s.disc+3}" fill="none"/><text font-size="${lab.length>1?s.disc*.82:s.disc}" fill="#fffaf0">${lab}</text></g>`;
 art.innerHTML=`<defs><clipPath id="clip"><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="16"/></clipPath></defs><g clip-path="url(#clip)">${over}<g id="lanes"></g>${st.d.map((_,k)=>man('d',k,D[k])).join('')}${st.a.map((_,k)=>man('a',k,s.att[k])).join('')}<g id="ball" pointer-events="none"><circle cx="2" cy="2" r="6.5" fill="#5f5546" opacity=".2"/><circle r="6.5" fill="#c2410c"/><path d="M-6.5 0H6.5M0-6.5V6.5" stroke="#f6efe2" stroke-width="1.1"/></g></g>`;
}

function paint(st){
 const w=heat.width,h=heat.height,s=S[sport];
 if(!$('o-space').checked){ctx.clearRect(0,0,w,h);return}
 const im=ctx.createImageData(w,h),d=im.data;let n=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const e=M.edge(st,(x+.5)/w*s.w,(y+.5)/h*s.h),a=Math.min(1,Math.abs(e)/s.fade);
  if(e>0){d[n]=0;d[n+1]=118;d[n+2]=62;d[n+3]=34+a*120}else{d[n]=120;d[n+1]=98;d[n+2]=70;d[n+3]=16+a*92}
  n+=4}
 ctx.putImageData(im,0,0);
}

let tick=0;
function draw(){
 const st=cur(),s=S[sport];paint(st);
 art.querySelectorAll('.pl').forEach(g=>{const p=st[g.dataset.s][g.dataset.k];g.setAttribute('transform',`translate(${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)})`);g.style.display=p.y>s.h+.6?'none':''});
 // the ball rides on the holder's shoulder
 const o=st.flight||st.shot?0:s.disc*.95;$('ball').setAttribute('transform',`translate(${X(st.b.x)+o} ${Y(st.b.y)-o*.8})`);
 $('lanes').innerHTML=!$('o-lanes').checked||st.flight||st.shot?'':st.a.map((p,k)=>{
  if(k===st.holder||p.y>s.h+.3)return'';if(M.lane(st,k)==='shut')return'';const r=M.better(st,k);
  return`<path d="M${X(st.b.x)} ${Y(st.b.y)}L${X(p.x)} ${Y(p.y)}" stroke="#c2410c" stroke-linecap="round" ${r?'stroke-width="4.5" opacity=".9"':'stroke-width="2.2" stroke-dasharray="1 7" opacity=".75"'}/>`}).join('');
 if(tick++%4===0||!playing){const q=M.stats(st);$('m-own').textContent=q.own+'%';if(q.open!==null)$('m-open').textContent=q.open;
  if(!st.flight&&!st.shot){const n=M.numbers(st,st.holder);$('m-num').textContent=n.feed?'Feed':n.text;$('rung').innerHTML=RUNGS.map(x=>`<span${x===n.text?' class="on"':''}>${x}</span>`).join('');
   $('rk').textContent=n.feed?'This player cannot shoot from here. Feed someone who can.':n.over?'An overlap. Go and use it.':n.d>1?'Even numbers. Move, or move the ball, to make an overlap.':'One defender to beat. Is there an overlap to find first?'}}
 const at=i/(frames.length-1)*100;$('scrub').value=i;const c=$('cur');if(c){c.setAttribute('x',at-.4);c.style.opacity=live?.25:1}
 $('play').innerHTML=playing?'<svg viewBox="0 0 20 20"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg>':'<svg viewBox="0 0 20 20"><path d="M5 2l13 8-13 8z"/></svg>';$('play').setAttribute('aria-label',playing?'Pause':'Play');
}

function spark(){
 const v=[];for(let k=0;k<=60;k++)v.push(M.stats(frames[Math.round(k/60*(frames.length-1))],16).own);
 const lo=Math.min(...v)-6,hi=Math.max(...v)+3,y=q=>50-(q-lo)/(hi-lo)*44,ask=SpaceScenes[sport][kind].ask/SpaceScenes[sport][kind].len*100;
 $('spark').innerHTML=`<path d="M0 52${v.map((q,k)=>`L${k/60*100} ${y(q).toFixed(1)}`).join('')}L100 52Z" fill="#006437" opacity=".3"/><rect x="${ask-.25}" y="0" width=".5" height="52" fill="#d97706"/><rect id="cur" y="0" width=".8" height="52" fill="#1c1917"/>`;
}

function card(){
 const [q,a]=SAY[sport][kind],sc=SpaceScenes[sport][kind],end=i>=frames.length-1;let t=q,b='';
 if(live){t=note||'Your floor now. Drag anyone, tap a team-mate to pass, or attack.';b=(live.shot?'':`<button data-do="hit">${held?'Keep going':S[sport].still?'Shoot':'Attack the '+GOAL()}</button>`)+'<button class="alt" data-do="reset">Back to the scene</button>'}
 else if(i*M.DT>=sc.ask-.02&&asked&&!playing&&!end){b='<button data-do="go">Show me</button><button class="alt" data-do="try">Let me try</button>'}
 else if(i*M.DT>sc.ask+.05){t=a;b=end?'<button data-do="again">Play it again</button><button class="alt" data-do="try">Let me try</button>':''}
 else t='Watch the players without the ball.';
 if($('said').textContent!==t)$('said').textContent=t;if($('act').innerHTML!==b)$('act').innerHTML=b;
}

function load(auto){
 const K=KINDS.find(k=>k[0]===kind);frames=M.run(sport,SpaceScenes[sport][kind]);
 i=0;live=null;asked=false;note='';tick=0;$('scrub').max=frames.length-1;
 document.querySelectorAll('[data-sport]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sport===sport));
 document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 $('name').textContent=K[2];$('idea').textContent=K[3];$('coach').textContent=K[4];
 const post=POSTS[kind][sport];$('post').href='/blog/'+post;$('post').textContent=TITLES[post];
 $('cap').textContent='How much floor we own through the scene. It freezes at the orange mark. '+S[sport].rule;
 const nv=$('kinds'),ab=nv.querySelector('[aria-pressed=true]');nv.scrollLeft=ab.offsetLeft-nv.offsetLeft-20;
 floor();spark();playing=auto;draw();card();
}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

function loop(now){
 const dt=Math.min(.05,(now-last)/1000||0);last=now;acc+=dt;let moved=false;
 while(acc>=M.DT){acc-=M.DT;
  if(live){if(!held){M.step(live,M.DT,$('o-react').checked);watch();moved=true}}
  else if(playing){const sc=SpaceScenes[sport][kind];i++;moved=true;
   if(!asked&&i*M.DT>=sc.ask){asked=true;playing=false}
   if(i>=frames.length-1){i=frames.length-1;playing=false}}}
 if(moved){draw();card()}
 requestAnimationFrame(loop)}
let acc=0;

function free(){if(live)return;live=M.copy(cur());live.a.forEach(p=>{p.tx=p.x;p.ty=p.y});live.going=false;playing=false;note='';held=asked2=said=false}
const GOAL=()=>sport==='basketball'?'basket':'goal';
function give(k){if(live.flight||live.shot)return;if(k===live.holder){note=`They already have the ball. Attack the ${GOAL()}, or tap a team-mate to pass.`;return}
 const s=S[sport],n=s.att[k],me=s.att[live.holder],N=M.numbers(live,live.holder),R=M.numbers(live,k),cut=M.lane(live,k)==='shut';
 held=false;M.pass(live,k);
 note=N.over&&R.rank<=N.rank?`${me} had ${N.text}. Attack first, and pass when a defender commits to you. ${cut?`That pass to ${n} gets cut out anyway.`:R.rank===N.rank?`${n} has ${R.text} too, so nothing was gained.`:`${n} only has ${R.text}.`}`
  :cut?`In a game that one gets cut out. Who could move to open the lane to ${n}?`
  :R.feed?`Safe pass. ${n} cannot shoot from there, so who can get free in the circle?`
  :N.feed?(R.over?`${R.text} for ${n}. That is the feed. Shoot.`:`${n} gets it ${R.text}. Could someone pull that defender away first?`)
  :R.rank>N.rank?(R.over?`Better numbers. ${N.text} became ${R.text}, so now ${n} attacks.`:`A little better. ${N.text} became ${R.text}. Keep hunting the overlap.`)
  :`No better off. ${me} had ${N.text}, ${n} has ${R.text}. What would make an overlap?`}
function strike(){if(live.flight||live.shot)return;const N=M.numbers(live,live.holder),me=S[sport].att[live.holder];
 if(N.feed){note=`${me} cannot shoot from there. Feed GS or GA in the circle.`;return}
 went=N;since=live.t;held=false;note=N.over?`${N.text}. Go.`:`${N.text}. Going anyway. Watch who steps in.`;M.attack(live)}
// while attacking: stop the moment a defender commits and the pass becomes the better choice
function watch(){if(live.shot){if(live.done&&!said){said=true;note=end.over?`Finished with the numbers, ${end.text}. That is what we are hunting.`:`Finished ${end.text}, under pressure. What would have made it an overlap?`}return}
 if(!live.going)return;const N=end=M.numbers(live,live.holder);
 if(!asked2&&went.over&&live.t-since>.35&&live.a.some((_,k)=>k!==live.holder&&M.better(live,k))){asked2=held=true;note=`A defender has committed. It is ${N.text} now. Who did they leave?`}}
let since=0,held=false,went=null,end={over:false,text:''},asked2=false,said=false;
function put(side,k,x,y){const p=live[side][k];
 if(side==='a'&&k===live.holder&&S[sport].still&&!live.flight){note=`No running with the ball in netball. Move the others, or tap one to pass.`;return}
 [p.x,p.y]=M.legal(S[sport],side,k,x,Math.min(y,S[sport].h-.3));p.tx=p.x;p.ty=p.y;p.vx=p.vy=0;if(!p.dragging)note=''}

const pt=e=>{const r=art.getBoundingClientRect(),v=art.viewBox.baseVal,s=S[sport];return[((e.clientX-r.left)/r.width*v.width-20)/s.px,((e.clientY-r.top)/r.height*v.height-20)/s.px]};
art.addEventListener('pointerdown',e=>{const g=e.target.closest('.pl');if(!g)return;e.preventDefault();free();
 drag={s:g.dataset.s,k:+g.dataset.k,x:e.clientX,y:e.clientY,go:false};art.setPointerCapture(e.pointerId);card()});
art.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.go&&hyp(e.clientX-drag.x,e.clientY-drag.y)<6)return;
 drag.go=true;live[drag.s][drag.k].held=true;put(drag.s,drag.k,...pt(e))});
const drop=()=>{if(!drag)return;live&&(live[drag.s][drag.k].held=false);if(live&&!drag.go&&drag.s==='a')give(drag.k);drag=null;card()};
art.addEventListener('pointerup',drop);art.addEventListener('pointercancel',()=>{if(drag){drag.go=true;drop()}});
art.addEventListener('keydown',e=>{const g=e.target.closest('.pl');if(!g)return;const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key],s=g.dataset.s,k=+g.dataset.k;
 if(m){e.preventDefault();free();const u=S[sport].w/40,p=live[s][k];put(s,k,p.x+m[0]*u,p.y+m[1]*u);card()}
 else if((e.key==='Enter'||e.key===' ')&&s==='a'){e.preventDefault();free();give(k);card()}});

function toggle(){if(live){load(true);return}if(i>=frames.length-1){i=0;asked=false}playing=!playing;draw();card()}
$('play').onclick=toggle;
$('scrub').oninput=e=>{live=null;playing=false;i=+e.target.value;asked=i*M.DT>=SpaceScenes[sport][kind].ask;draw();card()};
$('act').onclick=e=>{const d=e.target.dataset.do;if(d==='go'){playing=true;card()}if(d==='try'){free();draw();card()}if(d==='hit'){held?(held=false):strike();draw();card()}if(d==='reset')load(false);if(d==='again')load(true)};
$('sports').innerHTML=Object.keys(S).map(k=>`<button data-sport="${k}">${S[k].name}</button>`).join('');
$('kinds').innerHTML=KINDS.map(k=>`<button data-kind="${k[0]}">${k[1]}</button>`).join('');
const hash=()=>{try{history.replaceState(null,'','#'+sport+'-'+kind)}catch{}};
$('sports').onclick=e=>{if(e.target.dataset.sport){sport=e.target.dataset.sport;hash();load(!calm)}};
$('kinds').onclick=e=>{if(e.target.dataset.kind){kind=e.target.dataset.kind;hash();load(!calm)}};
['o-space','o-lanes','o-react'].forEach(k=>$(k).onchange=draw);
const route=()=>{const[a,b]=location.hash.slice(1).split('-');if(SpaceScenes[a]&&SpaceScenes[a][b]){sport=a;kind=b;return true}};
addEventListener('hashchange',()=>{if(route())load(!calm)});
route();load(!calm);requestAnimationFrame(loop);
