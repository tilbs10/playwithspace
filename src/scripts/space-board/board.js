// The interactive space board at /play/space. Movement rules: model.js. Scenes: scenes.js.
import './model.js';
import './scenes.js';

const M=globalThis.SpaceModel,SpaceScenes=globalThis.SpaceScenes,DefenceScenes=globalThis.DefenceScenes,S=M.sports,$=i=>document.getElementById(i),hyp=Math.hypot;
const KINDS=[
 ['structural','Where you stand','Structural space','The space you build before anything happens. Good spots hold a lane open for a team-mate who needs it in four seconds.','freeze play and ask, "Is the floor right?" Let them fix it themselves.'],
 ['created','The space you make','Created space','It does not exist until somebody makes it, and it expires. One player opens it, another has to see it coming.','drill the pair, never the individual. Grade the timing.'],
 ['borrowed','The space someone pays for','Borrowed space','When one player draws two defenders, everyone else inherits room they did nothing to earn.','tell the others that two on the ball is their chance, and praise being ready.'],
 ['temporal','The half second','Temporal space','Some space is a moment, not a place. The ball moves, the defence follows, and the gap is open only in between.','call the window out loud when you see it: "There. That was it."'],
 ['transition','Before they get back','Transition space','The biggest space in the game, and the shortest lived. You can only race it.','reward the sprint, even when the runner never touches the ball.']];
// full court and defence have their own tabs: key, tab, title, idea, coaching cue
const MORE={
 'attack-fullcourt':[
  ['outlet','The outlet','The outlet','The break starts with one good pass. Get wide of the key, catch facing the basket, and look ahead before you dribble.','freeze the rebound and ask, "Who is wide, and who is already running?"'],
  ['twoone','Two on one','Two on one','The best numbers you will see most games. Make the one defender choose, then take what they leave.','ask the ball carrier, "When did they commit to you?"'],
  ['threetwo','Three on two','Three on two','Ball in the middle, runners wide and deep. Stretch two defenders until one of them has two players to guard.','stop the middle player at the free throw line. The read happens there, not under the ring.'],
  ['phasetwo','The trailer','The trailer','The first wave is covered, so the break is not over yet. The next runner arrives at full speed while the defence is standing still.','praise the big who sprints past half way, even when the ball goes elsewhere.']],
 'defend-basketball':[
  ['basketside','Basket side','Basket side','Defend the space, not the ball. Stand between your player and the basket, and the easy lane is gone.','ask, "Which way did you send them?"'],
  ['help','Help side','Help side','The further you are from the ball, the more of the key belongs to you. You are guarding the basket as well as your player.','freeze it and ask, "When did you know your team-mate had been beaten?"'],
  ['helper','Help the helper','Help the helper','When somebody helps, somebody is left. The next defender drops towards the basket, and the player furthest from it is left open.','ask, "Who was open, and who should have covered them?"']],
 'defend-fullcourt':[
  ['oneback','One back','One back','You cannot win two on one. You can make it slow, and slow is enough, because your team-mates are running.','praise every second they buy, not only the stop.'],
  ['twominds','Two minds','In two minds','You have the basket covered. Now make the ball carrier unsure: pass, or go? Every moment they spend deciding is a team-mate getting back.','ask the ball carrier, "What did you think I was going to do?" If they knew, the stunt was not good enough.'],
  ['twoback','Two back','Two back','One of you takes the ball and the other takes the basket. Three attackers, two jobs.','make them call it out loud: "Ball!" and "Basket!"'],
  ['sprint','The sprint back','The sprint back','You are behind the play. Run to the space they want, not to the place the ball is now.','reward the first three steps after the turnover.']]};
const TALK={
 'attack-fullcourt':{
  outlet:['5 has the rebound with a crowd around them. Who should get the first pass?','1, wide of the key and facing up the floor. Two dribbles later 2 is ahead of everyone, so the next pass makes it 1 on 0.'],
  twoone:['Two of us, one of them. What does 1 need to make the defender do?','Commit. 1 goes at the basket until the defender has to step up, then 2 gets it 1 on 0. If the defender never steps up, 1 finishes.'],
  threetwo:['Three against two. Where does 1 take the ball?','To the free throw line, in the middle. One defender comes to the ball, the other cannot guard both sides, and 2 gets it for the finish.'],
  phasetwo:['2 and 3 are both covered. Is the break over?','Not yet. 5 is arriving at full speed and nobody has picked them up. 1 passes, and the overlap is back.']},
 'defend-basketball':{
  basketside:['1 is about to go past you. Where do you need to be?','Between 1 and the basket, a little to the middle side. 1 can still go wide, but the straight line is gone and it is 1 on 1 again.'],
  help:['1 has beaten your team-mate on the far side. You are guarding 3. Where do you go?','To the edge of the key in front of the basket, before 1 gets there. 3 is the long pass, and the long pass gives you time to get back.'],
  helper:['Your team-mate has left 3 to stop the ball. You are guarding 2. Who is yours now?','3, close to the basket. You drop, and 2 is left alone because 2 is furthest from it. Everyone rotates towards the basket.']},
 'defend-fullcourt':{
  oneback:['Two are coming and you are the only one back. Where do you go?','Back to the basket. Nobody gets a free run, both attackers have to slow down, and your team-mate has time to arrive.'],
  twominds:['You have protected the basket, and 1 is coming with 2 alongside. What do you do?',''],
  twoback:['Three on two. Your team-mate is taking the ball. Where do you go?','Behind them, in front of the basket. From there you can reach either side on the first pass, and the overlap is gone.'],
  twobackStop:['Three on two. Your team-mate is going out to meet the ball. Where do you go?','Basket side, towards 2. Your team-mate went out, so the first pass belongs to you.'],
  sprint:['They are away and you are behind the ball. Where do you run?','Past the ball, to the basket side of 3. Chasing the ball leaves 3 free. Getting there first makes the numbers even.']}};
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
 'passing-ahead-in-transition':'Passing Ahead in Transition','defend-the-space':'Defend the Space',
 'game-5-basket-side':'Game 5: Basket Side','game-3-the-space-behind-you':'Game 3: The Space Behind You'};
const POSTS={
 structural:{basketball:'why-spacing-is-undertaught',soccer:'same-game-bigger-pitch',netball:'the-five-kinds-of-space'},
 created:{basketball:'the-run-starts-before-the-pass',soccer:'great-players-dont-create-space-alone',netball:'get-off-the-straight-line'},
 borrowed:{basketball:'playing-off-the-gravity',soccer:'playing-off-the-gravity',netball:'playing-off-the-gravity'},
 temporal:{basketball:'rhythm-the-skill-nobody-teaches',soccer:'the-ball-moves-faster-than-the-defence',netball:'patience-is-an-attacking-skill'},
 transition:{basketball:'passing-ahead-in-transition',soccer:'passing-ahead-in-transition',netball:'passing-ahead-in-transition'}};
// full-court attack shares one post; defence scenes use these, or fall back to Defend the Space
const DEFEND={basketside:'game-5-basket-side',sprint:'game-3-the-space-behind-you',oneback:'game-3-the-space-behind-you'};
const post=()=>D()?DEFEND[kind]||'defend-the-space':sport==='fullcourt'?'passing-ahead-in-transition':POSTS[kind][sport];

let side='attack',sport='basketball',kind='structural',base=[],spot=null,res=null,was=null,shown=false,frames=[],i=0,playing=false,asked=false,live=null,drag=null,last=0,pulse=-1,note='';
const cur=()=>live||frames[i];
const art=$('art'),heat=$('heat'),ctx=heat.getContext('2d');
const wide=matchMedia('(min-width:761px)');
// the full court lies on its side when there is room for it
const flat=()=>sport==='fullcourt'&&wide.matches;
const XY=(x,y)=>{const s=S[sport];return flat()?[20+(s.h-y)*s.px,20+x*s.px]:[20+x*s.px,20+y*s.px]};
const back=(u,v)=>{const s=S[sport];return flat()?[(v-20)/s.px,s.h-(u-20)/s.px]:[(u-20)/s.px,(v-20)/s.px]};
const at=(x,y)=>XY(x,y).map(q=>q.toFixed(1)).join(' ');
const D=()=>side==='defend',SC=()=>(D()?DefenceScenes:SpaceScenes)[sport][kind];
const TABS=(a=side,b=sport)=>MORE[a+'-'+b]||KINDS;
const words=()=>{const t=TALK[side+'-'+sport];return t?(t[kind+(M.policy.outnumbered==='stop'?'Stop':'')]||t[kind]):SAY[sport][kind]};
const asking=()=>D()&&!res&&i>=base.length-1;
const X=x=>20+x*S[sport].px,Y=y=>20+y*S[sport].px;

/* ---- the three floors, drawn in the site's court style ---- */
function floor(){
 const s=S[sport],w=s.w*s.px,h=s.h*s.px,l='fill="none" stroke="#8a7a63" stroke-width="2.2"',f='fill="#e9dfc6" stroke="#8a7a63" stroke-width="2.2"';
 let under='',over=`<rect x="20" y="20" width="${w}" height="${h}" ${l}/>`;
 if(sport==='fullcourt'){
  const key=`<rect x="121" y="20" width="98" height="116" ${f}/>`,end=`<rect x="121" y="20" width="98" height="116" ${l}/><circle cx="170" cy="136" r="36" ${l}/><path d="M38 20V80A135 135 0 0 0 302 80V20" ${l}/><path d="M152 44H188" stroke="#8a7a63" stroke-width="4"/><circle cx="170" cy="51.5" r="5.5" fill="none" stroke="#c2410c" stroke-width="2.5"/>`;
  const turn=q=>flat()?`<g transform="matrix(0 1 -1 0 600 0)">${q}</g>`:q,both=q=>q+`<g transform="rotate(180 170 300)">${q}</g>`;
  under=turn(both(key));over=turn(over+both(end)+`<path d="M20 300H320" ${l}/><circle cx="170" cy="300" r="36" ${l}/>`);
 }else if(sport==='basketball'){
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
 const W=(flat()?h:w)+40,H=(flat()?w:h)+40;art.setAttribute('viewBox',`0 0 ${W} ${H}`);
 Object.assign(heat.style,{left:20/W*100+'%',top:20/H*100+'%',width:(W-40)/W*100+'%',height:(H-40)/H*100+'%'});
 const q=sport==='soccer'?3.4:sport==='fullcourt'?8:12;heat.width=Math.round((W-40)/s.px*q);heat.height=Math.round((H-40)/s.px*q);
 // paint goes beneath the colouring, so draw it as the board's own background
 $('board').style.background=`#f6efe2 url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${under}</svg>`)}") 0 0/100% 100%`;
 const st=cur(),mine=D()?SC().mover:-1,defs=s.defs||st.d.map((_,k)=>k===mine?'you':k>=s.att.length?'GK':'x'),hue=(a,k)=>D()?(a==='a'?'#7a6a50':k===mine?'#f0a63a':'#006437'):(a==='a'?'#006437':'#7a6a50');
 const man=(who,k,lab)=>`<g class="pl" data-s="${who}" data-k="${k}" tabindex="${D()&&!(who==='d'&&k===mine)?-1:0}" role="button" aria-label="${who==='a'?'Attacker':'Defender'} ${lab}"><circle r="${s.disc+8}" fill="transparent"/><circle cx="2.5" cy="2.5" r="${s.disc}" fill="#5f5546" opacity=".18"/><circle r="${s.disc}" fill="${hue(who,k)}"/><circle class="ring" r="${s.disc+3}" fill="none"/><text font-size="${lab.length>1?s.disc*.82:s.disc}" fill="${who==='d'&&k===mine?'#1c1917':'#fffaf0'}">${lab}</text></g>`;
 art.innerHTML=`<defs><clipPath id="clip"><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="16"/></clipPath></defs><g clip-path="url(#clip)">${over}<g id="lanes"></g><g id="spot"></g>${st.d.map((_,k)=>man('d',k,defs[k])).join('')}${st.a.map((_,k)=>man('a',k,s.att[k])).join('')}<g id="ball" pointer-events="none"><circle cx="2" cy="2" r="6.5" fill="#5f5546" opacity=".2"/><circle r="6.5" fill="#c2410c"/><path d="M-6.5 0H6.5M0-6.5V6.5" stroke="#f6efe2" stroke-width="1.1"/></g></g>`;
}

function paint(st){
 const w=heat.width,h=heat.height,s=S[sport];
 if(!$('o-space').checked){ctx.clearRect(0,0,w,h);return}
 const im=ctx.createImageData(w,h),d=im.data,f=flat(),us=D()?-1:1;let n=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const e=us*(f?M.edge(st,(y+.5)/h*s.w,(1-(x+.5)/w)*s.h):M.edge(st,(x+.5)/w*s.w,(y+.5)/h*s.h)),a=Math.min(1,Math.abs(e)/s.fade);
  if(e>0){d[n]=0;d[n+1]=118;d[n+2]=62;d[n+3]=34+a*120}else{d[n]=120;d[n+1]=98;d[n+2]=70;d[n+3]=16+a*92}
  n+=4}
 ctx.putImageData(im,0,0);
}

let tick=0;
function draw(){
 const st=cur(),s=S[sport];paint(st);
 art.querySelectorAll('.pl').forEach(g=>{const p=st[g.dataset.s][g.dataset.k];g.setAttribute('transform',`translate(${at(p.x,p.y)})`);g.style.display=p.y>s.h+.6?'none':''});
 // the ball rides on the holder's shoulder
 const o=st.flight||st.shot?0:s.disc*.95;const bp=XY(st.b.x,st.b.y);$('ball').setAttribute('transform',`translate(${bp[0]+o} ${bp[1]-o*.8})`);
 $('lanes').innerHTML=!$('o-lanes').checked||st.flight||st.shot?'':st.a.map((p,k)=>{
  if(k===st.holder||p.y>s.h+.3)return'';if(M.lane(st,k)==='shut')return'';const r=M.better(st,k);
  return`<path d="M${at(st.b.x,st.b.y)}L${at(p.x,p.y)}" stroke="#c2410c" stroke-linecap="round" ${r?'stroke-width="4.5" opacity=".9"':'stroke-width="2.2" stroke-dasharray="1 7" opacity=".75"'}/>`}).join('');
 const me=D()&&st.d[SC().mover];$('spot').innerHTML=me&&spot&&!res?`<path d="M${at(me.x,me.y)}L${at(...spot)}" stroke="#1c1917" stroke-width="2.5" stroke-dasharray="6 5"/><circle r="${s.disc+1}" transform="translate(${at(...spot)})" fill="#f0a63a" fill-opacity=".45" stroke="#1c1917" stroke-width="2.5"/>`:'';
 if(tick++%4===0||!playing){const q=M.stats(st);$('m-own').textContent=(D()?100-q.own:q.own)+'%';if(q.open!==null)$('m-open').textContent=q.open;
  if(!st.flight&&!st.shot){const n=M.numbers(st,st.holder);$('m-num').textContent=n.feed?'Feed':n.text;$('rung').innerHTML=RUNGS.map(x=>`<span${x===n.text?' class="on"':''}>${x}</span>`).join('');
   $('rk').textContent=D()?(st.foul?'Offensive foul. Our ball.':n.over?'They have an overlap. Get the numbers even.':'No overlap. Hold them here.'):n.feed?'This player cannot shoot from here. Feed someone who can.':n.over?'An overlap. Go and use it.':n.d>1?'Even numbers. Move, or move the ball, to make an overlap.':'One defender to beat. Is there an overlap to find first?'}}
 const now=i/(frames.length-1)*100;$('scrub').value=i;const c=$('cur');if(c){c.setAttribute('x',now-.4);c.style.opacity=live?.25:1}
 $('play').innerHTML=playing?'<svg viewBox="0 0 20 20"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg>':'<svg viewBox="0 0 20 20"><path d="M5 2l13 8-13 8z"/></svg>';$('play').setAttribute('aria-label',playing?'Pause':'Play');
}

function spark(){
 const v=[];for(let k=0;k<=60;k++){const o=M.stats(frames[Math.round(k/60*(frames.length-1))],16).own;v.push(D()?100-o:o)}
 const lo=Math.min(...v)-6,hi=Math.max(...v)+3,y=q=>50-(q-lo)/(hi-lo)*44,ask=Math.min(99.5,SC().ask/M.DT/(frames.length-1)*100);
 $('spark').innerHTML=`<path d="M0 52${v.map((q,k)=>`L${k/60*100} ${y(q).toFixed(1)}`).join('')}L100 52Z" fill="#006437" opacity=".3"/><rect x="${ask-.25}" y="0" width=".5" height="52" fill="#d97706"/><rect id="cur" y="0" width=".8" height="52" fill="#1c1917"/>`;
}

function card(){
 const [q,a]=words(),sc=SC(),end=i>=frames.length-1;let t=q,b='';
 $('space-board').classList.toggle('choose',asking()&&!SC().tricks);
 if(D()){
  const show='<button class="alt" data-do="answer">Show me one answer</button>';
  if(res&&i>=base.length-1){t=end?verdict()+(shown?' '+a:''):shown?a:'Watch what your move changes.';b=end?`<button data-do="retry">${sc.tricks?'Try something else':'Try another spot'}</button>`+(shown||sc.tricks?'':show):''}
  else if(asking()&&sc.tricks){t=q;b=TRICKS.map(k=>`<button class="alt" data-do="trick" data-trick="${k[0]}">${k[1]}</button>`).join('')}
  else if(asking()){t=spot?'Send yourself there, or pick a different spot.':q+' Tap the floor to choose.';b=(spot?'<button data-do="send">Play it</button>':'')+show}
  else t='Watch where the space is opening.';
 }else
 if(live){t=note||'Your floor now. Drag anyone, tap a team-mate to pass, or attack.';b=(live.shot?'':`<button data-do="hit">${held?'Keep going':S[sport].still?'Shoot':'Attack the '+GOAL()}</button>`)+'<button class="alt" data-do="reset">Back to the scene</button>'}
 else if(i*M.DT>=sc.ask-.02&&asked&&!playing&&!end){b='<button data-do="go">Show me</button><button class="alt" data-do="try">Let me try</button>'}
 else if(i*M.DT>sc.ask+.05){t=a;b=end?'<button data-do="again">Play it again</button><button class="alt" data-do="try">Let me try</button>':''}
 else t='Watch the players without the ball.';
 if($('said').textContent!==t)$('said').textContent=t;if($('act').innerHTML!==b)$('act').innerHTML=b;
}

// one defender, two attackers: what each choice does to the ball carrier's decision
const TRICKS=[['stunt','Stunt and retreat'],['charge','Set your feet'],['up','Go out to the ball'],['stay','Stay under the basket']];
const TOLD={
 stunt:'You held. 1 saw you jump at the ball, stopped to think, and by then you were back. Do it again and the help arrives. It went from 2 on 1 to 1 on 1.',
 charge:'Offensive foul, our ball. 1 had already decided to go, and you were in the path with your feet set first. Get there late and the foul is yours.',
 up:'They got 2 on 1, and 2 finished. Once you stayed on the ball, 1 had an easy pass. Show yourself, then get back.',
 stay:'They got 2 on 1, and 1 walked in. You never gave 1 anything to think about. How could you make them hesitate?'};
// what your move did, on the numbers ladder
function verdict(){if(SC().tricks)return TOLD[did];const s=S[sport],by=s.att[res.by];
 if(!res.won)return`They got ${res.text}${res.shot?`, and ${by} finished`:''}. Who did that leave open, and could you have been there first?`;
 if(!res.shot)return was.over?`You held. They had ${was.text}, and ended up with nothing better than ${res.text}.`:`You held. They never found an overlap.`;
 return`You held. They had ${was.text}, and ${by} had to finish ${res.text}.`}
let did='';
function send(x,y,kind){did=kind;const st=base.at(-1),more=[];spot=kind?null:[x,y];was=M.numbers(st,st.holder);asked=true;res=M.trial(st,x,y,more,kind);frames=base.concat(more);i=base.length-1;playing=true;$('scrub').max=frames.length-1;spark();draw();card()}
function retry(){res=null;spot=null;shown=false;playing=false;frames=base;i=base.length-1;$('scrub').max=i;spark();draw();card()}
function place(x,y){if(!asking()||SC().tricks)return;const q=M.legal(S[sport],'d',0,x,Math.min(y,S[sport].h-.3));spot=q;draw();card()}
function tabs(){$('kinds').innerHTML=TABS().map(k=>`<button data-kind="${k[0]}">${k[1]}</button>`).join('');
 $('sports').innerHTML=Object.keys(S).filter(k=>D()?DefenceScenes[k]:true).map(k=>`<button data-sport="${k}">${S[k].name}</button>`).join('')}
function load(auto){
 const K=TABS().find(k=>k[0]===kind),sc=SC();if(!sc.answerStop)M.policy.outnumbered='protect';
 $('pol').hidden=!sc.answerStop;$('l-react').hidden=D();document.querySelector(`#pol [value=${M.policy.outnumbered}]`).checked=true;
 base=frames=M.run(sport,D()?Object.assign({},sc,{len:sc.ask}):sc);spot=res=null;shown=false;tabs();
 $('space-board').classList.toggle('tall',sport==='fullcourt');
 document.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.side===side));
 $('t-num').textContent=D()?'if they attack now':'if the ball attacks now';$('t-open').textContent=D()?'passes that hurt us':'passes that improve it';
 $('f-pass').textContent=D()?'Solid orange gives the attack better numbers than going now. Dashed arrives, but improves nothing. No line means your team cuts it out.':'Solid orange gives us better numbers than attacking now. Dashed arrives, but improves nothing. No line means it gets cut out.';
 i=0;live=null;asked=false;note='';tick=0;$('scrub').max=frames.length-1;
 document.querySelectorAll('[data-sport]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sport===sport));
 document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 $('name').textContent=K[2];$('idea').textContent=K[3];$('coach').textContent=K[4];
 $('post').href='/blog/'+post();$('post').textContent=TITLES[post()];
 $('cap').textContent='How much floor we own through the scene. It freezes at the orange mark. '+(sport==='fullcourt'?(flat()?'The attack goes left to right.':'The attack goes up the floor.'):S[sport].rule);
 const nv=$('kinds'),ab=nv.querySelector('[aria-pressed=true]');nv.scrollLeft=ab.offsetLeft-nv.offsetLeft-20;
 floor();spark();playing=auto;draw();card();
}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

function loop(now){
 const dt=Math.min(.05,(now-last)/1000||0);last=now;acc+=dt;let moved=false;
 while(acc>=M.DT){acc-=M.DT;
  if(live){if(!held){M.step(live,M.DT,$('o-react').checked);watch();moved=true}}
  else if(playing){const sc=SC();i++;moved=true;
   if(!asked&&i*M.DT>=sc.ask){asked=true;playing=false}
   if(i>=frames.length-1){i=frames.length-1;playing=false}}}
 if(moved){draw();card()}
 requestAnimationFrame(loop)}
let acc=0;

function free(){if(live)return;live=M.copy(cur());live.a.forEach(p=>{p.tx=p.x;p.ty=p.y});live.going=false;playing=false;note='';held=asked2=said=false}
const GOAL=()=>S[sport].goal[1]>1?'basket':'goal';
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

const pt=e=>{const r=art.getBoundingClientRect(),v=art.viewBox.baseVal;return back((e.clientX-r.left)/r.width*v.width,(e.clientY-r.top)/r.height*v.height)};
art.addEventListener('pointerdown',e=>{if(D()){if(asking()){e.preventDefault();drag={spot:true};art.setPointerCapture(e.pointerId);place(...pt(e))}return}const g=e.target.closest('.pl');if(!g)return;e.preventDefault();free();
 drag={s:g.dataset.s,k:+g.dataset.k,x:e.clientX,y:e.clientY,go:false};art.setPointerCapture(e.pointerId);card()});
art.addEventListener('pointermove',e=>{if(!drag)return;if(drag.spot){place(...pt(e));return}if(!drag.go&&hyp(e.clientX-drag.x,e.clientY-drag.y)<6)return;
 drag.go=true;live[drag.s][drag.k].held=true;put(drag.s,drag.k,...pt(e))});
const drop=()=>{if(!drag)return;if(drag.spot){drag=null;return}live&&(live[drag.s][drag.k].held=false);if(live&&!drag.go&&drag.s==='a')give(drag.k);drag=null;card()};
art.addEventListener('pointerup',drop);art.addEventListener('pointercancel',()=>{if(drag){drag.go=true;drop()}});
art.addEventListener('keydown',e=>{const g=e.target.closest('.pl');if(!g)return;const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key],s=g.dataset.s,k=+g.dataset.k,u=S[sport].w/40,v=m&&(flat()?[m[1]*u,-m[0]*u]:[m[0]*u,m[1]*u]);
 if(D()){if(!asking())return;if(m){e.preventDefault();const o=spot||[cur().d[k].x,cur().d[k].y];place(o[0]+v[0],o[1]+v[1])}else if((e.key==='Enter'||e.key===' ')&&spot){e.preventDefault();send(...spot)}return}
 if(m){e.preventDefault();free();const p=live[s][k];put(s,k,p.x+v[0],p.y+v[1]);card()}
 else if((e.key==='Enter'||e.key===' ')&&s==='a'){e.preventDefault();free();give(k);card()}});

function toggle(){if(live){load(true);return}if(i>=frames.length-1){i=0;asked=false}playing=!playing;draw();card()}
$('play').onclick=toggle;
$('scrub').oninput=e=>{live=null;playing=false;i=+e.target.value;asked=i*M.DT>=SC().ask;draw();card()};
$('act').onclick=e=>{const d=e.target.dataset.do;if(d==='go'){playing=true;card()}if(d==='try'){free();draw();card()}if(d==='hit'){held?(held=false):strike();draw();card()}if(d==='reset')load(false);if(d==='again')load(true);if(d==='send')send(...spot);if(d==='retry')retry();if(d==='trick')send(...SC().def[SC().mover],e.target.dataset.trick);if(d==='answer'){shown=true;send(...(M.policy.outnumbered==='stop'&&SC().answerStop||SC().answer))}};
// links: #sport-kind, or #defend-sport-kind
const hash=()=>{try{history.replaceState(null,'','#'+(D()?'defend-':'')+sport+'-'+kind)}catch{}};
const move=(a,b,c)=>{side=a;sport=(a==='defend'?DefenceScenes:SpaceScenes)[b]?b:'basketball';const t=TABS().map(k=>k[0]);kind=t.includes(c)?c:t[0];hash();load(!calm)};
$('sides').onclick=e=>{const d=e.target.dataset.side;if(d&&d!==side)move(d,sport,kind)};
$('sports').onclick=e=>{if(e.target.dataset.sport)move(side,e.target.dataset.sport,kind)};
$('kinds').onclick=e=>{if(e.target.dataset.kind)move(side,sport,e.target.dataset.kind)};
$('pol').onchange=e=>{M.policy.outnumbered=e.target.value;load(false);retry()};
wide.addEventListener('change',()=>{if(sport==='fullcourt')load(false)});
['o-space','o-lanes','o-react'].forEach(k=>$(k).onchange=draw);
const route=()=>{const p=location.hash.slice(1).split('-'),d=p[0]==='defend'&&!!p.shift(),[a,b]=p,z=d?DefenceScenes:SpaceScenes;if(z[a]&&z[a][b]){side=d?'defend':'attack';sport=a;kind=b;return true}};
addEventListener('hashchange',()=>{if(route())load(!calm)});
route();load(!calm);requestAnimationFrame(loop);
