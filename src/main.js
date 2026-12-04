(()=>{'use strict';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const scoreEl=document.querySelector('#score'),livesEl=document.querySelector('#lives'),triesEl=document.querySelector('#tries');
const overlay=document.querySelector('#overlay'),startBtn=document.querySelector('#startBtn'),pauseBtn=document.querySelector('#pauseBtn'),soundBtn=document.querySelector('#soundBtn');
const menuOverlay=document.querySelector('#menuOverlay'),menuCard=document.querySelector('#menuCard'),transitionOverlay=document.querySelector('#transitionOverlay'),transitionText=document.querySelector('#transitionText'),touchControls=document.querySelector('#touchControls');
let W=960,H=540,last=0,raf=0,state='menu',score=0,levelStars=0,lives=5,tries=0,lastAttemptWorld=-1,lastAttemptLevel=-1,camera=0,cameraY=0,sound=true,audio,activeWorld=0,activeLevel=0,selectedWorld=0,menuPage='home',finishing=false;
const W0=960,H0=540,groundY=458,STAR_GATE=50,SAVE_KEY='stickman2dplatformer-progress-v3';
const worlds=[
 {name:'Grüne Wiesen',icon:'🌿',description:'Weite Wiesen, sanfte Sprünge und flinke Dornenkugeln.',sky1:'#17364a',sky2:'#477b6b',hills:'#284e4a',platform:'#385879',top:'#75e4b7',accent:'#76f7c1',star:'#ffe17a',hazard:'#ff687d',hazardKind:'thorn'},
 {name:'Frostgipfel',icon:'❄️',description:'Rutschige Höhen, blaue Kristalle und eisige Patrouillen.',sky1:'#142d50',sky2:'#5494ad',hills:'#315578',platform:'#456d91',top:'#a6e5f4',accent:'#8de6ff',star:'#f5fcff',hazard:'#9beaff',hazardKind:'ice'},
 {name:'Goldene Dünen',icon:'☀️',description:'Wüstenwind, glühende Feuerbälle und lange Sprungweiten.',sky1:'#492d37',sky2:'#c17a51',hills:'#8a5b45',platform:'#75584b',top:'#ffc36e',accent:'#ffcf73',star:'#fff09a',hazard:'#ff7049',hazardKind:'fire'},
 {name:'Kristallhöhlen',icon:'🔮',description:'Dunkle Höhlen mit schwebenden Kristallsplittern.',sky1:'#251b46',sky2:'#68558b',hills:'#44335f',platform:'#52436f',top:'#d0a5ff',accent:'#c9a1ff',star:'#fff09a',hazard:'#df83ff',hazardKind:'crystal'},
 {name:'Himmelsinseln',icon:'☁️',description:'Schmale Wolkenwege und wandernde Gewitterfunken.',sky1:'#17466a',sky2:'#70b8c5',hills:'#437997',platform:'#4b7792',top:'#b6f0e2',accent:'#90f4dc',star:'#fff29a',hazard:'#c9f8ff',hazardKind:'storm'},
 {name:'Magma-Vulkan',icon:'🌋',description:'Die letzte Welt: Lavafelder, Flammen und der schwerste Weg.',sky1:'#35152b',sky2:'#a13f36',hills:'#633039',platform:'#573442',top:'#ff8051',accent:'#ff7659',star:'#fff09a',hazard:'#ff4f2e',hazardKind:'lava'}
];
let Wpx=960,Hpx=540,worldW=3200,activeTheme=worlds[0],platforms=[],stars=[],hazards=[],goal={x:0,y:360};
const keys={left:false,right:false,jump:false};
const player={x:75,y:0,vx:0,vy:0,w:27,h:47,ground:false,face:1,invuln:0,coyote:0,jumpBuffer:0,jumpsLeft:2,animPhase:0};
function blankProgress(){return{unlockedLevels:worlds.map(()=>1),completed:worlds.map(()=>Array(10).fill(false)),bestStars:worlds.map(()=>Array(10).fill(0))}}
function loadProgress(){try{const raw=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(!raw)return blankProgress();const p=blankProgress();for(let w=0;w<worlds.length;w++){p.unlockedLevels[w]=Math.max(1,Math.min(10,Number(raw.unlockedLevels?.[w])||1));for(let l=0;l<10;l++){p.completed[w][l]=!!raw.completed?.[w]?.[l];p.bestStars[w][l]=Math.max(0,Math.min(10,Number(raw.bestStars?.[w]?.[l])||0))}}return p}catch{return blankProgress()}}
let progress=loadProgress();
function saveProgress(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(progress))}catch{}}
function starsInWorld(w){return progress.bestStars[w].reduce((a,b)=>a+b,0)}
function totalStars(){return progress.bestStars.reduce((sum,levels)=>sum+levels.reduce((a,b)=>a+b,0),0)}
function worldUnlocked(w){return w===0||totalStars()>=STAR_GATE*w}
function levelUnlocked(w,l){return worldUnlocked(w)&&l<progress.unlockedLevels[w]}
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);Wpx=r.width;Hpx=r.height;ctx.setTransform(dpr*Wpx/W0,0,0,dpr*Hpx/H0,0,0)}new ResizeObserver(resize).observe(canvas);resize();
function beep(freq=650,dur=.08){if(!sound)return;try{audio??=new AudioContext();const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.value=freq;g.gain.setValueAtTime(.05,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.start();o.stop(audio.currentTime+dur)}catch{}}
function hud(){scoreEl.textContent=`${levelStars}/10`;livesEl.textContent=lives;triesEl.textContent=tries}
function show(title,text,button='Weiter',emoji='✨'){document.querySelector('#cardTitle').textContent=title;document.querySelector('#cardText').textContent=text;document.querySelector('#cardEmoji').textContent=emoji;startBtn.textContent=button;overlay.classList.remove('hidden')}
function seededRandom(w,l){let seed=(w+1)*0x9e3779b1^(l+1)*0x85ebca6b;return()=>{seed|=0;seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(value,min,max){return Math.max(min,Math.min(max,value))}
function playerBounds(){return{x:player.x+4,y:player.y+1,w:player.w-8,h:player.h-2}}
function circleHitsRect(cx,cy,r,rect){const x=clamp(cx,rect.x,rect.x+rect.w),y=clamp(cy,rect.y,rect.y+rect.h),dx=cx-x,dy=cy-y;return dx*dx+dy*dy<=r*r}
function rectsOverlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function makeLevel(w,l){
 activeWorld=w;activeLevel=l;activeTheme=worlds[w];document.documentElement.style.setProperty('--mint',activeTheme.accent);
 const difficulty=10+w*10+l,random=seededRandom(w,l),segmentCount=Math.min(14,6+Math.floor(difficulty/6)),routeType=(l*5+w*3+Math.floor(random()*4))%18,worldTheme=w,targetGap=112+difficulty*.72,groundBase=Math.max(145,292-difficulty*1.35),levelTheme=l%3;
 // Twelve route blueprints give each run a different large-scale silhouette, not only new gap sizes.
 const anchorYs=[groundY],profileNoise=()=>((random()-.5)*30);
 for(let i=1;i<segmentCount;i++){
  const t=i/(segmentCount-1);let y;
  switch(routeType){
   case 0:y=430-275*t;break;                                      // long climb
   case 1:y=175+265*t;break;                                      // long descent
   case 2:y=430-Math.sin(t*Math.PI)*280;break;                     // high arch
   case 3:y=165+Math.sin(t*Math.PI)*275;break;                     // deep basin
   case 4:y=i%2?190:430;break;                                    // sharp zigzag
   case 5:y=i%2?425:175;break;                                    // reverse zigzag
   case 6:y=430-Math.round(t*4)*67;break;                          // stepped climb
   case 7:y=300+Math.sin(t*Math.PI*4)*115;break;                   // rolling waves
   case 8:y=t<.42?430-260*(t/.42):170+260*((t-.42)/.58);break;     // dip and rise
   case 9:y=t<.34?430-260*(t/.34):t<.68?170:170+260*((t-.68)/.32);break; // shelf
   case 10:y=355-Math.sin(t*Math.PI*4)*175;break;                  // repeated peaks
   case 11:y=280+Math.sin(t*Math.PI*6)*120+Math.sin(t*Math.PI*2)*60;break; // complex waves
   case 12:y=200+Math.cos(t*Math.PI*3)*150+Math.sin(t*Math.PI*8)*40;break; // oscillating path
   case 13:y=t<.5?430-200*t:230+200*((t-.5)/.5);break;            // V-shape
   case 14:y=430-Math.abs(t-.5)*300;break;                         // inverted V
   case 15:y=350+Math.sin(t*Math.PI*2)*100+Math.cos(t*Math.PI*3)*50;break; // spiral pattern
   case 16:y=430-(t<.3?100:t<.7?200:100)*t;break;                 // stair-step variation
   case 17:y=250+Math.sin(t*Math.PI)*100+Math.sin(t*Math.PI*5)*30;break; // layered waves
   default:y=155+random()*285;break;                               // scattered heights
  }
  anchorYs.push(clamp(y+profileNoise(),145,442));
 }
 const floatCounts=Array.from({length:segmentCount-1},(_,i)=>{
  let count;
  switch(routeType){
   case 0:count=1+Math.floor(random()*3);break;
   case 1:case 2:case 3:count=2+Math.floor(random()*3);break;
   case 4:case 5:count=2+Math.floor(random()*4);break;
   case 6:count=1+Math.floor(random()*3);break;
   case 7:count=Math.floor(random()*3);break;
   case 8:count=Math.floor(random()*4);break;
   case 9:count=2+Math.floor(random()*3);break;
   case 10:count=3+Math.floor(random()*3);break;
   case 11:count=2+Math.floor(random()*4);break; // complex waves - more platforms
   case 12:count=1+Math.floor(random()*2);break; // oscillating path - fewer platforms
   case 13:count=3+Math.floor(random()*3);break; // V-shape - medium platforms
   case 14:count=2+Math.floor(random()*5);break; // inverted V - variable platforms
   case 15:count=4+Math.floor(random()*2);break; // spiral pattern - many platforms
   case 16:count=1+Math.floor(random()*2);break; // stair-step - fewer platforms
   case 17:count=3+Math.floor(random()*3);break; // layered waves - medium platforms
   default:count=Math.floor(random()*6);break;
  }
  const rise=Math.abs(anchorYs[i+1]-anchorYs[i]),rawGap=targetGap+(random()-.5)*(25+difficulty*.24);
  const minimumForRise=Math.max(0,Math.ceil(rise/52)-1),minimumForReach=rawGap>188?1:0;
  return Math.min(5,Math.max(count,minimumForRise,minimumForReach));
 });
 const desiredFloatWidths=floatCounts.map(n=>n?Math.max(52,88-difficulty*.4+random()*14):0),clearances=floatCounts.map(n=>n?20+random()*10:0);
 const gapPlans=floatCounts.map((count,i)=>{
  let shape=(random()-.5)*56;
  if(routeType===4||routeType===5)shape+=i%2?22:-16;
  else if(routeType===7)shape+=i%2?16:-20;
  else if(routeType===10)shape+=i%3===1?24:-14;
  else if(routeType===11)shape+=Math.sin(i*1.3)*26;               // complex waves - rhythmic gaps
  else if(routeType===12)shape+=i%2?-18:20;                       // oscillating path - alternating
  else if(routeType===13)shape+=i%3===0?26:-12;                   // V-shape - long-short rhythm
  else if(routeType===14)shape+=(random()-.5)*70;                 // inverted V - chaotic gaps
  else if(routeType===15)shape+=i%2?20:-8;                        // spiral pattern - steady rhythm
  else if(routeType===16)shape+=i%2?14:-24;                       // stair-step - short-long
  else if(routeType===17)shape+=Math.cos(i*.9)*22;                // layered waves - smooth rhythm
  const raw=clamp(targetGap+shape,100,208);
  if(!count)return{gap:raw,intervals:[]};
  const width=desiredFloatWidths[i],clearance=clearances[i],extraMax=34+difficulty*.72,intervals=[];
  for(let k=0;k<=count;k++){
   const edge=k===0||k===count,minimum=edge?width*.5+clearance:width+clearance;
   let extra=random()*extraMax;
   if(routeType===4||routeType===5)extra+=k%2?extraMax*.35:0;
   else if(routeType===7)extra+=Math.sin((k+1)*Math.PI/(count+2))*extraMax*.45;
   else if(routeType===11)extra+=Math.sin(k*1.1)*extraMax*.3;      // complex waves - wavy spacing
   else if(routeType===12)extra+=k%2?extraMax*.25:0;               // oscillating path - clustered
   else if(routeType===13)extra+=(k%2?-1:1)*extraMax*.3;           // V-shape - alternating spread
   else if(routeType===14)extra+=random()*extraMax*.4;             // inverted V - extra chaos
   else if(routeType===15)extra+=Math.cos(k*.8)*extraMax*.35;      // spiral pattern - smooth pulses
   else if(routeType===16)extra+=k%3===0?extraMax*.4:0;            // stair-step - periodic bursts
   else if(routeType===17)extra+=Math.sin(k*.6)*extraMax*.4;       // layered waves - gentle waves
   intervals.push(minimum+extra);
  }
  return{gap:intervals.reduce((sum,value)=>sum+value,0),intervals};
 });
 const widthPatterns=[1,.75,.9,1.08,.72,.82,1.14,.68,1.02,.78,.7,.86,.8,.95,.88,.92,.84,.9],groundWidths=Array.from({length:segmentCount-1},(_,i)=>Math.max(124,(groundBase+(random()-.5)*115)*widthPatterns[routeType]));
 const styleExtraHazards=[0,1,1,1,2,1,0,1,1,2,2,1,2,1,2,2,1,2][routeType];
 platforms=[];stars=[];hazards=[];const segments=[];let x=0;
 for(let i=0;i<segmentCount;i++){
  const width=i===0?280:groundWidths[i-1],segment={x,y:anchorYs[i],w:width};segments.push(segment);platforms.push({x:segment.x,y:segment.y,w:segment.w,h:100,kind:'ground'});
  if(i<segmentCount-1){
   const plan=gapPlans[i],gap=plan.gap,floatCount=floatCounts[i],floatWidth=floatCount?desiredFloatWidths[i]:0;let previousY=segment.y,cursor=segment.x+segment.w;
   for(let j=0;j<floatCount;j++){
    cursor+=plan.intervals[j];
    const t=(j+1)/(floatCount+1),lineY=segment.y+(anchorYs[i+1]-segment.y)*t,remaining=floatCount-j-1;
    const wave=routeType===4||routeType===5?(j%2?16:-16):routeType===7?Math.sin(t*Math.PI*3)*25:routeType===10?Math.sin(t*Math.PI*2)*22:routeType===11?Math.sin(t*Math.PI*4)*30:routeType===12?Math.cos(t*Math.PI*2)*20:routeType===13?(j%2?20:-20):routeType===14?(random()-.5)*50:routeType===15?Math.sin(t*Math.PI*5)*28:routeType===16?(j%2?14:-14):routeType===17?Math.sin(t*Math.PI*3)*30:(random()-.5)*42;
    const low=Math.max(previousY-52,anchorYs[i+1]-52*(remaining+1)),high=Math.min(previousY+52,anchorYs[i+1]+52*(remaining+1));
    const platformY=clamp(lineY+wave,low,high),platformX=cursor-floatWidth/2;
    platforms.push({x:platformX,y:platformY,w:floatWidth,h:17,kind:'float'});previousY=platformY;
   }
   x=segment.x+segment.w+gap
  }
 }
 const lastSegment=segments.at(-1);worldW=lastSegment.x+lastSegment.w;goal={x:worldW-86,y:lastSegment.y-98};
 for(let i=0;i<10;i++){const si=Math.min(segmentCount-1,Math.floor(i*segmentCount/10)),segment=segments[si],margin=Math.min(48,segment.w*.18),randomX=segment.x+margin+random()*Math.max(20,segment.w-margin*2),sx=i===9?Math.max(segment.x+margin+12,Math.min(goal.x-28,segment.x+segment.w-margin-12)):randomX;let sy=segment.y-(i%3===0?64+random()*20:28+random()*30);const starRadius=13;const minClearance=25;sy=clamp(sy,105,segment.y-minClearance);const star={x:sx,y:sy,got:false};const checkStarCollision=(testStar)=>{const platformsNearby=platforms.filter(p=>{const distance=Math.abs(p.x+testStar.x)<200;return distance&&(p.y<=testStar.y+starRadius&&p.y+p.h>=testStar.y-starRadius)});for(const platform of platformsNearby){const platformLeft=p.x+8;const platformRight=p.x+p.w-8;const platformTop=p.y;const platformBottom=p.y+p.h;const starLeft=testStar.x-starRadius;const starRight=testStar.x+starRadius;const starTop=testStar.y-starRadius;const starBottom=testStar.y+starRadius;if(starRight>platformLeft&&starLeft<platformRight&&starBottom>platformTop&&starTop<platformBottom){return true}}return false};if(checkStarCollision(star)){const safeY=segment.y-minClearance-starRadius-5;star.y=Math.max(105,safeY)}stars.push(star)}
 const count=Math.min(11,2+Math.floor(difficulty/7)+styleExtraHazards);
 for(let i=0;i<count;i++){
  const si=Math.min(segments.length-1,1+Math.floor((i+random()*.35)*(segments.length-1)/count)),seg=segments[si],nearbyFloats=platforms.filter(p=>p.kind==='float'&&p.x>seg.x-190&&p.x<seg.x+seg.w+110),useFloat=nearbyFloats.length>0&&random()<.34;
  const perch=useFloat?nearbyFloats[Math.floor(random()*nearbyFloats.length)]:null,surface=perch||seg;
  const left=surface.x+(perch?16:Math.min(38,surface.w*.18)),right=surface.x+surface.w-(perch?16:Math.min(38,surface.w*.18)),hx=left+random()*Math.max(2,right-left),hy=surface.y-(perch?17:22);
  const speed=(random()>.5?1:-1)*(.92+difficulty*.035);
  hazards.push({x:hx,startX:hx,y:hy,baseY:hy,lo:left,hi:right,s:speed,startS:speed,r:14+Math.min(7,difficulty*.075),kind:activeTheme.hazardKind,tick:i*53+random()*80,active:true,seed:i});
 }
}
function resetRun(){score=0;levelStars=0;lives=5;finishing=false;player.x=75;player.y=groundY-player.h;camera=player.x+player.w/2-480;cameraY=player.y-330;stars.forEach(s=>s.got=false);hazards.forEach(h=>{h.x=h.startX;h.s=h.startS;h.y=h.baseY;h.tick=h.seed*53;h.active=true});player.vx=player.vy=0;player.ground=false;player.invuln=0;player.coyote=0;player.jumpBuffer=0;player.jumpsLeft=2;player.animPhase=0;hud()}
function startLevel(w,l){if(!levelUnlocked(w,l))return;if(w===lastAttemptWorld&&l===lastAttemptLevel)tries++;else{tries=1;lastAttemptWorld=w;lastAttemptLevel=l}makeLevel(w,l);resetRun();state='play';updateTouchControls();menuOverlay.classList.add('hidden');overlay.classList.add('hidden');transitionOverlay.classList.add('hidden');clearKeys();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function resumeGame(){state='play';updateTouchControls();overlay.classList.add('hidden');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function clearKeys(){keys.left=false;keys.right=false;keys.jump=false}
function updateTouchControls(){const coarse=window.matchMedia?.('(pointer: coarse)').matches,noHover=window.matchMedia?.('(hover: none)').matches,mobileTouch=(coarse&&noHover)||((navigator.maxTouchPoints||0)>0&&window.innerWidth<=850);touchControls.classList.toggle('hidden',!(mobileTouch&&state==='play'))}
addEventListener('resize',updateTouchControls);addEventListener('orientationchange',updateTouchControls);
function pause(){if(state==='play'){state='pause';updateTouchControls();clearKeys();show('Kurz verschnaufen?','Dein Abenteuer wartet genau hier auf dich.','Weiter','⏸️')}else if(state==='pause')resumeGame()}
function renderMenu(page='home',worldIndex=selectedWorld){menuPage=page;selectedWorld=worldIndex;menuOverlay.classList.remove('hidden');if(page==='home'){menuCard.innerHTML=`<div class="menuMark">↗</div><h2>Stickman2DPlatformer</h2><p>60 knifflige Parcours in sechs Welten. Jeder Level hat immer denselben Weg.</p><button class="primary" data-action="worlds">Welten auswählen</button><div class="menuHint">← → laufen · Leertaste / ↑ springen · Doppelsprung möglich</div>`;return}
 if(page==='worlds'){menuCard.innerHTML=`<div class="menuTop"><button class="menuBack" data-action="home">← Start</button><span class="menuCount">${worlds.filter((_,i)=>worldUnlocked(i)).length} / ${worlds.length} Welten · ${totalStars()} Sterne im Topf</span></div><h2>Welten</h2><p>Alle Sterne zählen in einen Topf. Jede Welt kostet ${STAR_GATE} Sterne mehr als die vorherige.</p><div class="worldGrid">${worlds.map((world,i)=>{const unlocked=worldUnlocked(i),cost=STAR_GATE*i;return `<button class="worldCard ${unlocked?'':'locked'}" data-action="world" data-world="${i}" ${unlocked?'':'disabled'} style="--world-accent:${world.accent}"><span class="worldIcon">${unlocked?world.icon:'🔒'}</span><strong>${world.name}</strong><small>${world.description}</small><span class="worldProgress">${unlocked?`${starsInWorld(i)} Sterne · ${progress.completed[i].filter(Boolean).length}/10 Level fertig`:`${totalStars()}/${cost} Sterne`}</span></button>`}).join('')}</div>`;return}
 const world=worlds[selectedWorld];menuCard.innerHTML=`<div class="menuTop"><button class="menuBack" data-action="worlds">← Welten</button><span class="menuCount">${starsInWorld(selectedWorld)} / 100 Sterne · ${totalStars()} im Topf</span></div><div class="worldHeading"><span>${world.icon}</span><div><h2>${world.name}</h2><p>${world.description}</p></div></div><div class="levelGrid">${Array.from({length:10},(_,i)=>{const unlocked=levelUnlocked(selectedWorld,i),done=progress.completed[selectedWorld][i],best=progress.bestStars[selectedWorld][i];return `<button class="levelCard ${unlocked?'':'locked'} ${done?'completed':''}" data-action="level" data-level="${i}" ${unlocked?'':'disabled'} style="--world-accent:${world.accent}"><span class="levelNumber">${unlocked?i+1:'🔒'}</span><small>${done?'Geschafft':unlocked?'Spielen':'Gesperrt'}</small><span class="levelStars">${'★'.repeat(best)}${'☆'.repeat(10-best)}</span></button>`}).join('')}</div><div class="menuHint">Level werden nacheinander freigeschaltet. Alle Sterne zählen in einen Topf für neue Welten.</div>`}
// Ensure only one click listener exists
if (!menuCard.hasAttribute('data-handler-initialized')) {
    menuCard.setAttribute('data-handler-initialized', 'true');
    menuCard.addEventListener('click', e => {
        const b = e.target.closest('[data-action]');
        if (!b || b.disabled) return;
        const action = b.dataset.action;
        if (action === 'worlds') renderMenu('worlds');
        else if (action === 'home') renderMenu('home');
        else if (action === 'world') renderMenu('levels', Number(b.dataset.world));
        else if (action === 'level') startLevel(selectedWorld, Number(b.dataset.level));
    });
}
function renderProgress(){const w=activeWorld,l=activeLevel;progress.completed[w][l]=true;progress.bestStars[w][l]=Math.max(progress.bestStars[w][l],levelStars);progress.unlockedLevels[w]=Math.max(progress.unlockedLevels[w],Math.min(10,l+2));saveProgress()}
function finishLevel(){if(finishing)return;finishing=true;state='transition';updateTouchControls();clearKeys();renderProgress();transitionText.innerHTML=`${worlds[activeWorld].icon} &nbsp; Welt ${activeWorld+1} · Level ${activeLevel+1}<br><strong>Geschafft!</strong><br><span>+${levelStars} Sterne</span>`;transitionOverlay.classList.remove('hidden');beep(880,.24);setTimeout(()=>{transitionOverlay.classList.add('hidden');state='menu';renderMenu('levels',activeWorld);last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(renderIdle)},850)}
function begin(){if(state==='dead')startLevel(activeWorld,activeLevel);else if(state==='pause')resumeGame()}
startBtn.onclick=begin;pauseBtn.onclick=pause;soundBtn.onclick=()=>{sound=!sound;soundBtn.textContent=sound?'🔊':'🔇'};
addEventListener('blur',clearKeys);addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp',' ','Space'].includes(e.key))e.preventDefault();if(e.repeat)return;if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')keys.left=true;if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')keys.right=true;if(e.key===' '||e.key==='ArrowUp'||e.key.toLowerCase()==='w')setJump();if(e.key.toLowerCase()==='p'||e.key==='Escape')pause();if(state==='menu'&&e.key==='Enter'){if(menuPage==='home')renderMenu('worlds')}});
function setJump(){if(state==='play')player.jumpBuffer=10;keys.jump=true}
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')keys.left=false;if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')keys.right=false;if(e.key===' '||e.key==='ArrowUp'||e.key.toLowerCase()==='w')keys.jump=false});
document.querySelectorAll('.touch button').forEach(b=>{const k=b.dataset.key,down=e=>{e.preventDefault();if(k==='jump')setJump();else keys[k]=true},up=e=>{e.preventDefault();if(k==='jump')keys.jump=false;else keys[k]=false};b.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,up))});
function rounded(x,y,w,h,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function drawBg(){const g=ctx.createLinearGradient(0,0,0,H0);g.addColorStop(0,activeTheme.sky1);g.addColorStop(1,activeTheme.sky2);ctx.fillStyle=g;ctx.fillRect(0,0,W0,H0);for(let i=0;i<55;i++){const x=((i*173-camera*.12)%1020+1020)%1020,y=(i*89)%255;ctx.globalAlpha=.18+(i%4)*.06;ctx.fillStyle='#ffffff';ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;for(let layer=0;layer<2;layer++){ctx.fillStyle=activeTheme.hills;ctx.globalAlpha=layer?.7:.45;ctx.beginPath();ctx.moveTo(0,450);for(let x=0;x<=1000;x+=80){const wx=x+camera*(layer?.22:.11),yy=340+Math.sin(wx*.008+layer)*36+Math.sin(wx*.019)*18+layer*42;ctx.lineTo(x,yy)}ctx.lineTo(960,540);ctx.lineTo(0,540);ctx.fill()}ctx.globalAlpha=1}
function hazardIsActive(h){return h.kind!=='fire'&&h.kind!=='lava'||h.active}
function drawHazard(h){const active=hazardIsActive(h);ctx.save();ctx.translate(h.x,h.y);ctx.globalAlpha=active?1:.32;ctx.shadowColor=activeTheme.hazard;ctx.shadowBlur=active?14:3;ctx.fillStyle=activeTheme.hazard;
 if(h.kind==='lava'){ctx.beginPath();ctx.ellipse(0,8,h.r*1.65,h.r*.7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffd16a';ctx.fillRect(-h.r*.75,-4,h.r*1.5,3)}
 else if(h.kind==='ice'||h.kind==='crystal'){ctx.rotate(Math.PI/4);ctx.fillRect(-h.r*.72,-h.r*.72,h.r*1.44,h.r*1.44);ctx.fillStyle='#ffffff99';ctx.fillRect(-2,-h.r*.6,4,h.r*1.2)}
 else if(h.kind==='fire'){ctx.beginPath();ctx.arc(0,0,h.r*.8,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-h.r*.55,4);ctx.quadraticCurveTo(-h.r,-h.r,-h.r*.15,-h.r*1.3);ctx.quadraticCurveTo(h.r*.15,-h.r*.5,h.r*.65,-h.r);ctx.quadraticCurveTo(h.r*1.1,h.r*.1,-h.r*.55,4);ctx.fill()}
 else if(h.kind==='storm'){ctx.beginPath();ctx.moveTo(-h.r*.45,-h.r);ctx.lineTo(h.r*.2,-h.r*.15);ctx.lineTo(-h.r*.1,-h.r*.15);ctx.lineTo(h.r*.45,h.r);ctx.lineTo(-h.r*.25,h.r*.2);ctx.lineTo(0,h.r*.2);ctx.closePath();ctx.fill()}
 else{ctx.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6,r=i%2?h.r*.72:h.r;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill()}
 ctx.restore()}
function drawWorld(){ctx.save();ctx.translate(-camera,-cameraY);for(const p of platforms){rounded(p.x,p.y,p.w,p.h,p.kind==='ground'?8:6,activeTheme.platform);rounded(p.x,p.y,p.w,p.kind==='ground'?9:6,5,activeTheme.top);if(p.kind==='ground')for(let x=p.x+13;x<p.x+p.w-5;x+=28){ctx.fillStyle='#ffffff12';ctx.fillRect(x,p.y+18,11,3)}}
 for(const s of stars){if(s.got)continue;const bob=Math.sin(performance.now()*.004+s.x)*4;ctx.save();ctx.translate(s.x,s.y+bob);ctx.shadowColor=activeTheme.star;ctx.shadowBlur=15;ctx.fillStyle=activeTheme.star;ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?7:13;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.restore()}
 hazards.forEach(drawHazard);ctx.fillStyle='#e7efff';ctx.fillRect(goal.x,goal.y,5,100);for(let row=0;row<4;row++)for(let col=0;col<4;col++){ctx.fillStyle=(row+col)%2?'#ffffff':activeTheme.accent;ctx.fillRect(goal.x+5+col*10,goal.y+row*10,10,10)}ctx.restore();drawPlayer()}
function drawPlayer(){const x=480,y=Math.max(-120,Math.min(520,player.y-cameraY)),running=player.ground&&Math.abs(player.vx)>.35,phase=player.animPhase,stride=running?Math.sin(phase)*12*player.face:0,armSwing=running?Math.sin(phase+Math.PI)*10*player.face:0,bob=running?Math.abs(Math.sin(phase))*2:0;ctx.save();ctx.translate(x,y+bob);ctx.rotate(running?player.face*.045:0);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#f6f7ff';ctx.lineWidth=4;ctx.shadowColor=activeTheme.accent;ctx.shadowBlur=7;ctx.beginPath();ctx.arc(0,7,7,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(0,15);ctx.lineTo(0,32);if(running){ctx.moveTo(0,20);ctx.lineTo(-player.face*5+armSwing,29);ctx.moveTo(0,20);ctx.lineTo(player.face*5-armSwing,29)}else if(!player.ground&&player.vy<0){ctx.moveTo(0,20);ctx.lineTo(-13,10);ctx.moveTo(0,20);ctx.lineTo(13,10)}else{ctx.moveTo(0,20);ctx.lineTo(-10,27);ctx.moveTo(0,20);ctx.lineTo(10,27)}ctx.moveTo(0,32);ctx.lineTo(player.face*7+stride,45);ctx.moveTo(0,32);ctx.lineTo(-player.face*7-stride,45);ctx.stroke();if(running){ctx.shadowBlur=0;ctx.strokeStyle=activeTheme.accent+'88';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-player.face*17,32);ctx.lineTo(-player.face*26,32);ctx.moveTo(-player.face*13,37);ctx.lineTo(-player.face*20,37);ctx.stroke()}ctx.restore()}
function update(dt){const axis=(keys.right?1:0)-(keys.left?1:0);if(axis){const reversing=player.vx*axis<0,acceleration=player.ground?(reversing?.82:.68):(reversing?.52:.4);player.vx+=axis*acceleration*dt;player.face=axis}else{player.vx*=Math.pow(player.ground?.84:.985,dt);if(Math.abs(player.vx)<.035)player.vx=0}player.vx=Math.max(-4.3,Math.min(4.3,player.vx));if(player.ground&&Math.abs(player.vx)>.12)player.animPhase+=Math.abs(player.vx)*.10*dt;const distance=Math.max(Math.abs(player.vx*dt),Math.abs(player.vy*dt+.31*dt*dt)),steps=Math.max(1,Math.ceil(distance/4)),step=dt/steps;if(player.ground){player.coyote=9;player.jumpsLeft=2}else player.coyote=Math.max(0,player.coyote-dt);player.jumpBuffer=Math.max(0,player.jumpBuffer-dt);if(player.jumpBuffer>0&&(player.coyote>0||player.jumpsLeft>0)){player.vy=-10.8;player.ground=false;player.coyote=0;player.jumpsLeft=Math.max(0,player.jumpsLeft-1);player.jumpBuffer=0;beep(470,.06)}player.ground=false;
 for(let n=0;n<steps;n++){player.x+=player.vx*step;if(player.x<0){player.x=0;player.vx=0}const previousBottom=player.y+player.h;player.vy=Math.min(13,player.vy+.62*step);player.y+=player.vy*step;if(player.vy>=0)for(const p of platforms){const radius=p.kind==='ground'?8:6,feetLeft=player.x+4,feetRight=player.x+player.w-4,platformLeft=p.x+radius,platformRight=p.x+p.w-radius,overlaps=feetRight>platformLeft&&feetLeft<platformRight;if(overlaps&&previousBottom<=p.y+1&&player.y+player.h>=p.y){player.y=p.y-player.h;player.vy=0;player.ground=true;player.coyote=9;player.jumpsLeft=2;break}}}
 for(const h of hazards){h.tick+=dt;if(h.kind==='lava'||h.kind==='fire')h.active=Math.sin(h.tick*.027)>-.15;else h.active=true;if(h.kind==='crystal'||h.kind==='fire')h.y=h.baseY+Math.sin(h.tick*.035+h.seed)*18;else if(h.kind==='storm')h.y=h.baseY+Math.sin(h.tick*.05+h.seed)*24;if(h.kind!=='lava'){h.x+=h.s*dt;while(h.x>h.hi||h.x<h.lo){if(h.x>h.hi)h.x=h.hi-(h.x-h.hi);else h.x=h.lo+(h.lo-h.x);h.s*=-1}}if(hazardIsActive(h)&&player.invuln<=0&&circleHitsRect(h.x,h.y,h.r,playerBounds())){hurt();if(state!=='play')return}}
 if(player.y+player.h>groundY+14){hurt();if(state!=='play')return;camera=player.x+player.w/2-480;cameraY=player.y-330;return}if(player.invuln>0)player.invuln-=dt;const bounds=playerBounds();for(const s of stars){const bob=Math.sin(performance.now()*.004+s.x)*4;if(!s.got&&circleHitsRect(s.x,s.y+bob,13,bounds)){s.got=true;levelStars++;score=levelStars;hud();beep(820,.11)}}
 const flagPole={x:goal.x,y:goal.y,w:5,h:100},flagCloth={x:goal.x+5,y:goal.y,w:40,h:40};if(!finishing&&(rectsOverlap(bounds,flagPole)||rectsOverlap(bounds,flagCloth)))finishLevel();camera=player.x+player.w/2-480;cameraY=player.y-330}
function hurt(){lives--;hud();beep(180,.2);if(lives<=0){state='dead';updateTouchControls();clearKeys();show('Versuch fehlgeschlagen','Sammle Sterne, weiche den Hindernissen aus und probiere es noch einmal.','Level neu starten','💫')}else{player.x=75;player.y=groundY-player.h;camera=player.x+player.w/2-480;cameraY=player.y-330;player.vx=player.vy=0;player.ground=false;player.coyote=0;player.jumpBuffer=0;player.jumpsLeft=2;player.invuln=100}}
function loop(t){if(state!=='play')return;const dt=Math.min((t-last)/16.67,2);last=t;update(dt);drawBg();drawWorld();if(state==='play')raf=requestAnimationFrame(loop)}
function renderIdle(){if(state==='play')return;drawBg();drawWorld();raf=requestAnimationFrame(renderIdle)}
makeLevel(0,0);resetRun();renderMenu('home');updateTouchControls();hud();renderIdle();
})();
