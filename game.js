'use strict';
// Simulation state and commands are independent of canvas rendering.
let N=50, SIZE=N*N;const RES=['gold','wood','stone','iron'];
// Difficulty changes only the bot's budget, reaction cadence and strategic commitment.
const DIFFICULTY={Water:{income:1,interval:2.5,batch:3,attack:11,reserve:2,scouts:3},Storm:{income:1,interval:2.5,batch:3,attack:11,reserve:2,scouts:3},Ember:{income:1,interval:2.5,batch:3,attack:11,reserve:2,scouts:3},Frosty:{income:1,interval:2.5,batch:3,attack:11,reserve:2,scouts:3},Easy:{income:.65,interval:5,batch:1,attack:18,reserve:4,scouts:2},Normal:{income:1,interval:3.5,batch:2,attack:14,reserve:3,scouts:3},Hard:{income:1,interval:2.5,batch:3,attack:11,reserve:2,scouts:3},Brutal:{income:1.15,interval:1.8,batch:3,attack:9,reserve:2,scouts:4},Impossible:{income:2,interval:1.1,batch:5,attack:8,reserve:2,scouts:4},Wrath:{income:1,interval:1,batch:0,attack:1,reserve:0,scouts:0},God:{income:1,interval:.25,batch:12,attack:1,reserve:0,scouts:0}};
function botDifficulty(side=1){const difficulty=state.spectator?state.botDifficulties[side]:state.difficulty,cfg=DIFFICULTY[difficulty]||DIFFICULTY.Normal;if(difficulty!=='Brutal'||state.pvp)return cfg;const t=Math.max(0,state.time),opening=Math.min(1,t/90),ramp=Math.min(1,Math.max(0,(t-90)/330));return {...cfg,income:.9+.2*opening+.9*ramp,goldIncome:t<90?.95+.15*opening:1.1+.9*ramp,interval:3.2-.6*opening-1.5*ramp,batch:t<90?2:t<240?3:t<420?4:5,attack:t<90?14:Math.round(12-4*ramp),reserve:2,scouts:4}}

const TYPES={
 rillrunner:{name:'Rillrunner',mark:'R',icon:'◊',water:true,enemyOnly:true,hp:50,dmg:8,attackInterval:.8,speed:4.5,range:1.3,claim:2,cost:[0,0,0,0]},
 undertow:{name:'Undertow Guard',mark:'U',icon:'♜',water:true,enemyOnly:true,hp:200,dmg:14,attackInterval:1.5,speed:2,range:1.4,claim:2,cost:[0,0,0,0]},
 mistcaller:{name:'Mistcaller',mark:'M',icon:'◌',water:true,enemyOnly:true,hp:75,dmg:10,attackInterval:1.6,speed:2.5,range:5,claim:2,cost:[0,0,0,0]},
 tidekeeper:{name:'Tidekeeper',mark:'T',icon:'✧',water:true,enemyOnly:true,hp:100,dmg:0,speed:2.5,range:3,claim:2,cost:[0,0,0,0]},
 breaker:{name:'Breaker',mark:'B',icon:'◉',water:true,enemyOnly:true,hp:280,dmg:36,attackInterval:3,speed:1.6,range:6,claim:2,cost:[0,0,0,0]},
 waterBoss:{name:'Torrent',mark:'T',icon:'◈',water:true,enemyOnly:true,hp:7000,dmg:0,speed:1.3,range:8,vision:12,claim:3,cost:[0,0,0,0]},
 cloudweaver:{name:'Cloudweaver',mark:'H',icon:'✧',storm:true,enemyOnly:true,hp:100,dmg:0,speed:3,range:0,vision:9,claim:2,cost:[0,0,0,0]},
 thunderRam:{name:'Thunder Ram',mark:'R',icon:'ϟ',storm:true,enemyOnly:true,hp:260,dmg:0,speed:2.4,range:7,vision:10,claim:2,cost:[0,0,0,0]},
 tempestVanguard:{name:'Tempest Vanguard',mark:'V',icon:'ϟ',storm:true,enemyOnly:true,hp:180,dmg:0,speed:3.2,range:1.5,vision:9,claim:2,stormContact:12,cost:[0,0,0,0]},
 thunderAcolyte:{name:'Thunder Acolyte',mark:'A',icon:'ϟ',storm:true,enemyOnly:true,hp:75,dmg:0,speed:2.8,range:6,vision:9,claim:2,cost:[0,0,0,0]},
 winterWind:{name:'Winter Wind',mark:'W',icon:'ϟ',storm:true,enemyOnly:true,hp:8000,dmg:0,speed:6,range:8,vision:12,claim:3,cost:[0,0,0,0]},
 stormSpirit:{name:'Storm Spirit',mark:'ϟ',icon:'ϟ',storm:true,enemyOnly:true,hp:60,dmg:0,speed:10,range:1.5,vision:9,claim:2,cost:[0,0,0,0]},
 warden:{name:'Dawnwarden',icon:'✥',mark:'D',wrathOnly:true,role:'Melee divine hunter · divine shots deal 99% max HP',hp:100,dmg:3,speed:2.8,range:1.4,claim:3,cost:[120,40,20,20]},
 lavaLord:{name:'Revolutionary',mark:'R',icon:'♨',enemyOnly:true,lavaImmune:true,hp:6000,dmg:0,damageTaken:.5,speed:.35,range:7,vision:10,claim:4,cost:[0,0,0,0]},emberling:{name:'Emberling',mark:'E',icon:'✹',enemyOnly:true,hp:90,dmg:18,attackInterval:1.1,speed:2.2,range:1.3,claim:3,cost:[0,0,0,0]},ashWarden:{name:'Ash Warden',mark:'A',icon:'♜',enemyOnly:true,hp:300,dmg:32,attackInterval:2,speed:.8,range:1.5,claim:3,cost:[0,0,0,0]},godGuard:{name:'Guard of the God',mark:'G',icon:'♜',divine:true,enemyOnly:true,hp:600,dmg:40,speed:.5,range:1.5,claim:3,cost:[0,0,0,0]},
 godArcher:{name:'Archer of the God',mark:'A',icon:'➹',divine:true,enemyOnly:true,hp:1,dmg:1,instantKill:true,attackInterval:.25,speed:2.3,range:6,claim:3,cost:[0,0,0,0]},
 godCannoneer:{name:'Cannoneer of the God',mark:'C',icon:'◈',divine:true,enemyOnly:true,hp:60,dmg:60,attackInterval:3,splash:2,splashScale:1,speed:1.5,range:7,claim:3,cost:[0,0,0,0]},
 godEmissary:{name:'Emissary of the God',mark:'E',icon:'✶',divine:true,enemyOnly:true,hp:120,dmg:1,contactDps:4,speed:20,range:1.3,claim:6,cost:[0,0,0,0]},
 godKnight:{name:'Knight of the God',mark:'K',icon:'♞',divine:true,enemyOnly:true,hp:600,dmg:1,instantKill:true,damageTaken:.01,speed:1.8,range:1.4,claim:3,cost:[0,0,0,0]},
 godSoldier:{name:'Soldier of the God',mark:'S',icon:'⚔',divine:true,enemyOnly:true,hp:120,dmg:30,attackInterval:.2,speed:3.8,range:1.3,claim:3,cost:[0,0,0,0]},woodcutter:{name:'Woodcutter',icon:'⚒',mark:'W',role:'Forest worker · +0.7 Wood/s',hp:40,dmg:0,speed:2.2,range:0,claim:2,cost:[65,0,0,0]},miner:{name:'Miner',icon:'⛏',mark:'P',role:'Mountain worker · +0.5 Stone / +0.25 Iron/s',hp:45,dmg:0,speed:2,range:0,claim:2,cost:[80,20,0,0]},soldier:{name:'Soldier',icon:'⚔',hp:65,dmg:12,speed:2.4,range:1.3,claim:3,cost:[35,0,0,0]},scout:{name:'Scout',icon:'➶',hp:32,dmg:5,speed:4,range:1.2,claim:3,vision:12,cost:[25,10,0,0]},banner:{name:'Banner',icon:'⚑',hp:70,dmg:0,speed:2,range:0,claim:3.75,cost:[40,15,0,0]},archer:{name:'Archer',icon:'➹',hp:38,dmg:10,speed:2.3,range:5,claim:3,cost:[45,25,0,0]},knight:{name:'Knight',icon:'♞',hp:150,dmg:16,speed:1.8,range:1.4,claim:3,cost:[70,0,0,25]},siege:{name:'Siege',icon:'♜',hp:85,dmg:28,unitDamageScale:.65,speed:1.4,range:5,claim:3,cost:[90,40,0,30]},rider:{name:'Rider',icon:'♘',mark:'R',role:'Fast raider',hp:75,dmg:13,speed:3.8,range:1.3,claim:3,cost:[55,0,0,15]},medic:{name:'Medic',icon:'✚',mark:'+',role:'Heals units · 6 HP/s',hp:45,dmg:0,speed:2.2,range:3,claim:3,cost:[60,20,0,0]},cannoneer:{name:'Cannoneer',icon:'◈',mark:'C',role:'Long-range splash',hp:55,dmg:16,splash:1.5,splashScale:.35,speed:1.5,range:6,claim:3,cost:[95,35,0,30]},thief:{name:'Thief',icon:'◆',mark:'T',role:'Steals 6 Gold/s at castle',hp:32,dmg:0,speed:4.2,range:1.8,claim:2.5,cost:[50,0,0,10]},mage:{name:'Mage',icon:'✦',mark:'M',role:'Short-range splash',hp:45,dmg:14,splash:1.8,splashScale:.7,speed:2.1,range:2.8,claim:3,cost:[70,25,0,20]},spawner:{name:'Brood Carrier',icon:'♧',mark:'B',role:'Brood capacity 2 → 4 → 6; branch at Level 4',hp:220,dmg:0,speed:1.2,range:0,claim:3,cost:[600,160,100,120]},tower:{name:'Tower',icon:'♜',hp:180,dmg:18,speed:0,range:7,claim:4,cost:[65,40,20,0]},wall:{name:'Wall',icon:'▥',hp:350,dmg:0,speed:0,range:0,claim:2,cost:[20,10,40,0]},cannon:{name:'Cannon',icon:'◉',role:'Small blast · 0.75 tile splash',hp:150,dmg:35,splash:.75,splashScale:.35,speed:0,range:7,claim:4,cost:[140,40,30,40]},guard:{name:'Guard Tower',icon:'♖',mark:'G',role:'5× damage to thieves',hp:160,dmg:5,speed:0,range:7,claim:4,cost:[70,35,0,10]},charger:{name:'Charger',icon:'ϟ',mark:'Z',role:'Drains Gold · slows enemies',hp:140,dmg:0,speed:0,range:5,claim:4,cost:[90,30,0,30]},bank:{name:'Bank',icon:'¤',mark:'$',role:'Banks 1–2: 3/s · 3–4: 2/s · 5+: 1/s',hp:100,dmg:0,speed:0,range:0,claim:3,cost:[100,40,20,0]},sniper:{name:'Sniper Tower',icon:'⌖',mark:'S',role:'55 damage · 3.5s reload · weak within 3 tiles',hp:100,dmg:55,attackInterval:3.5,speed:0,range:6,vision:7,claim:4,cost:[70,25,0,20]},beacon:{name:'Repair Beacon',icon:'✧',mark:'+',role:'Repairs structures · 6 HP/s',hp:120,dmg:0,speed:0,range:4,claim:3,cost:[90,20,40,20]},castle:{name:'Castle',icon:'♛',hp:900,dmg:22,speed:0,range:8,claim:9,cost:[0,0,0,0]}};
const $=id=>document.getElementById(id), idx=(x,y)=>Math.floor(y)*N+Math.floor(x), inside=(x,y)=>x>=0&&y>=0&&x<N&&y<N, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let state,selected=new Set(),mode=null,tab='units',paused=true,started=false,cam={x:8,y:8,z:22},keys={},nextId=1,toastUntil=0,lastUI=0,acc=0;
function entitySizeScale(e){return e.type==='tristesse'?(e.coldForm===2?2.5:2):e.type==='waterBoss'?(e.waterForm===2?3:2):e.type==='winterWind'?(e.stormForm===2?3.4:2):['lavaLord','godKnight','godEmissary'].includes(e.type)?2:1}
function entityHitPadding(e){return (entitySizeScale(e)-1)*.4}
function entityPickRadius(e){return Math.max(.8,10/cam.z)*entitySizeScale(e)}
function targetDistance(a,b){return Math.max(0,dist(a,b)-entityHitPadding(b))}
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const MAP_LAYOUTS={balanced:{name:'Balanced frontier',description:'Mixed terrain with a central river.'},plains:{name:'Open plains',description:'Broad routes, scattered hills and small woods.'},highlands:{name:'Mountain passes',description:'Parallel ridges and several defensible gaps.'},woodlands:{name:'Deep woods',description:'Dense forests, hill pockets and winding advances.'},riverlands:{name:'River crossings',description:'Twin rivers and multiple bridge routes.'},basin:{name:'Ring Basin',description:'A sheltered central basin, a mountain rim and multiple gates; fight for the bowl or flank around it.'},canyons:{name:'Canyon Switchbacks',description:'Staggered canyon walls and offset passes create winding advances and defensible bends.'},islands:{name:'Island Bridges',description:'Canals divide the frontier into connected land pockets; bridges provide several routes between them.'},delta:{name:'Marsh Delta',description:'Branching rivers and wooded banks split the battle across several crossings.'},crossroads:{name:'Crossroads',description:'An open central plaza and broad avenues cut through rugged quadrants, leaving room for flanking armies.'},clearings:{name:'Forest Clearings',description:'Large wooded groves surround open clearings; balance travel speed, lumber access and room to build.'}};
function decorateBattlefield(terrain,features,sites,seed,layout){
 const phase=(seed>>>0)%101/17,source=idx(8,8),road=new Uint8Array(SIZE);
 const nearBase=(x,y)=>Math.min(Math.hypot(x-8,y-8),Math.hypot(x-41,y-41))<10;
 const nearSite=(x,y,pad=1.6)=>sites.some(n=>Math.hypot(x+.5-n.x,y+.5-n.y)<pad);
 const paint=(i,kind)=>{const j=SIZE-1-i;features[i]=features[j]=kind};
 const neighbors=i=>{const x=i%N,y=i/N|0;return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>inside(a,b)).map(([a,b])=>idx(a,b))};
 // A shared travel tree follows existing passes and bridges. It never cuts through obstacles.
 const cost=new Float64Array(SIZE).fill(Infinity),parent=new Int32Array(SIZE).fill(-1),done=new Uint8Array(SIZE);cost[source]=0;
 const heap=[[source,0]],less=(a,b)=>a[1]<b[1]||a[1]===b[1]&&a[0]<b[0];
 function push(v){heap.push(v);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(!less(heap[i],heap[p]))break;[heap[i],heap[p]]=[heap[p],heap[i]];i=p}}
 function pop(){const first=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&less(heap[c+1],heap[c]))c++;if(!less(heap[c],heap[i]))break;[heap[i],heap[c]]=[heap[c],heap[i]];i=c}}return first}
 while(heap.length){const [best,value]=pop();if(done[best]||value!==cost[best])continue;done[best]=1;
  for(const j of neighbors(best)){if(terrain[j]||done[j])continue;const x=j%N,y=j/N|0,step=features[j]===1?2.2:features[j]===3?.75:1,noise=((x*17+y*31+(seed>>>0))%13)*.003,next=cost[best]+step+noise;if(next<cost[j]){cost[j]=next;parent[j]=best;push([j,next])}}
 }
 const targets=[idx(41,41)],bridges=new Uint8Array(SIZE);
 for(let i=0;i<SIZE;i++)if(features[i]===3&&!bridges[i]){const group=[i];bridges[i]=1;for(let k=0;k<group.length;k++)for(const j of neighbors(group[k]))if(features[j]===3&&!bridges[j]){bridges[j]=1;group.push(j)}const cx=group.reduce((n,j)=>n+j%N,0)/group.length,cy=group.reduce((n,j)=>n+(j/N|0),0)/group.length;group.sort((a,b)=>Math.hypot(a%N-cx,(a/N|0)-cy)-Math.hypot(b%N-cx,(b/N|0)-cy)||a-b);targets.push(group[0])}
 const strategic=sites.filter(n=>n.owner<0&&n.x+n.y<50).sort((a,b)=>Math.hypot(a.x-25,a.y-25)-Math.hypot(b.x-25,b.y-25)||a.id-b.id).slice(0,4);for(const n of strategic)targets.push(idx(n.x,n.y));
 for(const target of targets){let i=target;for(let k=0;i>=0&&k<SIZE;k++,i=parent[i]){road[i]=road[SIZE-1-i]=1;if(i===source)break}}
 for(let i=0;i<SIZE/2;i++){const x=i%N,y=i/N|0;if(road[i]&&!terrain[i]&&![2,3,4].includes(features[i])&&!nearBase(x,y)&&!nearSite(x,y))paint(i,5)}
 // Distinct wetland pockets, instead of a slow strip along every riverbank.
 const marshCandidates=[];
 for(let y=3;y<25;y+=2)for(let x=3;x<47;x+=2){const i=idx(x,y);if(terrain[i]||features[i]!==0||road[i]||nearBase(x,y)||nearSite(x,y,3))continue;let water=0;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if(inside(x+dx,y+dy)&&features[idx(x+dx,y+dy)]===2)water++;
  if(water>=2||['delta','basin','woodlands','islands'].includes(layout)&&Math.sin(x*.19+phase)+Math.cos(y*.21-phase)>1.3)marshCandidates.push({i,x,y,score:water+Math.sin(x*.31+y*.17+phase)*3})
 }
 marshCandidates.sort((a,b)=>b.score-a.score||a.i-b.i);const wetlands=[];const wetLimit=['delta','islands'].includes(layout)?4:layout==='plains'||layout==='highlands'?1:2;
 for(const c of marshCandidates){if(wetlands.length>=wetLimit)break;if(wetlands.some(p=>Math.hypot(c.x-p.x,c.y-p.y)<7))continue;let count=0;for(let dy=-2;dy<=2;dy++)for(let dx=-3;dx<=3;dx++){const x=c.x+dx,y=c.y+dy;if(!inside(x,y)||dx*dx/7+dy*dy/4>1)continue;const i=idx(x,y);if(!terrain[i]&&features[i]===0&&!road[i]&&!nearBase(x,y)&&!nearSite(x,y,2.4)){paint(i,6);count++}}if(count>=4)wetlands.push(c)
 }
 // Compact, buildable 2×2 terraces. They overlook passes rather than tracing every rock edge.
 const terraces=[];for(let y=3;y<24;y++)for(let x=3;x<46;x++){const cells=[idx(x,y),idx(x+1,y),idx(x,y+1),idx(x+1,y+1)];if(cells.some(i=>terrain[i]||features[i]!==0||road[i]||nearBase(i%N,i/N|0)||nearSite(i%N,i/N|0,2.5)))continue;let rocks=0;for(let dy=-2;dy<=3;dy++)for(let dx=-2;dx<=3;dx++)if(inside(x+dx,y+dy)&&terrain[idx(x+dx,y+dy)]&&features[idx(x+dx,y+dy)]!==2)rocks++;terraces.push({x,y,cells,score:rocks*2+Math.sin(x*.23+phase)+Math.cos(y*.29-phase)})}
 terraces.sort((a,b)=>b.score-a.score||a.y-b.y||a.x-b.x);const chosen=[];for(const t of terraces){if(chosen.length>=4)break;if(chosen.some(p=>Math.hypot(t.x-p.x,t.y-p.y)<8)||t.cells.some(i=>features[i]!==0))continue;t.cells.forEach(i=>paint(i,7));chosen.push(t)}
 // Remove tiny wetland fragments left by resource clearances or uneven banks.
 const visited=new Uint8Array(SIZE);for(let i=0;i<SIZE;i++)if(features[i]===6&&!visited[i]){const q=[i];visited[i]=1;for(let k=0;k<q.length;k++)for(const j of neighbors(q[k]))if(features[j]===6&&!visited[j]){visited[j]=1;q.push(j)}if(q.length<4)q.forEach(j=>features[j]=0)}
}

function terrainMoveFactor(e,i=idx(e.x,e.y)){if(frostyActive()&&e.side===challengeEnemy())return 1;const kind=state.features?.[i];return kind===5?1.25:kind===6?.3:kind===1&&!upgradeStats(e).forestImmune?.85:1}
function terrainLabel(e){return ({5:'Road · movement +25%',6:'Marsh · movement −70%; no structures',7:'High ground · vision +2; structures cost +50%, range +1'})[state.features?.[idx(e.x,e.y)]]||''}
function resolveMapLayout(value,seed){if(value==='random'){const layouts=Object.keys(MAP_LAYOUTS);return layouts[(((seed>>>0)^((seed>>>16)&65535))>>>0)%layouts.length]}return Object.hasOwn(MAP_LAYOUTS,value)?value:'balanced'}
function varyMapTerrain(terrain,features,seed,layout){
 if(layout==='balanced')return;
 const phase=(seed>>>0)%101/17,nearStart=(x,y)=>Math.min(Math.max(Math.abs(x-8),Math.abs(y-8)),Math.max(Math.abs(x-(N-9)),Math.abs(y-(N-9))))<=10;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=idx(x,y),safe=nearStart(x,y),h=Math.sin(x*.43+phase)+Math.cos(y*.39-phase),woods=Math.sin(x*.61+phase*.7)+Math.cos(y*.53-phase);
  terrain[i]=0;features[i]=0;
  if(layout==='plains'){if(!safe&&h>1.58)terrain[i]=1;else if(woods>1.1)features[i]=1}
  if(layout==='woodlands'){if(!safe&&h>1.45)terrain[i]=1;else if(woods>-.35)features[i]=1}
  if(layout==='highlands'){const ridge=Math.abs(x-(19+2*Math.sin(y*.17+phase)))<1.7||Math.abs(x-(30-2*Math.sin(y*.17+phase)))<1.7,gap=[12,24.5,37].some(g=>Math.abs(y-g)<2);if(!safe&&ridge){terrain[i]=gap?0:1;if(gap)features[i]=4}else if(woods>1.3)features[i]=1}
  if(layout==='riverlands'){const river=Math.abs(x-(20+1.6*Math.sin(y*.16+phase)))<1.2||Math.abs(x-(29-1.6*Math.sin(y*.16+phase)))<1.2,cross=[12,24.5,37].some(g=>Math.abs(y-g)<1.6);if(!safe&&river){terrain[i]=cross?0:1;features[i]=cross?3:2}else if(!safe&&h>1.68)terrain[i]=1;else if(woods>.95)features[i]=1}
  if(layout==='basin'){const dx=x-24.5,dy=y-24.5,r=Math.hypot(dx,dy),rim=Math.abs(r-12)<1.8,gate=Math.abs(dx)<2||Math.abs(dy)<2;if(!safe&&rim){terrain[i]=gate?0:1;features[i]=gate?4:0}else if((r>14&&woods>.45)||(r<9&&woods>1.5))features[i]=1}
  if(layout==='canyons'){const wall=Math.abs(y-(20+.8*Math.sin(x*.12+phase)))<1.5,pass=Math.abs(x-(36+1.5*Math.sin(phase)))<2.5;if(!safe&&wall){terrain[i]=pass?0:1;features[i]=pass?4:0}else if(woods>1.25)features[i]=1}
  if(layout==='islands'){const bands=[17,25,33],vertical=bands.some(g=>Math.abs(x-g)<1.1),horizontal=bands.some(g=>Math.abs(y-g)<1.1),bridge=vertical&&[12,25,37].some(g=>Math.abs(y-g)<1.6)||horizontal&&[12,25,37].some(g=>Math.abs(x-g)<1.6);if(!safe&&(vertical||horizontal)){terrain[i]=bridge?0:1;features[i]=bridge?3:2}else if(woods>.85)features[i]=1}
  if(layout==='delta'){const main=Math.abs(x+y-49)<1.6,branch=Math.abs(x-y-12-1.5*Math.sin((x+y)*.13+phase))<1.25||Math.abs(x-y+12+1.5*Math.sin((x+y)*.13+phase))<1.25;if(!safe&&(main||branch)){terrain[i]=1;features[i]=2}else if(woods>.15)features[i]=1;else if(!safe&&h>1.8)terrain[i]=1}
  if(layout==='crossroads'){const dx=x-24.5,dy=y-24.5,avenue=Math.abs(dx)<3||Math.abs(dy)<3||Math.hypot(dx,dy)<7;if(!safe&&!avenue&&h>.65)terrain[i]=1;else if(!avenue&&woods>-.05)features[i]=1}
  if(layout==='clearings'){const grove=Math.sin(x*.24+phase)+Math.cos(y*.22-phase),clearing=[[24.5,24.5,6],[12,25,4],[25,12,4],[37,25,4],[25,37,4]].some(([cx,cy,r])=>Math.hypot(x-cx,y-cy)<r);if(!safe&&!clearing&&h>1.55)terrain[i]=1;else if(!clearing&&grove>-.45)features[i]=1}
  if(Math.hypot(x-8,y-8)<5||Math.hypot(x-(N-9),y-(N-9))<5)terrain[i]=features[i]=0;
 }
 // Every feature and obstacle has an exact counterpart for the other starting seat.
 for(let i=0;i<SIZE/2;i++){terrain[SIZE-1-i]=terrain[i];features[SIZE-1-i]=features[i]}
 function open(x,y){if(!inside(x,y))return;const i=idx(x,y),j=SIZE-1-i;const kind=features[i]===2?3:terrain[i]?4:features[i];terrain[i]=terrain[j]=0;features[i]=features[j]=kind}
 // Canyon gates already connect the regions; retain their switchback instead of cutting a diagonal shortcut.
 for(let t=0;t<N;t++)for(let d=-1;d<=1;d++){if(layout!=='canyons')open(t,t+d);open(t,12+d);open(t,37+d)}
 function floodMap(){const seen=new Uint8Array(SIZE),queue=[idx(8,8)];seen[queue[0]]=1;for(let k=0;k<queue.length;k++){const i=queue[k],x=i%N,y=i/N|0;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,j=idx(a,b);if(inside(a,b)&&!terrain[j]&&!seen[j]){seen[j]=1;queue.push(j)}}}return seen}
 let access=floodMap();for(let i=0;i<SIZE;i++)if(features[i]===3&&!access[i]){const x=i%N,y=i/N|0;for(let a=Math.min(x,y);a<=Math.max(x,y);a++)open(a,y);access=floodMap()}
 access=floodMap();for(let i=0;i<SIZE;i++)if(!terrain[i]&&!access[i]){terrain[i]=1;features[i]=0}
}
function makeGame(seed=Date.now()>>>0,gameMode=$('gameMode')?.value,difficulty=$('difficulty').value,mapLayout=$('mapLayout')?.value){N=50;SIZE=N*N;drawMini.tmp=null;const r=rng(seed),terrain=new Uint8Array(SIZE);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=Math.sin(x*.16+Math.sin(y*.09)*2)+Math.cos(y*.18+Math.sin(x*.08)*2);if(v>1.25&&r()>.12)terrain[idx(x,y)]=1;}
 const rough=terrain.slice();
 // A guaranteed winding route connects the two corners; all sites lie on connected ground.
 for(let t=0;t<N;t++)for(let d=-4;d<=4;d++)for(let e=-2;e<=2;e++){let x=t+d,y=t+Math.round(Math.sin(t*.09)*9)+e;if(inside(x,y))terrain[idx(x,y)]=0;}
 for(const c of [{x:8,y:8},{x:N-9,y:N-9}])for(let y=c.y-11;y<=c.y+11;y++)for(let x=c.x-11;x<=c.x+11;x++)if(inside(x,y))terrain[idx(x,y)]=0;
 // Rotational symmetry gives both corners identical terrain and access.
 for(let i=0;i<SIZE/2;i++){const j=SIZE-1-i;terrain[i]=terrain[j]=Math.min(terrain[i],terrain[j])}
 const features=new Uint8Array(SIZE); // 0 plain, 1 forest, 2 river, 3 bridge, 4 mountain pass
 for(let i=0;i<SIZE/2;i++){const j=SIZE-1-i,x=i%N,y=i/N|0,mx=N-1-x,my=N-1-y;
  const safe=Math.min(Math.hypot(x-8,y-8),Math.hypot(x-(N-9),y-(N-9)))<11;
  if(!terrain[i]&&!safe){if((rough[i]||rough[j])&&Math.abs(x-y)<9)features[i]=features[j]=4;
   else if(Math.sin(x*.57+seed%7)+Math.cos(y*.43)>1.1)features[i]=features[j]=1}
 }
 // Mountain ridges have deliberate gates rather than enclosing either starting corner.
 for(let i=0;i<SIZE/2;i++){const x=i%N,y=i/N|0,j=SIZE-1-i,safe=Math.min(Math.hypot(x-8,y-8),Math.hypot(x-(N-9),y-(N-9)))<11;
  const ridge=Math.abs(x-(N*.5+7*Math.sin(y*.17+seed%5)))<2;
  if(ridge&&!safe){const pass=Math.abs(y-12)<1.5||Math.abs(y-24.5)<1.5||Math.abs(y-37)<1.5||Math.abs(x-y)<4;terrain[i]=terrain[j]=pass?0:1;features[i]=features[j]=pass?4:0}
 }
 // A diagonal river has three broad crossings; accessible banks connect the crossings.
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=idx(x,y),d=Math.abs(x+y-(N-1));
  if(d<=1){terrain[i]=1;features[i]=2;const crossing=Math.abs(x-(N-1)*.25)<2.5||Math.abs(x-(N-1)*.5)<2.5||Math.abs(x-(N-1)*.75)<2.5;if(crossing){terrain[i]=0;features[i]=3}}
  else if(d<=3){if(terrain[i])features[i]=4;terrain[i]=0}
 }
 // Reapply rotation to overlays and banks as well as the original mountain field.
 for(let i=0;i<SIZE/2;i++){const j=SIZE-1-i;terrain[j]=terrain[i];features[j]=features[i]}
 const chosenLayout=resolveMapLayout(mapLayout,seed);varyMapTerrain(terrain,features,seed,chosenLayout);
 const reachable=new Uint8Array(SIZE),q=[idx(8,8)];reachable[q[0]]=1;for(let k=0;k<q.length;k++){const i=q[k],x=i%N,y=i/N|0;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){let xx=x+dx,yy=y+dy,j=idx(xx,yy);if(inside(xx,yy)&&!terrain[j]&&!reachable[j]){reachable[j]=1;q.push(j)}}}
 let sites=[];function site(x,y,type,owner=-1){terrain[idx(x,y)]=0;features[idx(x,y)]=0;sites.push({id:nextId++,x:x+.5,y:y+.5,type,owner,capture:0,by:-1})}
 for(let s=0;s<2;s++){let b=s?N-9:8,sg=s?-1:1;for(let k=0;k<4;k++)site(b+sg*(k%2*6+3),b+sg*(Math.floor(k/2)*6+3),k,s)}
 for(let k=0;k<80;k++){let x=4+Math.floor(r()*(N-8)),y=4+Math.floor(r()*(N-8)),mx=N-1-x,my=N-1-y;
  if(features[idx(x,y)]!==3&&features[idx(mx,my)]!==3&&reachable[idx(x,y)]&&reachable[idx(mx,my)]&&Math.hypot(x-mx,y-my)>6&&sites.every(n=>Math.min(Math.hypot(n.x-(x+.5),n.y-(y+.5)),Math.hypot(n.x-(mx+.5),n.y-(my+.5)))>6)){site(x,y,k%4);site(mx,my,k%4)}}
 decorateBattlefield(terrain,features,sites,seed,chosenLayout);
 state={version:1,mapSize:N,gameMode:gameMode==='war'?'war':'classic',mapLayout:chosenLayout,seed,time:0,terrain:Array.from(terrain),features:Array.from(features),sites,entities:[],money:[[260,150,100,75],[260,150,100,75]],owner:Array(SIZE).fill(-1),supply:[[],[]],visible:[[],[]],explored:[Array(SIZE).fill(0),Array(SIZE).fill(0)],memory:[{},{}],difficulty,frostUpgradesUnlocked:!!window.FrontierAvailability?.frostyEnabled,research:[{},{}],botClock:0,worldClock:0,saveClock:0,ended:false,events:[]};
 state.botPersonalities=[null,chooseBotPersonality($('botPersonality')?.value,seed,1)];frostyMap();emberMap();stormMap();spawn(0,'castle',8.5,8.5);spawn(1,'castle',N-8.5,N-8.5);for(let s=0;s<2;s++)for(let k=0;k<3;k++)spawn(s,k===2?'scout':'soldier',s?N-12.5-k:12.5+k,s?N-10.5:10.5);if(wrathActive()){state.money[0].fill(1e9);wrathTick()}stormSetup();waterSetup();melancholySetup();revolutionSetup();recalculate();return state;
}

// Exclusive: The Endless Torrent. All beats, warnings and currents use simulation time.
const WATERFALL_BEAT=60/176,TORRENT_BEAT=60/178;
function waterActive(){return !state.pvp&&(state.difficulty==='Water'||state.spectator&&state.spectatorStage==='Water')}
function waterMap(){if(waterActive()&&!state.water)state.water={wave:0,nextWave:30,nextFlood:25,bossAt:210,bossSpawned:false,bossDefeated:false,floods:[],mists:[],warnings:[],projectiles:[],effects:[],sources:[{x:3.5,y:N/2+.5,dx:1,dy:0},{x:N-3.5,y:N/2-.5,dx:-1,dy:0}]}}
function waterSpawn(type,count=1,sentry=false){const side=challengeEnemy(),castle=state.entities.find(e=>e.side===side&&e.type==='castle')||{x:side?N-8.5:8.5,y:side?N-8.5:8.5};let first=null;for(let i=0;i<count&&state.entities.length<500;i++){const a=state.water.wave*1.7+(state.water.spawnSerial=(state.water.spawnSerial||0)+1)*2.4;let x=Math.max(.5,Math.min(N-.5,castle.x+Math.cos(a)*3)),y=Math.max(.5,Math.min(N-.5,castle.y+Math.sin(a)*3));if(!walk(x,y)){let cell=null;for(let r=1;r<=6&&!cell;r++)for(let k=0;k<16&&!cell;k++){const xx=castle.x+Math.cos(k*Math.PI/8)*r,yy=castle.y+Math.sin(k*Math.PI/8)*r;if(walk(xx,yy))cell={x:xx,y:yy}}if(!cell)continue;x=cell.x;y=cell.y}const e=spawn(side,type,x,y);e.auto=false;e.waterForm=1;e.waterHome=sentry?{x,y}:null;e.waterBeatOrigin=state.time;e.waterProcessedBeat=-1;first||=e}return first}
function waterSetup(){if(!waterActive())return;waterMap();const s=state.water;if(s.armyVersion)return;s.armyVersion=1;state.entities=state.entities.filter(e=>e.side!==challengeEnemy()||e.type==='castle'||TYPES[e.type].water);waterSpawn('undertow',2,true);waterSpawn('mistcaller',1,true);event('The Endless Torrent: a water army guards the opposing crown.')}
function waterSoak(e,duration=4){e.soakedUntil=Math.max(e.soakedUntil||0,state.time+duration)}
function waterDisplace(e,dx,dy,amount){if(!TYPES[e.type].speed)return;const d=Math.hypot(dx,dy);if(!d)return;const n=Math.max(1,Math.ceil(amount/.15));for(let i=0;i<n;i++){const x=e.x+dx/d*amount/n,y=e.y+dy/d*amount/n;if(!walk(x,y))break;e.x=x;e.y=y}}
function waterFloodAt(x,y){return waterActive()&&(state.water?.floods||[]).find(f=>state.time>=f.at&&state.time<f.until&&(f.disk?Math.hypot(x-f.x,y-f.y)<=f.radius:(x-f.x)*f.dx+(y-f.y)*f.dy>=0&&(x-f.x)*f.dx+(y-f.y)*f.dy<=f.length&&Math.abs((x-f.x)*f.dy-(y-f.y)*f.dx)<=f.width/2))}
function waterSight(e,range){return waterActive()&&e.side===challengeSide()&&(state.water?.mists||[]).some(m=>state.time>=m.at&&state.time<m.until&&dist(e,m)<=m.radius)?Math.min(range,3):range}
function waterDamageThreshold(e){if(!waterActive()||e.type!=='waterBoss'||e.hp>0||e.waterForm===2)return;e.hp=TYPES.waterBoss.hp;e.waterForm=2;e.waterReformStart=state.time;e.waterReformUntil=state.time+3;e.phaseUntil=e.waterReformUntil;e.waterBeatOrigin=e.waterReformUntil;e.waterProcessedBeat=-1;delete e.waterProcessedHalfBeat;delete e.waterHalfOrigin;delete e.waterGoal;e.path=[];event('WATERFALL unravels. The water gathers into TORRENT.');toast('Torrent is reforming!')}
function waterBossSpawn(){const s=state.water;if(s.bossSpawned)return;const e=waterSpawn('waterBoss');if(e){s.bossSpawned=true;event('TORRENT arrives · Phase I: Waterfall · four-measure arpeggio buildup.');toast('Waterfall has arrived!')}}
function waterProjectile(e,target,damage,kind='drop',range=8,push=0){const d=dist(e,target)||1;state.water.projectiles.push({x:e.x,y:e.y,from:{x:e.x,y:e.y},dx:(target.x-e.x)/d,dy:(target.y-e.y)/d,side:e.side,target:target.id,retarget:e.type==='waterBoss'&&e.waterForm===2,damage,kind,range,speed:kind==='line'?10:24,travel:0,width:kind==='line'?.8:.4,push,hit:[],until:state.time+2})}
function waterSweep(e,damage,radius,kind='sweep'){const w=state.water;if(kind==='blast'){w.projectiles.push({x:e.x,y:e.y,side:e.side,kind:'blast',damage,radius,speed:20,travel:0,hit:[],until:state.time+radius/20+.1});return}for(const target of state.entities)if(target.hp>0&&target.side!==e.side&&dist(e,target)<=radius){applyUpgradeDamage(target,damage);waterSoak(target)}w.effects.push({kind,x:e.x,y:e.y,radius,at:state.time,until:state.time+.55})}
function waterShootTick(dt){const w=state.water;for(const p of w.projectiles){if(p.kind==='drop'&&p.retarget&&!state.entities.some(e=>e.id===p.target&&e.hp>0&&!phased(e))){const remaining=p.range-p.travel,target=state.entities.filter(e=>e.hp>0&&e.side!==p.side&&!phased(e)&&state.visible[p.side][idx(e.x,e.y)]&&dist(p,e)<=remaining).sort((a,b)=>dist(p,a)-dist(p,b)||a.id-b.id)[0];if(!target){p.until=0;continue}p.target=target.id;const d=dist(p,target)||1;p.dx=(target.x-p.x)/d;p.dy=(target.y-p.y)/d}const before=p.travel;p.travel+=p.speed*dt;if(p.kind!=='blast'){p.x+=p.dx*p.speed*dt;p.y+=p.dy*p.speed*dt}for(const e of state.entities){if(e.hp<=0||e.side===p.side||p.hit.includes(e.id)||phased(e))continue;let hit=false;if(p.kind==='blast'){const d=dist(e,p),pad=entityHitPadding(e)+.35;hit=d<=Math.min(p.radius,p.travel)+pad&&d+pad>=before&&d-pad<=p.radius}else{const ax=p.x-p.dx*p.speed*dt,ay=p.y-p.dy*p.speed*dt,vx=p.x-ax,vy=p.y-ay,t=Math.max(0,Math.min(1,((e.x-ax)*vx+(e.y-ay)*vy)/(vx*vx+vy*vy||1)));hit=Math.hypot(e.x-(ax+vx*t),e.y-(ay+vy*t))<=p.width+entityHitPadding(e)}if(!hit)continue;const damage=p.kind==='line'&&p.hit.length?p.damage*.5:p.damage;p.hit.push(e.id);applyUpgradeDamage(e,damage*(p.kind==='blast'?1:tristesseRangedArmor(e)));waterSoak(e);if(p.push)waterDisplace(e,p.dx,p.dy,p.push);if(p.kind==='drop'){p.until=state.time;break}}}w.projectiles=w.projectiles.filter(p=>state.time<p.until&&(p.kind==='blast'?p.travel<=p.radius+.5:p.travel<=p.range))}
function waterMove(e,goal,stop,dt){if(!goal)return;let d=dist(e,goal);if(d<=stop)return;let speed=TYPES[e.type].speed;if(e.type==='waterBoss')speed=e.waterForm===2?3.4:1.3;if(e.type==='rillrunner'&&waterFloodAt(e.x,e.y))speed*=1.25;let next=goal,step=Math.min(speed*dt,d-stop);const xx=e.x+(goal.x-e.x)/d*Math.min(step,.5),yy=e.y+(goal.y-e.y)/d*Math.min(step,.5);if(!walk(xx,yy)||!walk((e.x+goal.x)/2,(e.y+goal.y)/2)){if(state.time>=(e.waterRepathAt||0)||!e.path?.length){e.waterRepathAt=state.time+1;e.path=pathfind(e,goal)}next=e.path?.[0];if(!next)return;d=dist(e,next);step=Math.min(step,d)}if(d){const x=e.x+(next.x-e.x)/d*step,y=e.y+(next.y-e.y)/d*step;if(walk(x,y)){e.x=x;e.y=y;if(next!==goal&&dist(e,next)<.05)e.path.shift()}}}
function torrentCharging(e){if(e.type!=='waterBoss'||e.waterForm!==2||e.waterReformUntil>state.time)return false;const step=((state.time-(e.waterBeatOrigin??state.time))/TORRENT_BEAT%16+16)%16;return step>=12&&step<15}
function waterBossAttack(e,target,dt){const w=state.water,now=state.time,second=e.waterForm===2,beat=second?TORRENT_BEAT:WATERFALL_BEAT,origin=(e.waterBeatOrigin??=now),quantum=second?beat/2:beat,current=Math.floor((now-origin+1e-8)/quantum);let processed=second?(e.waterProcessedBeat<0||e.waterHalfOrigin!==origin?(e.waterProcessedBeat>=0?e.waterProcessedBeat*2+1:-1):(e.waterProcessedHalfBeat??-1)):(e.waterProcessedBeat??-1);for(let k=processed+1;k<=current;k++){const half=k%(second?32:20),step=second?Math.floor(half/2):half,at=origin+k*quantum;e.waterBeatStep=step;e.waterBeatAt=origin+Math.floor((at-origin)/beat+1e-8)*beat;
 if(!second){if(step===12&&target){const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy)||1;for(let n=0;n<3;n++){const x=Math.max(.5,Math.min(N-.5,target.x-dy/d*(n-1)*2)),y=Math.max(.5,Math.min(N-.5,target.y+dx/d*(n-1)*2));w.warnings.push({kind:'cascade',x,y,radius:2.5,side:e.side,damage:300,at:at+(4+n)*beat,until:at+(4+n)*beat+.5})}}}
 else if(half>=24&&half<30){if(target&&target.hp>0&&dist(e,target)<=8)waterProjectile(e,target,80,'drop',8)}else if(half%2===0){if(step<8){if(target&&target.hp>0&&dist(e,target)<=8)waterProjectile(e,target,30,'drop',8)}else if(step<12){waterSweep(e,30,3);if(step===8)e.waterBlastAt=at+7*beat}else if(step===15){waterSweep(e,120,10,'blast');e.waterBlastAt=0}}
 }if(second){e.waterProcessedHalfBeat=current;e.waterHalfOrigin=origin;e.waterProcessedBeat=Math.floor(current/2)}else e.waterProcessedBeat=current;
 if(!second&&target&&now>=(e.waterPullAt||8)){e.waterPullAt=now+12;w.warnings.push({kind:'pull',x:target.x,y:target.y,radius:3,side:e.side,at:now+1.2,until:now+1.7})}
 if(second){e.hp=Math.min(upgradeStats(e).hp,e.hp+35*dt);for(const other of state.entities)if(other.hp>0&&other.side!==e.side&&TYPES[other.type].speed&&dist(e,other)<5)waterDisplace(other,other.x-e.x,other.y-e.y,.8*dt);if(now>=(e.waterSummonAt||0)){e.waterSummonAt=now+20;waterSpawn('rillrunner',2);waterSpawn('mistcaller')}}
}
function waterTick(dt){if(!waterActive())return;waterSetup();const w=state.water,now=state.time;w.floods=w.floods.filter(f=>now<f.until);w.mists=w.mists.filter(m=>now<m.until);w.effects=w.effects.filter(f=>now<f.until);
 if(!w.bossDefeated&&now>=w.nextWave){w.wave++;w.nextWave=now+25;waterSpawn('rillrunner',Math.min(6,2+Math.floor(w.wave/2)));waterSpawn('undertow',w.wave>=5?2:1);if(w.wave>=2)waterSpawn('mistcaller');if(w.wave>=3&&w.wave%2)waterSpawn('tidekeeper');if(w.wave>=4&&w.wave%2===0)waterSpawn('breaker');event('Water army · wave '+w.wave)}
 if(!w.bossSpawned&&now>=w.bossAt)waterBossSpawn();
 if(now>=w.nextFlood){w.nextFlood=now+24;const r=rng((state.seed^Math.imul((w.floodSerial=(w.floodSerial||0)+1),1769))>>>0),source=w.sources[w.floodSerial%2],f={x:source.dx>0?11:27,y:16+r()*18,dx:source.dx,dy:0,length:12,width:2,at:now+3,until:now+15};const safe=state.entities.filter(e=>e.type==='castle'&&e.hp>0).every(c=>{const t=Math.max(0,Math.min(f.length,(c.x-f.x)*f.dx+(c.y-f.y)*f.dy));return Math.hypot(c.x-f.x-f.dx*t,c.y-f.y-f.dy*t)>upgradeStats(c).claim+2});if(safe)w.floods.push(f)}
 for(const e of state.entities){if(e.hp<=0||TYPES[e.type].water||!TYPES[e.type].speed)continue;const flood=waterFloodAt(e.x,e.y);if(flood){waterSoak(e,1);waterDisplace(e,flood.dx,flood.dy,.45*dt)}}
 waterShootTick(dt);
 for(const warn of w.warnings){if(warn.done||now<warn.at)continue;warn.done=true;for(const e of state.entities)if(e.hp>0&&e.side!==warn.side&&!phased(e)&&dist(e,warn)<=warn.radius){if(warn.kind==='pull'){if((e.waterPullReady||0)<=now){waterDisplace(e,warn.x-e.x,warn.y-e.y,2);e.waterPullReady=now+2}}else{applyUpgradeDamage(e,warn.damage);waterSoak(e)}}if(warn.kind==='cascade'){w.effects.push({kind:'impact',x:warn.x,y:warn.y,radius:warn.radius,at:now,until:now+.6});w.floods.push({disk:true,x:warn.x,y:warn.y,radius:1.25,dx:0,dy:1,at:now,until:now+6})}}w.warnings=w.warnings.filter(h=>now<h.until);
 const mobs=state.entities.filter(e=>TYPES[e.type].water&&e.hp>0),healing=new Map();for(const e of mobs){if(e.waterReformUntil>now)continue;const t=TYPES[e.type],boss=e.type==='waterBoss',visible=state.visible[e.side],enemies=state.entities.filter(o=>o.hp>0&&o.side!==e.side&&!phased(o)&&visible[idx(o.x,o.y)]&&dist(e,o)<=(boss?12:9)&&(!e.waterHome||dist(o,e.waterHome)<=10));enemies.sort((a,b)=>((e.type==='breaker'&&!TYPES[a.type].speed?-2:0)+dist(a,e))-((e.type==='breaker'&&!TYPES[b.type].speed?-2:0)+dist(b,e))||a.id-b.id);const target=enemies[0];
 if(e.type==='tidekeeper'){const wounded=mobs.filter(o=>o.side===e.side&&o.id!==e.id&&o.type!=='waterBoss'&&o.hp<upgradeStats(o).hp&&!phased(o)&&dist(e,o)<=3).sort((a,b)=>a.hp/upgradeStats(a).hp-b.hp/upgradeStats(b).hp||a.id-b.id).slice(0,3);e.waterHealTargets=wounded.map(a=>a.id);for(const a of wounded)healing.set(a.id,5*dt)}
 const escort=e.type==='tidekeeper'?mobs.filter(o=>o.side===e.side&&o.id!==e.id&&o.type!=='tidekeeper'&&o.type!=='waterBoss'&&!o.waterHome&&dist(e,o)<12).sort((a,b)=>dist(e,a)-dist(e,b))[0]:null;
 if(!target&&(!e.waterGoal||dist(e,e.waterGoal)<1)){const r=rng(state.seed^Math.imul(e.id,719)^Math.floor(now/5));e.waterGoal=boss?{x:5+r()*(N-10),y:5+r()*(N-10)}:{x:(e.side?8.5:N-8.5)+(r()-.5)*5,y:(e.side?8.5:N-8.5)+(r()-.5)*5}}
 const goal=e.waterHome&&!target?e.waterHome:escort||target||e.waterGoal,stop=escort?2:target?(boss?4:e.type==='mistcaller'?4.4:e.type==='breaker'?5.5:1.1):.1;if(!torrentCharging(e))waterMove(e,goal,stop,dt);
 if(boss){if(e.waterForm!==2)for(const other of state.entities)if(other.hp>0&&other.side!==e.side&&!phased(other)&&dist(e,other)<=2)applyUpgradeDamage(other,20*dt);waterBossAttack(e,target,dt);continue}if(!target||dist(e,target)>t.range||now<(e.waterAttackAt||0))continue;e.waterAttackAt=now+(t.attackInterval||1);
 if(e.type==='mistcaller'){waterProjectile(e,target,10,'drop',5);if(now>=(e.waterMistAt||0)){e.waterMistAt=now+10;w.mists.push({x:target.x,y:target.y,radius:1.7,side:e.side,at:now+.6,until:now+6.6})}}
 else if(e.type==='breaker')waterProjectile(e,target,36,'line',7,.6);
 else if(t.dmg){applyUpgradeDamage(target,t.dmg);waterSoak(target);w.effects.push({kind:'slash',x:target.x,y:target.y,radius:.5,at:now,until:now+.25});if(e.type==='undertow'){e.waterHitCount=(e.waterHitCount||0)+1;if(e.waterHitCount%3===0&&(target.waterPullReady||0)<=now){waterDisplace(target,e.x-target.x,e.y-target.y,1);target.waterPullReady=now+2;w.effects.push({kind:'tether',x:e.x,y:e.y,to:{x:target.x,y:target.y},at:now,until:now+.3})}}}
 }for(const [id,amount]of healing){const e=mobs.find(a=>a.id===id);if(e?.hp>0&&!phased(e))e.hp=Math.min(upgradeStats(e).hp,e.hp+amount)}
}
function waterCastleDeaths(all){if(!waterActive())return false;waterMap();const w=state.water,side=challengeSide(),castle=all.find(e=>e.side===side&&e.type==='castle'&&e.hp>0),enemy=all.find(e=>e.side!==side&&e.type==='castle'&&e.hp>0);if(all.some(e=>e.type==='waterBoss'&&e.hp<=0&&e.waterForm===2))w.bossDefeated=true;if(!enemy&&!w.bossSpawned)w.bossAt=Math.min(w.bossAt,state.time+10);if(!castle||!enemy&&w.bossDefeated){state.ended=true;w.completed=!!castle;$('result').textContent=state.spectator?((castle?side:1-side)===0?'Blue':'Red')+' bot wins.':castle?'Victory. The Torrent is still.':'Your crown has fallen.';$('resultText').textContent='Campaign time '+formatTime(state.time)+'. '+(castle?'Both water forms and the enemy castle were defeated.':'The Torrent overwhelmed your defenses.');$('ending').showModal();if(!state.spectator)try{localStorage.removeItem('frontier-v6')}catch{}}return true}

function drawWaterEntity(e,p,z){
 const boss=e.type==='waterBoss',reform=Math.max(0,(e.waterReformUntil||0)-state.time),phase=boss?(e.waterForm===2?'torrent':'waterfall'):e.type,scale=boss?1.6:1;ctx.save();
 if(reform){const progress=1-reform/3;for(let i=0;i<12;i++){const a=i*Math.PI/6+progress*5,r=z*(1.8*Math.sin(progress*Math.PI)+.25),x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;ctx.strokeStyle='#a0e5eeaa';ctx.lineWidth=Math.max(1,z*.045);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(p.x+Math.cos(a+1)*r*.6,p.y+Math.sin(a+1)*r*.6,p.x,p.y);ctx.stroke()}ctx.globalAlpha*=.25+Math.abs(progress-.5);drawWaterMob(ctx,progress<.5?'waterfall':'torrent',p.x,p.y,z*scale*(.2+Math.abs(progress-.5)*1.6),state.time);ctx.globalAlpha=1;
 }else drawWaterMob(ctx,phase,p.x,p.y,z*scale,state.time);
 if(boss&&e.waterForm!==2&&!reform){ctx.strokeStyle='#8ee6f088';ctx.fillStyle='#68d8e910';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,p.y,z*2,0,Math.PI*2);ctx.fill();ctx.stroke();const phrase=Math.max(0,(state.time-(e.waterBeatOrigin||0))/WATERFALL_BEAT)%20;if(phrase<16){const sweep=(phrase%8)/8,a=sweep*Math.PI;ctx.strokeStyle='#a5e7ef66';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(p.x-z*.7,p.y+z*.5);ctx.quadraticCurveTo(p.x,p.y-z*2,p.x+z*.7,p.y+z*.5);ctx.stroke();ctx.fillStyle='#e3fcff';ctx.beginPath();ctx.arc(p.x-z*.7+z*1.4*sweep,p.y+z*.5-Math.sin(a)*z*1.8,Math.max(2,z*.055),0,Math.PI*2);ctx.fill()}}if(boss){const step=e.waterBeatStep||0,charging=e.waterForm===2&&step>=12&&step<=14,soft=e.waterForm!==2?(.5+.5*Math.sin((state.time-(e.waterBeatOrigin||0))/WATERFALL_BEAT*Math.PI*2)):0;if(charging||reform||soft>.9){const amount=charging?Math.min(1,(state.time-(e.waterBeatOrigin||0)-Math.floor((state.time-(e.waterBeatOrigin||0))/(16*TORRENT_BEAT))*16*TORRENT_BEAT-12*TORRENT_BEAT)/(3*TORRENT_BEAT)):reform?1-reform/3:.25;const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,z*(.5+Math.max(0,amount)));glow.addColorStop(0,'#ffffffee');glow.addColorStop(.3,'#d7fbffbb');glow.addColorStop(1,'#a8edff00');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,z*1.5,0,Math.PI*2);ctx.fill()}
  if(charging){for(let i=0;i<8;i++){const a=i*Math.PI/4+state.time*2,r=z*(1.5+((state.time*3+i*.17)%1));ctx.strokeStyle='#a6e6eeaa';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);ctx.quadraticCurveTo(p.x+Math.cos(a+.7)*r*.5,p.y+Math.sin(a+.7)*r*.5,p.x,p.y);ctx.stroke()}}
  ctx.fillStyle='#e3f1ee';ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(reform?'WATER REFORMING':e.waterForm===2?'TORRENT · II':'WATERFALL · I',p.x,p.y-z*2.5);
 }
 ctx.fillStyle='#14201d';const w=boss?z*2:z;ctx.fillRect(p.x-w/2,p.y+z*(boss?1.8:.6),w,3);ctx.fillStyle='#dd8376';ctx.fillRect(p.x-w/2,p.y+z*(boss?1.8:.6),w*Math.max(0,e.hp/upgradeStats(e).hp),3);ctx.restore();
}
function waterDraw(){if(!waterActive()||!state.water)return;const w=state.water,obs=spectatorObservation(),seen=p=>inside(p.x,p.y)&&obs.vis[idx(p.x,p.y)];ctx.save();
 for(const f of w.floods){if(!seen(f)&&!seen({x:f.x+(f.dx||0)*(f.length||0)/2,y:f.y+(f.dy||0)*(f.length||0)/2}))continue;const p=screen(f.x,f.y),warning=state.time<f.at;ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle=warning?'#c5ece3aa':'#7cd1e27a';ctx.fillStyle=warning?'#b8e2e906':'#66bdd21a';ctx.lineWidth=1.2;ctx.setLineDash(warning?[4,5]:[]);ctx.beginPath();if(f.disk)ctx.arc(0,0,f.radius*cam.z,0,Math.PI*2);else{ctx.rotate(Math.atan2(f.dy,f.dx));ctx.rect(0,-f.width*cam.z/2,f.length*cam.z,f.width*cam.z)}ctx.fill();ctx.stroke();ctx.setLineDash([]);if(!f.disk){const x=cam.z*(2+(state.time*1.5)%8);ctx.beginPath();ctx.moveTo(x-cam.z*.4,-cam.z*.25);ctx.lineTo(x,0);ctx.lineTo(x-cam.z*.4,cam.z*.25);ctx.stroke()}ctx.restore()}
 for(const m of w.mists){if(!seen(m))continue;const p=screen(m.x,m.y),r=m.radius*cam.z;ctx.fillStyle=state.time<m.at?'#bcdfdf0a':'#bfdde437';ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#cce7e35a';ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,r*.7,state.time*.2,state.time*.2+Math.PI*1.5);ctx.stroke()}
 for(const h of w.warnings){if(!seen(h)||h.done)continue;const p=screen(h.x,h.y);ctx.strokeStyle='#c7f3edcc';ctx.lineWidth=1.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(p.x,p.y,h.radius*cam.z,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);if(h.kind==='pull'){ctx.beginPath();ctx.arc(p.x,p.y,h.radius*cam.z*.65,state.time*2,state.time*2+Math.PI*1.5);ctx.stroke()}}
 for(const e of state.entities){if(e.type==='tidekeeper'&&seen(e))for(const id of e.waterHealTargets||[]){const target=state.entities.find(a=>a.id===id);if(target&&seen(target)){const a=screen(e.x,e.y),b=screen(target.x,target.y);ctx.strokeStyle='#b5f0d36b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-8,b.x,b.y);ctx.stroke()}}if(e.type==='waterBoss'&&e.waterForm===2&&e.waterBlastAt>state.time&&seen(e)){const p=screen(e.x,e.y),r=10*cam.z;ctx.strokeStyle=e.waterBeatStep>=12?'#d4ffffcc':'#9edce477';ctx.lineWidth=e.waterBeatStep>=12?2:1;ctx.setLineDash(e.waterBeatStep>=12?[]:[5,6]);ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}}
 for(const f of w.effects){if(!seen(f))continue;const p=screen(f.x,f.y),progress=(state.time-f.at)/(f.until-f.at);ctx.strokeStyle='#c0edf0'+Math.max(0,Math.min(255,Math.round((1-progress)*190))).toString(16).padStart(2,'0');ctx.lineWidth=f.kind==='sweep'?3:2;ctx.beginPath();if(f.kind==='tether'){const q=screen(f.to.x,f.to.y);ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y)}else ctx.arc(p.x,p.y,f.radius*cam.z*(.45+.55*progress),f.kind==='slash'?-.8:0,f.kind==='slash'?1.2:Math.PI*2);ctx.stroke()}
 for(const p of w.projectiles){if(!seen(p))continue;const q=screen(p.x,p.y);ctx.strokeStyle='#bdeef0';ctx.lineWidth=p.kind==='blast'?3:2;ctx.beginPath();if(p.kind==='blast')ctx.arc(q.x,q.y,Math.min(p.radius,p.travel)*cam.z,0,Math.PI*2);else if(p.kind==='line'){const a=Math.atan2(p.dy,p.dx);ctx.arc(q.x,q.y,cam.z*.8,a-Math.PI/2,a+Math.PI/2)}else{ctx.moveTo(q.x-p.dx*cam.z*.35,q.y-p.dy*cam.z*.35);ctx.lineTo(q.x,q.y)}ctx.stroke()}
 for(const s of w.sources){if(!seen(s))continue;const p=screen(s.x,s.y);ctx.strokeStyle='#94dcea';ctx.lineWidth=2;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(p.x+i*cam.z*.18,p.y-cam.z*.5);ctx.lineTo(p.x+i*cam.z*.15,p.y+cam.z*.35);ctx.stroke()}}
 ctx.restore();}

function drawWaterMob(ctx,type,x,y,z,time=0){
 const line=(points,color,width=.045)=>{ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,z*width);ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(x+a*z,y+b*z):ctx.moveTo(x+a*z,y+b*z));ctx.stroke()},poly=(points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(x+a*z,y+b*z):ctx.moveTo(x+a*z,y+b*z));ctx.closePath();ctx.fill()},rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a*z,y+b*z,w*z,h*z)},arc=(a,b,r,start,end,color,width=.04)=>{ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,z*width);ctx.beginPath();ctx.arc(x+a*z,y+b*z,r*z,start,end);ctx.stroke()};
 ctx.save();ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(x,y+z*.35,z*.48,z*.16,0,0,Math.PI*2);ctx.fill();
 if(type==='rillrunner'){
  line([[-.65,.18],[-.4,.13],[-.23,.2]],'#8ce3e8',.025);line([[-.6,.36],[-.37,.3],[-.15,.37]],'#70bdcb88',.025);
  poly([[0,-.58],[-.25,-.12],[-.28,.13],[-.12,.33],[.13,.33],[.29,.13],[.22,-.13]],'#57bccb');poly([[0,-.43],[-.1,-.08],[.02,.17],[.15,.03]],'#adecf0');rect(-.14,-.04,.08,.04,'#143e51');rect(.07,-.04,.08,.04,'#143e51');
 }else if(type==='undertow'){
  rect(-.22,-.18,.44,.5,'#31566c');rect(-.17,-.47,.34,.24,'#7bafbd');rect(-.12,-.35,.24,.045,'#e4f2dd');poly([[-.43,-.19],[-.17,-.12],[-.13,.22],[-.32,.47],[-.51,.19]],'#527f98');line([[-.43,-.04],[-.25,.02],[-.35,.14],[-.22,.2]],'#b4e8eb');line([[.36,.32],[.39,-.59]],'#a9cfd3',.055);line([[.25,-.46],[.39,-.62],[.53,-.46]],'#c5edf0');
 }else if(type==='mistcaller'){
  poly([[-.28,.38],[-.2,-.34],[0,-.56],[.21,-.34],[.28,.38],[.05,.26],[-.1,.37]],'#638eaa');rect(-.1,-.34,.2,.09,'#d7ede9');line([[.36,.35],[.36,-.61]],'#a7cbd2',.055);arc(.36,-.67,.14,0,Math.PI*2,'#c9f4f3');line([[-.5,.15],[-.28,.05],[-.05,.12],[.15,.03]],'#bbdde055',.08);line([[-.38,.4],[-.08,.31],[.2,.38],[.48,.29]],'#bbdde055',.08);
 }else if(type==='tidekeeper'){
  const bob=Math.sin(time*2)*.025;ctx.fillStyle='#71c3d41a';ctx.beginPath();ctx.arc(x,y,z*.55,0,Math.PI*2);ctx.fill();poly([[0,-.24+bob],[-.2,bob],[0,.24+bob],[.2,bob]],'#e5f3d9');
  for(let i=0;i<3;i++){const angle=time*.65+i*Math.PI*2/3,dx=Math.cos(angle)*.43,dy=Math.sin(angle)*.33;poly([[dx,dy-.14],[dx-.09,dy+.02],[dx,dy+.1],[dx+.09,dy+.02]],'#75d2df')}arc(0,0,.51,time*.65,time*.65+Math.PI*1.6,'#94d8df66',.025);
 }else if(type==='breaker'){
  poly([[-.42,.29],[-.47,-.08],[-.2,-.36],[.23,-.31],[.44,-.02],[.35,.32]],'#627d84');poly([[-.2,-.2],[.08,-.26],[.29,.04],[.12,.22],[-.22,.13]],'#3c5968');
  arc(0,0,.58,-Math.PI*.9,Math.PI*.7,'#5faec4',.18);arc(0,0,.58,-Math.PI*.9,Math.PI*.15,'#b8eaf0',.045);line([[-.5,.27],[-.21,.34],[.04,.28],[.35,.33]],'#85cbd7',.04);
 }else if(type==='waterfall'){
  const r=z*1.25;ctx.fillStyle='#5dcae314';ctx.beginPath();ctx.ellipse(x,y+z*.55,r,z*.43,0,0,Math.PI*2);ctx.fill();
  poly([[-.7,.52],[-.44,-1.2],[-.12,-1.4],[.42,-1.17],[.72,.52]],'#467c9a');
  for(let i=0;i<5;i++){const dx=-.46+i*.23,wave=Math.sin(time*2+i)*.04;line([[dx,-1.14+Math.abs(i-2)*.04],[dx+wave,-.55],[dx-wave,.2],[dx+wave,.51]],i%2?'#a9e4ed':'#6bc6df',.11)}
  poly([[0,-.75],[-.21,-.29],[0,.02],[.21,-.29]],'#d9f4e9');for(let i=0;i<3;i++){ctx.strokeStyle=i?'#6fc4d3aa':'#b9edf0';ctx.lineWidth=z*.05;ctx.beginPath();ctx.ellipse(x,y+z*(.46+i*.14),z*(.78+i*.17),z*.2,0,0,Math.PI*1.9);ctx.stroke()}
 }else if(type==='torrent'){
  ctx.fillStyle='#73d8e319';ctx.beginPath();ctx.arc(x,y,z*1.45,0,Math.PI*2);ctx.fill();
  for(let i=0;i<4;i++){const a=time*.8+i*Math.PI/2;arc(0,0,.58+i*.16,a,a+Math.PI*1.25,i%2?'#a3e5eb':'#4b9fbb',.14);const r=1.18+i*.04,dx=Math.cos(a)*r,dy=Math.sin(a)*r;poly([[dx,dy],[dx+Math.cos(a+.6)*.42,dy+Math.sin(a+.6)*.42],[dx+Math.cos(a+1.6)*.22,dy+Math.sin(a+1.6)*.22]],'#95dfe7')}
  poly([[0,-.39],[-.25,0],[0,.39],[.25,0]],'#e2f6e9');arc(0,0,.43,0,Math.PI*2,'#75cfda',.04);
 }
 ctx.restore();
}

// Exclusive: Winter Wind. Seeded decisions and all durations use simulation seconds.
const STORM_BEAT=60/138;
function stormActive(){return !state.pvp&&(state.difficulty==='Storm'||state.spectator&&state.spectatorStage==='Storm')}
function stormMap(){if(!stormActive())return;if(!state.storm)state.storm={nextWave:30,wave:0,bossAt:210,bossSpawned:false,bossDefeated:false,trails:[],bolts:[]};if(!state.storm.timingVersion){state.storm.timingVersion=2;if(!state.storm.bossSpawned&&state.storm.bossAt===180)state.storm.bossAt=210}}
function stormSetup(){
 if(!stormActive())return;stormMap();const s=state.storm;if(s.armyVersion===1)return;s.armyVersion=1;
 const side=challengeEnemy();state.entities=state.entities.filter(e=>e.side!==side||e.type==='castle'||TYPES[e.type].storm);
 for(const [slot,type] of ['tempestVanguard','tempestVanguard','thunderAcolyte'].entries()){const e=stormSpawn(type);if(e){const castle=state.entities.find(a=>a.side===side&&a.type==='castle')||{x:side?N-8.5:8.5,y:side?N-8.5:8.5},angle=slot*Math.PI*2/3;e.x=Math.max(.5,Math.min(N-.5,castle.x+Math.cos(angle)*3));e.y=Math.max(.5,Math.min(N-.5,castle.y+Math.sin(angle)*3));e.stormSentry=true;e.stormHome={x:e.x,y:e.y}}}
 event('Winter Wind: the storm legion guards the opposing crown. Normal bot recruitment is disabled.');
}
function stormShock(e,seconds=2){e.shockUntil=Math.max(e.shockUntil||0,state.time+seconds)}
function stormDamageThreshold(e){
 if(!stormActive()||e.type!=='winterWind')return;
 if(e.hp<=0&&e.stormForm!==2){e.hp=TYPES.winterWind.hp;e.stormForm=2;e.transformUntil=state.time+5;e.phaseUntil=e.transformUntil;e.stormThreshold=0;e.stormPulseAt=e.transformUntil;e.stormCharging=false;delete e.stormTarget;delete e.stormGoal;event('WINTER WIND: the first health bar is broken. The storm reforms.');return}
 if(e.hp<=0)return;const threshold=Math.min(19,Math.floor((1-e.hp/TYPES.winterWind.hp)*20+1e-8));
 if(threshold>(e.stormThreshold||0)){e.stormThreshold=threshold;if(state.time>=(e.stormPhantomAt||0)){e.phaseUntil=state.time+.28;e.stormPhantomAt=state.time+.65}}
}
function stormHit(attacker,target){if(!stormActive())return;if(target.type==='winterWind'&&TYPES[attacker.type].speed&&attackRange(attacker)<=1.5)stormShock(attacker)}
function stormSpawn(type,n=1){const side=challengeEnemy(),origin=state.entities.find(e=>e.side===side&&e.type==='castle'&&e.hp>0)||{x:side?N-8.5:8.5,y:side?N-8.5:8.5};let first=null;for(let k=0;k<n&&state.entities.length<500;k++){const angle=(state.storm.wave*1.7+k*2.4),e=spawn(side,type,Math.max(.5,Math.min(N-.5,origin.x+Math.cos(angle)*3)),Math.max(.5,Math.min(N-.5,origin.y+Math.sin(angle)*3)));e.auto=false;e.order='hold';e.stormForm=1;e.stormPulseAt=state.time;e.stormTrailAt=state.time;if(!first)first=e}return first}
function stormBoss(){const s=state.storm;if(s.bossSpawned||state.entities.length>=500)return;s.bossSpawned=true;const boss=stormSpawn('winterWind');if(!boss){s.bossSpawned=false;return}event('WINTER WIND arrives. Two health bars. Charge, strike — 138 BPM.');toast('Winter Wind has arrived!')}
function stormTick(dt){
 if(!stormActive())return;stormSetup();const s=state.storm,now=state.time;
 s.trails=s.trails.filter(t=>t.until>now);s.bolts=s.bolts.filter(b=>b.until>now);
 if(!s.bossDefeated&&now>=s.nextWave){s.wave++;s.nextWave=now+(now<90?24:20);stormSpawn('stormSpirit',Math.min(5,2+Math.floor(s.wave/3)));stormSpawn('tempestVanguard',s.wave>=7?2:1);if(s.wave>=2)stormSpawn('thunderAcolyte',s.wave>=8?2:1);if(s.wave>=3&&s.wave%2===1)stormSpawn('cloudweaver');if(s.wave>=4&&s.wave%2===0)stormSpawn('thunderRam',s.wave>=8?2:1);event('Storm advance · wave '+s.wave+' · '+(s.wave>=2?'the storm legion advances':'Spirits and Vanguard'))}
 if(!s.bossSpawned&&now>=s.bossAt)stormBoss();
 for(const e of state.entities){if(e.hp<=0||e.side!==challengeSide())continue;if(e.shockUntil>now)applyUpgradeDamage(e,4*dt);if(s.trails.some(t=>t.side!==e.side&&dist(e,t)<=.65)){applyUpgradeDamage(e,8*dt);stormShock(e,.6)}for(const b of s.bolts)if(b.side!==e.side&&dist(e,b.to)<.65)applyUpgradeDamage(e,8*dt)}
 const mobs=state.entities.filter(e=>TYPES[e.type].storm&&e.hp>0),healing=new Map();
 for(const e of mobs){
  const boss=e.type==='winterWind',second=boss&&e.stormForm===2;if(e.transformUntil>now)continue;e.stormPulseAt??=now;
  if(e.type==='cloudweaver'&&!phased(e)){const wounded=mobs.filter(a=>a.side===e.side&&a.id!==e.id&&a.type!=='winterWind'&&a.hp<upgradeStats(a).hp&&!phased(a)&&dist(e,a)<=4).sort((a,b)=>a.hp/upgradeStats(a).hp-b.hp/upgradeStats(b).hp||a.id-b.id).slice(0,4);for(const ally of wounded)healing.set(ally.id,6*dt)}if(boss)e.hp=Math.min(TYPES.winterWind.hp,e.hp+(second?24:12)*dt);
  const enemies=state.entities.filter(o=>o.hp>0&&o.side!==e.side&&!phased(o)&&state.visible[e.side][idx(o.x,o.y)]&&dist(o,e)<=(boss?10:8)&&(!e.stormSentry||dist(o,e.stormHome)<=10));
  enemies.sort((a,b)=>(((boss||e.type==='thunderRam')&&!TYPES[a.type].speed?-3:0)+dist(a,e))-(((boss||e.type==='thunderRam')&&!TYPES[b.type].speed?-3:0)+dist(b,e))||a.id-b.id);
  if(now>=(e.stormThinkAt||0)){e.stormThinkAt=now+STORM_BEAT;e.stormTarget=enemies[0]?.id;if(!e.stormTarget&&(!e.stormGoal||dist(e,e.stormGoal)<1)){e.stormRoams=(e.stormRoams||0)+1;const r=rng((state.seed^Math.imul(e.id,971)^Math.imul(e.stormRoams,8191))>>>0);e.stormGoal=boss?{x:3+r()*(N-6),y:3+r()*(N-6)}:{x:(e.side?8.5:N-8.5)+(r()-.5)*5,y:(e.side?8.5:N-8.5)+(r()-.5)*5}}}
  const target=enemies.find(o=>o.id===e.stormTarget)||enemies[0],escort=e.type==='cloudweaver'?mobs.filter(a=>a.side===e.side&&a.id!==e.id&&a.type!=='cloudweaver'&&a.type!=='winterWind'&&dist(e,a)<12).sort((a,b)=>Number(a.stormSentry)-Number(b.stormSentry)||dist(e,a)-dist(e,b)||a.id-b.id)[0]:null,goal=e.stormSentry&&!target?e.stormHome:escort||target||e.stormGoal;
  if(goal){const d=dist(e,goal),stop=escort?2:target?(boss?4:e.type==='thunderAcolyte'?5:e.type==='thunderRam'?6:1.2):.2,step=Math.min(Math.max(0,d-stop),TYPES[e.type].speed*dt);if(d&&step){e.x=Math.max(.5,Math.min(N-.5,e.x+(goal.x-e.x)/d*step));e.y=Math.max(.5,Math.min(N-.5,e.y+(goal.y-e.y)/d*step))}}
  if(boss&&now>=(e.stormTrailAt||0)){e.stormTrailAt=now+.3;s.trails.push({x:e.x,y:e.y,side:e.side,until:now+3});if(s.trails.length>120)s.trails.shift()}
  if(boss&&now>=e.stormPulseAt){e.stormPulseAt+=STORM_BEAT;if(e.stormPulseAt<now)e.stormPulseAt=now+STORM_BEAT;e.stormCharging=!e.stormCharging;if(e.stormCharging){e.stormChargeAt=now}else if(target&&dist(e,target)<=8){applyUpgradeDamage(target,(second?85:65)*tristesseRangedArmor(target));stormShock(target);s.bolts.push({from:{x:e.x,y:e.y},to:{x:target.x,y:target.y},side:e.side,until:now+(second?.4:.14)});if(dist(e,target)<=1.5)stormShock(target)}}
  if(e.type==='thunderRam'){if(target&&dist(e,target)<=7&&now>=(e.stormShotAt||0)){e.stormShotAt=now+STORM_BEAT*8;applyUpgradeDamage(target,(TYPES[target.type].speed?12:36)*tristesseRangedArmor(target));stormShock(target,1);for(const other of enemies)if(other.id!==target.id&&TYPES[other.type].speed&&dist(other,target)<=1.2){applyUpgradeDamage(other,6*tristesseRangedArmor(other));stormShock(other,.8)}s.bolts.push({from:{x:e.x,y:e.y},to:{x:target.x,y:target.y},side:e.side,until:now+.25})}}else if(e.type==='thunderAcolyte'){if(target&&dist(e,target)<=6&&now>=(e.stormShotAt||0)){e.stormShotAt=now+STORM_BEAT*4;applyUpgradeDamage(target,18*tristesseRangedArmor(target));stormShock(target,1.2);s.bolts.push({from:{x:e.x,y:e.y},to:{x:target.x,y:target.y},side:e.side,until:now+.14})}}else if(!boss&&e.type!=='cloudweaver')for(const o of enemies)if(dist(e,o)<=1.5){applyUpgradeDamage(o,(TYPES[e.type].stormContact||8)*dt);stormShock(o,.8)}
  if(second){for(const o of enemies)if(dist(e,o)<=5){applyUpgradeDamage(o,(!TYPES[o.type].speed&&o.type!=='castle'?80:24)*dt);stormShock(o,.8);if(TYPES[o.type].speed){const d=Math.max(.01,dist(o,e)),x=Math.max(.5,Math.min(N-.5,o.x+(o.x-e.x)/d*5*dt)),y=Math.max(.5,Math.min(N-.5,o.y+(o.y-e.y)/d*5*dt));if(walk(x,y)){o.x=x;o.y=y}}}if(now>=(e.stormSummonAt||0)){e.stormSummonAt=now+8;for(let k=0;k<2&&state.entities.length<500;k++){const child=spawn(e.side,'stormSpirit',Math.max(.5,Math.min(N-.5,e.x+(k?1:-1)*2)),e.y);child.auto=false;child.stormPulseAt=now}}}
 }
 for(const [id,amount]of healing){const ally=mobs.find(e=>e.id===id);if(ally&&ally.hp>0&&!phased(ally))ally.hp=Math.min(upgradeStats(ally).hp,ally.hp+amount)}
}
function stormCastleDeaths(all){
 if(!stormActive())return false;stormMap();const s=state.storm,side=challengeSide(),castle=all.find(e=>e.side===side&&e.type==='castle'&&e.hp>0),enemy=all.find(e=>e.side!==side&&e.type==='castle'&&e.hp>0);
 if(all.some(e=>e.type==='winterWind'&&e.hp<=0&&e.stormForm===2))s.bossDefeated=true;
 if(!enemy&&!s.bossSpawned){s.bossAt=Math.min(s.bossAt,state.time+10)}
 const won=!!castle&&!enemy&&s.bossDefeated;if(!castle||won){state.ended=true;s.completed=won;$('result').textContent=state.spectator?(won?side:1-side)===0?'Blue bot wins.':'Red bot wins.':won?'Victory. Winter Wind is silenced.':'Your crown has fallen.';$('resultText').textContent='Campaign time '+formatTime(state.time)+'. '+(won?'Both storm forms and the enemy castle were defeated.':'The storm broke your defenses.');$('ending').showModal();if(!state.spectator)try{localStorage.removeItem('frontier-v6')}catch{}}
 return true;
}
function drawStormEntity(e,p,z){
 if(['tempestVanguard','thunderAcolyte','cloudweaver','thunderRam'].includes(e.type)){drawStormTrooper(e,p,z);return}const boss=e.type==='winterWind',second=boss&&e.stormForm===2,transform=Math.max(0,(e.transformUntil||0)-state.time),r=z*(boss?(second?1.7:1):.42)*(transform?(5-transform<.8?1-.88*(5-transform)/.8:transform<.8?.12+.88*(1-transform/.8):.12):1),angle=state.time*(second?3:2)+(transform?Math.sin(state.time*70)*.2:0);
 if(transform){ctx.save();const elapsed=5-transform;for(let i=0;i<7;i++){const a=i*Math.PI*2/7+Math.floor(state.time*8)*.16,r=cam.z*(2.2+(i%3)*.6),x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;ctx.strokeStyle=i%2?'#aeeaffaa':'#f3faffcc';ctx.lineWidth=1+(i%2);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo((x+p.x)/2+Math.sin(i+state.time*12)*5,(y+p.y)/2-4);ctx.lineTo(p.x,p.y);ctx.stroke()}const light=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,cam.z*(.4+elapsed*.12));light.addColorStop(0,'#ffffff');light.addColorStop(.25,'#b9e7ffbb');light.addColorStop(1,'#9dd6ff00');ctx.fillStyle=light;ctx.beginPath();ctx.arc(p.x,p.y,cam.z,0,Math.PI*2);ctx.fill();ctx.restore()}ctx.save();ctx.translate(p.x,p.y);const glow=ctx.createRadialGradient(0,0,r*.4,0,0,r*1.7);glow.addColorStop(0,'#70bfff30');glow.addColorStop(1,'#70bfff00');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,r*1.7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#17212b';ctx.beginPath();ctx.arc(0,0,r*.73,0,Math.PI*2);ctx.fill();
 for(let i=0;i<3;i++){ctx.strokeStyle=i?'#79aecd':'#a5ddff';ctx.lineWidth=boss?2:1;ctx.beginPath();ctx.arc(0,0,r*(.6+i*.19),angle+i*2.1,angle+i*2.1+1.5);ctx.stroke()}
 ctx.fillStyle=e.stormCharging?'#fff':'#fff9cf';ctx.beginPath();const core=e.stormCharging?.37:.3;ctx.moveTo(0,-r*core);ctx.lineTo(r*.22,0);ctx.lineTo(0,r*core);ctx.lineTo(-r*.22,0);ctx.closePath();ctx.fill();
 for(let i=0;i<(boss?4:2);i++){ctx.save();ctx.rotate(angle+i*1.7);ctx.strokeStyle='#fff0a2';ctx.lineWidth=boss?2:1;ctx.beginPath();[[.9,0],[1.13,.1],[1.06,.25],[1.4,.18]].forEach(([x,y],k)=>k?ctx.lineTo(x*r,y*r):ctx.moveTo(x*r,y*r));ctx.stroke();ctx.restore()}ctx.restore();
 if(second&&!transform){ctx.strokeStyle='#9bd7ff55';ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,5*cam.z,0,Math.PI*2);ctx.stroke()}
 const bar=boss?z*2:r*2;ctx.fillStyle='#101814';ctx.fillRect(p.x-bar/2,p.y+r+8,bar,3);ctx.fillStyle='#dd8376';ctx.fillRect(p.x-bar/2,p.y+r+8,bar*Math.max(0,e.hp/TYPES[e.type].hp),3);
 if(boss){ctx.fillStyle='#d9e9e9';ctx.textAlign='center';ctx.font='11px sans-serif';ctx.fillText(transform?'REFORMING':second?'WINTER WIND · II':'WINTER WIND · I',p.x,p.y-r-12)}
}
function stormDraw(){if(!stormActive()||!state.storm)return;const obs=spectatorObservation();ctx.save();for(const t of state.storm.trails){if(!obs.vis[idx(t.x,t.y)])continue;const p=screen(t.x,t.y);ctx.strokeStyle='#b4d9ff55';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x-cam.z*.3,p.y);ctx.lineTo(p.x,p.y-cam.z*.12);ctx.lineTo(p.x+cam.z*.3,p.y+cam.z*.1);ctx.stroke()}for(const b of state.storm.bolts){if(!obs.vis[idx(b.to.x,b.to.y)]||!obs.vis[idx(b.from.x,b.from.y)])continue;const a=screen(b.from.x,b.from.y),p=screen(b.to.x,b.to.y);ctx.strokeStyle='#fff0a2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a.x,a.y);for(let k=1;k<=8;k++)ctx.lineTo(a.x+(p.x-a.x)*k/8+(k<8?(k%2?3:-3):0),a.y+(p.y-a.y)*k/8);ctx.stroke()}ctx.restore()}

// Exclusive: The Last Ember. Deterministic hazards use simulation time and persist in saves/replays.
function emberActive(){return !state.pvp&&(state.difficulty==='Ember'||state.spectator&&state.spectatorStage==='Ember')}
function emberMap(){
 if(!emberActive()||state.ember)return;
 const vents=[],random=rng((state.seed^0xE8BE12)>>>0),safe=(x,y)=>!state.terrain[idx(x,y)]&&state.features[idx(x,y)]!==3&&Math.min(Math.hypot(x-8.5,y-8.5),Math.hypot(x-(N-8.5),y-(N-8.5)))>9&&state.sites.every(s=>Math.hypot(x-s.x,y-s.y)>3)&&vents.every(v=>Math.hypot(x-v.x,y-v.y)>5);
 for(let n=0;n<600&&vents.length<12;n++){const x=5.5+Math.floor(random()*(N-10)),y=5.5+Math.floor(random()*(N-10)),mx=N-x,my=N-y;if(Math.hypot(x-mx,y-my)>5&&safe(x,y)&&safe(mx,my))vents.push({x,y},{x:mx,y:my})}
 state.ember={vents,warnings:[],nextEruption:35,nextWave:55,wave:0,eruption:0};
}
function emberTick(dt){
 if(!emberActive())return;emberMap();const s=state.ember,now=state.time;revolutionSetup();emberFinalTick();lavaLordTick(dt);revolutionTick(dt);
 if(now>=s.nextEruption){const radius=s.final?2.75:2.25,delay=s.final?3:5,random=rng((state.seed^Math.imul(++s.eruption,0x45d9f3b))>>>0),castles=state.entities.filter(e=>e.type==='castle'&&e.hp>0),chosen=[];for(let tries=0;tries<1000&&chosen.length<(s.final?3:2);tries++){const x=2.5+Math.floor(random()*(N-5)),y=2.5+Math.floor(random()*(N-5)),safe=!state.terrain[idx(x,y)]&&state.features[idx(x,y)]!==3&&castles.every(c=>Math.hypot(c.x-x,c.y-y)>upgradeStats(c).claim+radius+.75)&&[...s.warnings,...chosen].every(h=>Math.hypot(h.x-x,h.y-y)>radius*2+.25);if(safe)chosen.push({x,y})}for(const v of chosen)s.warnings.push({...v,radius,at:now+delay,burstUntil:now+delay+6,until:now+delay+66});s.nextEruption=now+(s.final?6:22);event('Volcanic warning: marked ground erupts in '+delay+' seconds. Lava remains for 60 seconds.');}
 for(const e of state.entities){if(e.hp<=0||e.type==='castle'||TYPES[e.type].lavaImmune)continue;let exposure=0;for(const h of s.warnings)if(now>h.at&&now-dt<h.until&&dist(e,h)<=(h.radius||2.25))exposure=Math.max(exposure,Math.max(0,Math.min(now,h.until)-Math.max(now-dt,h.at)));if(exposure){e.hp=Math.max(0,e.hp-30*exposure);igniteTarget(e,challengeEnemy())}}
 s.warnings=s.warnings.filter(h=>now<h.until);
 if(!s.final&&now>=s.nextWave){s.wave++;s.nextWave=now+30;const side=challengeEnemy(),castle=state.entities.find(e=>e.side===side&&e.type==='castle');if(castle){const count=Math.min(8,2+Math.floor(s.wave/2));for(let n=0;n<count+(s.wave%3===0?1:0)&&state.entities.length<500;n++){const type=revolutionWaveType(s.wave,n,count);let placed=false;for(let r=2;r<=6&&!placed;r++)for(let k=0;k<16&&!placed;k++){const angle=(k+s.wave+n*3)*Math.PI/8,x=Math.floor(castle.x+Math.cos(angle)*r)+.5,y=Math.floor(castle.y+Math.sin(angle)*r)+.5;if(inside(x,y)&&!state.terrain[idx(x,y)]){const e=spawn(side,type,x,y);e.goal={x:side?8.5:N-8.5,y:side?8.5:N-8.5};e.path=pathfind(e,e.goal);placed=true}}}event('The Last Ember: ash reinforcements · wave '+s.wave)}}
}
function emberFinish(won,draw=false){
 if(state.ended)return;state.ended=true;const f=state.ember.final;if(f){f.completed=won;f.phase=won?'cleared':'defeated'}
 $('result').textContent=draw?'Draw.':state.spectator?((won?challengeSide():challengeEnemy())===0?'Blue':'Red')+' bot wins.':won?'Victory. The Last Ember is extinguished.':'Your crown has fallen.';
 $('resultText').textContent='Campaign time '+formatTime(state.time)+'. '+(won?'You survived the final ash wave.':draw?'Both castles fell before the final stand.':'The final ash wave has broken your defenses.');$('ending').showModal();if(!state.spectator)try{localStorage.removeItem('frontier-v6')}catch{}
}
function emberCastleDeaths(all){
 if(!emberActive())return false;const side=challengeSide(),defender=all.find(e=>e.type==='castle'&&e.side===side&&e.hp>0),enemyDeath=all.find(e=>e.type==='castle'&&e.side!==side&&e.hp<=0),f=state.ember.final;
 if(f){if(!defender)emberFinish(false);else if(!f.pending.length&&!all.some(e=>e.emberFinal&&e.hp>0)&&!(state.ember.bossLava||[]).some(p=>p.at>state.time&&p.side!==side&&dist(p,defender)<=(p.radius||1.25)))emberFinish(true);return true}
 if(!enemyDeath)return false;if(!defender){emberFinish(false,true);return true}
 state.ember.final={phase:'warning',startsAt:state.time+10,origin:{x:enemyDeath.x,y:enemyDeath.y},lordIncluded:true,pending:revolutionFinalRoster(),spawned:0,completed:false};
 state.ember.nextEruption=Math.min(state.ember.nextEruption,state.time+6);event('FINAL WAVE: enemy castle destroyed. Defend your castle and clear the last ash army.');toast('Final wave in 10 seconds — prepare your defenses!');return true;
}
function emberFinalTick(){
 const f=state.ember.final;if(f&&!f.lordIncluded){f.lordIncluded=true;if(!f.completed&&!f.pending.includes('lavaLord')&&!state.entities.some(e=>e.emberFinal&&e.type==='lavaLord'&&e.hp>0))f.pending.push('lavaLord')}if(!f||f.completed||state.time<f.startsAt)return;const target=state.entities.find(e=>e.type==='castle'&&e.side===challengeSide()&&e.hp>0);if(!target)return;
 if(f.pending.length){const cells=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const p={x:x+.5,y:y+.5},d=dist(p,f.origin);if(d>=2&&d<=16&&!state.terrain[idx(p.x,p.y)]&&dist(p,target)>upgradeStats(target).claim+4&&!state.ember.warnings.some(h=>state.time<h.until&&dist(p,h)<=(h.radius||2.25)+.25))cells.push(p)}cells.sort((a,b)=>dist(a,f.origin)-dist(b,f.origin)||a.y-b.y||a.x-b.x);
  while(f.pending.length&&cells.length&&state.entities.length<529){const p=cells[(f.spawned*7)%cells.length],e=spawn(challengeEnemy(),f.pending.shift(),p.x,p.y);e.emberFinal=true;e.auto=false;e.order='route';e.attackMove=true;e.goal={x:target.x,y:target.y};e.routePoints=[{...e.goal}];e.routeIndex=0;e.path=[];e.orderRepathAt=state.time+f.spawned*.12;f.spawned++}
  if(f.phase==='warning'&&f.spawned){f.phase='fighting';event('FINAL WAVE: the revolutionary legion and Revolutionary. Clear all seven troop types and the boss to win.');toast('The final ash wave has arrived!')}
 }
}

function lavaLordTick(dt){revolutionaryTick(dt)}
function drawHazardMarker(x,y,radius,warning,lethal,progress){
 const p=screen(x,y),r=radius*cam.z;ctx.save();ctx.lineWidth=lethal?2.5:1.5;ctx.strokeStyle=warning?'#e6c47eaa':lethal?'#ef694fff':'#e49b58aa';ctx.fillStyle=warning?'#e6c47e05':lethal?'#ea5d2214':'#d9813209';ctx.setLineDash(warning?[4,5]:[]);ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
 if(lethal&&!warning){ctx.lineWidth=1;ctx.strokeStyle='#f5aa7b99';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,r-4),0,Math.PI*2);ctx.stroke()}
 if(warning){ctx.setLineDash([]);ctx.lineWidth=2;ctx.strokeStyle=lethal?'#ffe0a9':'#eed9ac';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,r-3),-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,progress)));ctx.stroke()}ctx.restore();
}
function lavaLordDraw(){if(!emberActive())return;const obs=spectatorObservation();for(const p of state.ember.bossLava||[]){if(!inside(p.x,p.y)||!obs.vis[idx(p.x,p.y)])continue;const warning=state.time<p.at,duration=Math.max(.001,p.at-(p.created??p.at-1.5));drawHazardMarker(p.x,p.y,p.radius||1.25,warning,true,1-(p.at-state.time)/duration)}}
function emberDraw(){
 if(!emberActive()||!state.ember)return;const observation=spectatorObservation();ctx.save();
 for(const h of state.ember.warnings){if(!observation.vis[idx(h.x,h.y)])continue;drawHazardMarker(h.x,h.y,h.radius||2.25,state.time<h.at,false,1-(h.at-state.time)/((h.radius||2.25)>2.25?3:5))}ctx.restore();lavaLordDraw();
}


// Melancholy Winter is solo-only. All timers use simulation seconds, including saves/replays.

function challengeSide(){return state?.spectator&&state.challengeSide===1?1:0}
function challengeEnemy(){return 1-challengeSide()}
function validSpectatorResources(values){return Array.isArray(values)&&values.length===4&&values.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=1e9)}
function setSpectatorResources(side,values,operation='set'){
 if(!state?.spectator||state.pvp||state.ended||![0,1].includes(side)||!validSpectatorResources(values)||!['set','add'].includes(operation))return false;
 const next=values.map((n,k)=>operation==='add'?state.money[side][k]+n:n);if(next.some(n=>!Number.isFinite(n)||n<0||n>1e9))return false;
 const before=state.money[side].slice();state.money[side]=next;(state.resourceOverrides||(state.resourceOverrides=[false,false]))[side]=true;
 const edits=state.spectatorEdits||(state.spectatorEdits=[]);edits.push({time:state.time,side,operation,before,after:next.slice()});if(edits.length>100)edits.shift();event((side===0?'Blue':'Red')+' bot resources '+(operation==='add'?'increased':'set')+' by spectator.');return true;
}
function restoreSpectatorResources(side){if(!state?.spectator||state.pvp||state.ended||![0,1].includes(side))return false;if(state.resourceOverrides)state.resourceOverrides[side]=false;event((side===0?'Blue':'Red')+' bot automatic resource rules restored.');return true}

function frostyActive(){return (state?.difficulty==='Frosty'||state?.spectator&&state.spectatorStage==='Frosty')&&!state.pvp}
function frostyMap(){
 if(!frostyActive())return;
 const random=rng(state.seed^0x5f2057);state.snow=Array(SIZE).fill(0);
 for(let i=0;i<SIZE/2;i++){const j=SIZE-1-i;if(!state.terrain[i]&&state.features[i]!==3&&random()<.65)state.snow[i]=state.snow[j]=1}
}
function frostSight(x,y,r,fn){
 const sx=Math.floor(x),sy=Math.floor(y);
 for(let yy=Math.max(0,sy-r|0);yy<=Math.min(N-1,Math.ceil(y+r));yy++)for(let xx=Math.max(0,sx-r|0);xx<=Math.min(N-1,Math.ceil(x+r));xx++){
  if(Math.hypot(xx+.5-x,yy+.5-y)>r)continue;
  let a=sx,b=sy,dx=Math.abs(xx-sx),dy=-Math.abs(yy-sy),stepX=sx<xx?1:-1,stepY=sy<yy?1:-1,err=dx+dy,blocked=false;
  while(a!==xx||b!==yy){if((a!==sx||b!==sy)&&state.terrain[idx(a,b)]&&state.features[idx(a,b)]!==2){blocked=true;break}const e2=2*err,oldA=a,oldB=b;if(e2>=dy){err+=dy;a+=stepX}if(e2<=dx){err+=dx;b+=stepY}if(a!==oldA&&b!==oldB&&state.terrain[idx(a,oldB)]&&state.features[idx(a,oldB)]!==2&&state.terrain[idx(oldA,b)]&&state.features[idx(oldA,b)]!==2){blocked=true;break}}
  if(!blocked)fn(idx(xx,yy));
 }
}
function frostVisible(x,y,r,fn){return frostyActive()?frostSight(x,y,r,fn):flood(x,y,r,fn)}
function frostFrozen(e){return frostyActive()&&e.side===challengeSide()&&e.frozen>0}
function frostMove(e){if(e.type==='lavaLord'&&e.bossWindupUntil>state.time)return 0;if(frostFrozen(e))return 0;if(frostyActive()&&e.side===challengeEnemy())return 1;const base=terrainMoveFactor(e)*(frostyActive()&&state.snow?.[idx(e.x,e.y)]?.5:1);return frostyActive()&&e.tristesseSlowUntil>state.time?Math.min(base,e.tristesseSlow):base}
function frostHit(attacker,target){
 if(!frostyActive()||attacker.side!==challengeEnemy()||target.side!==challengeSide()||!TYPES[target.type].speed)return;
 target.exposure=Math.min(60,(target.exposure||0)+8*(1-(target.coldShield||0)));
 if(TYPES[attacker.type].range>=2.5)target.frozen=Math.max(target.frozen||0,1-(target.freezeShield||0));
}
function frostTick(dt){
 if(!frostyActive())return;
 const own=state.entities.filter(e=>e.side===challengeSide()&&e.hp>0),troops=own.filter(e=>TYPES[e.type].speed),shelters=own.filter(e=>!TYPES[e.type].speed);
 for(const e of troops){e.frozen=Math.max(0,(e.frozen||0)-dt);if(shelters.some(t=>dist(e,t)<=(t.type==='beacon'&&upgradeRecord(t).level>=4&&upgradeRecord(t).branch===3?(upgradeRecord(t).level===5?8:6):4))){e.exposure=0;e.cold=false}else{e.exposure=(e.exposure||0)+dt*(1-(e.coldShield||0));e.cold=e.exposure>=20;if(e.cold)e.hp-=upgradeStats(e).hp*.01*dt}}
 for(const e of shelters){if(e.type==='castle')continue;const near=troops.some(t=>t.hp>0&&dist(e,t)<=4);e.unattended=near?0:(e.unattended||0)+dt;e.frostUnsupplied=e.unattended>=30;e.supplied=!e.frostUnsupplied&&!!state.supply[challengeSide()][idx(e.x,e.y)]}
}


const SNIPER_PRICES={6:[70,25,0,20],8:[100,35,0,30],10:[140,45,0,40],12:[190,60,0,55]};
function sniperRange(e){return e.sniperRange===undefined?12:Object.hasOwn(SNIPER_PRICES,e.sniperRange)?Number(e.sniperRange):6}
function attackRange(e){const base=e.type==='sniper'?sniperRange(e):upgradeStats(e).range;return base+(base>0&&!TYPES[e.type].speed&&state.features?.[idx(e.x,e.y)]===7?1:0)}
function sightRange(e){return waterSight(e,(e.type==='sniper'?sniperRange(e)+1:upgradeStats(e).vision||9)+(state.features?.[idx(e.x,e.y)]===7?2:0))}
function purchaseCost(type,range=TYPES.sniper.range,x,y){const base=type==='sniper'?SNIPER_PRICES[range]:TYPES[type]?.cost;return base&&Number.isFinite(x)&&Number.isFinite(y)&&inside(x,y)&&!TYPES[type].speed&&state.features?.[idx(x,y)]===7?base.map(n=>Math.ceil(n*1.5)):base}
function sniperLandError(side,x,y,range){let outside=0;for(let yy=Math.max(0,Math.floor(y-range));yy<=Math.min(N-1,Math.ceil(y+range));yy++)for(let xx=Math.max(0,Math.floor(x-range));xx<=Math.min(N-1,Math.ceil(x+range));xx++){if(!state.terrain[idx(xx,yy)]&&Math.hypot(xx+.5-x,yy+.5-y)<=range&&state.owner[idx(xx,yy)]!==side)outside++}return outside?'Sniper needs friendly territory throughout its '+range+'-tile radius: '+outside+' land cells are not yours':''}
function sniperUpgradeError(side,e,range){if(!e||e.side!==side||e.type!=='sniper'||e.hp<=0)return 'Select your Sniper';if(!Number.isInteger(range)||!Object.hasOwn(SNIPER_PRICES,range)||range<=sniperRange(e))return 'Choose a longer range';const land=sniperLandError(side,e.x,e.y,range);if(land)return land;const price=purchaseCost('sniper',range,e.x,e.y).map((n,k)=>n-purchaseCost('sniper',sniperRange(e),e.x,e.y)[k]);const missing=price.map((n,k)=>Math.max(0,Math.ceil(n-state.money[side][k])));return missing.some(Boolean)?'Need '+missing.map((n,k)=>n?n+' more '+RES[k]:'').filter(Boolean).join(', '):''}
function bankRates(side){const banks=state.entities.filter(e=>e.side===side&&e.type==='bank'&&e.hp>0).sort((a,b)=>a.id-b.id);return new Map(banks.map((e,index)=>[e.id,index<2?3:index<4?2:1]))}

function spawn(side,type,x,y){const t=TYPES[type],e={id:nextId++,side,type,x,y,hp:t.hp,path:[],goal:null,cool:t.attackInterval||0,order:'hold',auto:(side===0||state.pvp)&&['scout','soldier','knight','siege','rider','medic','cannoneer','thief','mage','spawner','woodcutter','miner','warden'].includes(type),supplied:true};if(type==='sniper')e.sniperRange=TYPES.sniper.range;state.entities.push(e);e.hp=upgradeStats(e).hp;const metric=spectatorMetric(side);if(metric)metric.produced[type]=(metric.produced[type]||0)+1;return e}
function walk(x,y){return inside(x,y)&&!state.terrain[idx(x,y)]}
function flood(x,y,r,fn){const sx=Math.floor(x),sy=Math.floor(y),queue=[[sx,sy]],seen=new Set([idx(sx,sy)]);for(let k=0;k<queue.length;k++){const [xx,yy]=queue[k];if(!walk(xx,yy)||Math.hypot(xx+.5-x,yy+.5-y)>r)continue;fn(idx(xx,yy),xx,yy);for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){let a=xx+dx,b=yy+dy,j=idx(a,b);if(inside(a,b)&&!seen.has(j)){seen.add(j);queue.push([a,b])}}}}
function recalculate(){const owner=Array(SIZE).fill(-1),priority=new Int8Array(SIZE),distance=new Float32Array(SIZE).fill(1e9);function claim(e,r,p){flood(e.x,e.y,r,(i,x,y)=>{const d=Math.hypot(x+.5-e.x,y+.5-e.y);if(p>priority[i]||p===priority[i]&&d<distance[i]-.001){priority[i]=p;distance[i]=d;owner[i]=e.side}else if(p===priority[i]&&Math.abs(d-distance[i])<.001&&owner[i]!==e.side)owner[i]=-1})}
 for(const e of state.entities)if(!phased(e))claim(e,upgradeStats(e).claim+(wrathActive()&&e.side===challengeSide()&&e.type==='banner'?2:0),TYPES[e.type].speed?1:2);for(const n of state.sites)if(n.owner>=0)claim({...n,side:n.owner},3,1);
 // War remembers only uncovered land. Active claims still use the normal priority rules.
 if(state.gameMode==='war')for(let i=0;i<SIZE;i++)if(!state.terrain[i]&&priority[i]===0)owner[i]=state.owner[i]??-1;
 if(wrathActive()){
  const castleLand=new Set();
  for(const castle of state.entities.filter(e=>e.side===challengeSide()&&e.type==='castle'&&e.hp>0)){
   flood(castle.x,castle.y,TYPES.castle.claim,i=>castleLand.add(i));
  }
  const soldierLand=new Set();
  for(const soldier of state.entities.filter(e=>e.side===challengeSide()&&e.type==='soldier'&&e.hp>0)){
   flood(soldier.x,soldier.y,TYPES.soldier.claim,i=>soldierLand.add(i));
  }
  for(const key of Object.keys(state.wrathClaims||{})){
   const i=Number(key);
   if(castleLand.has(i)&&soldierLand.has(i)){
    delete state.wrathClaims[key];
    (state.wrathReclaimed||(state.wrathReclaimed={}))[i]=1;
   }
   else if(!state.terrain[i])owner[i]=challengeEnemy();
  }
  for(const key of Object.keys(state.wrathReclaimed||{}))if(!state.terrain[key])owner[key]=challengeSide();
 }
 state.owner=owner;
 for(let s=0;s<2;s++){let vis=Array(SIZE).fill(0);for(const e of state.entities)if(e.side===s)frostVisible(e.x,e.y,sightRange(e),i=>vis[i]=1);for(const n of state.sites)if(n.owner===s)frostVisible(n.x,n.y,7,i=>vis[i]=1);// Mountains bordering visible ground are visible obstacles, not unexplored holes.
 for(let i=0;i<SIZE;i++)if(!frostyActive()&&vis[i]&&!state.terrain[i]){const x=i%N,y=i/N|0;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy;if(inside(a,b)&&state.terrain[idx(a,b)])vis[idx(a,b)]=1}}
 if(wrathActive()&&s===challengeSide()){vis=owner.map(side=>side===s?1:0);const castle=state.entities.find(e=>e.side===s&&e.type==='castle');if(castle)vis[idx(castle.x,castle.y)]=1;state.explored[s].fill(0);state.memory[s]={}}
 state.visible[s]=vis;for(let i=0;i<SIZE;i++)if(vis[i])state.explored[s][i]=1;
 const supply=Array(SIZE).fill(0),q=[];for(const n of [...state.sites.filter(n=>n.owner===s),...state.entities.filter(e=>e.side===s&&e.type==='castle')]){let i=idx(n.x,n.y);if(owner[i]===s&&!supply[i]){supply[i]=1;q.push(i)}}for(let k=0;k<q.length;k++){let i=q[k],x=i%N,y=i/N|0;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,j=idx(a,b);if(inside(a,b)&&owner[j]===s&&!supply[j]){supply[j]=1;q.push(j)}}}state.supply[s]=supply;
 for(const e of state.entities)if(e.side!==s&&vis[idx(e.x,e.y)]&&!TYPES[e.type].speed)state.memory[s][e.id]={...e};for(const id in state.memory[s]){let e=state.memory[s][id];if(vis[idx(e.x,e.y)]&&!state.entities.some(a=>a.id===e.id))delete state.memory[s][id]}}
 for(const e of state.entities)e.supplied=e.type==='castle'||(!e.frostUnsupplied&&!!state.supply[e.side][idx(e.x,e.y)]);}
// A* uses known terrain only. Unknown tiles are explored as the unit advances.
function pathfind(e,g,blocked={}){const roadHeuristic=state.features?.includes(5)?1.25:1,s=idx(e.x,e.y),target=idx(g.x,g.y),open=[s],came=new Int32Array(SIZE).fill(-1),cost=new Float32Array(SIZE).fill(Infinity),closed=new Uint8Array(SIZE);cost[s]=0;let best=s,bestD=Infinity;for(let iter=0;open.length&&iter<12000;iter++){let bi=0,bf=Infinity;for(let k=0;k<open.length;k++){let i=open[k],f=cost[i]+(Math.abs(i%N-Math.floor(g.x))+Math.abs((i/N|0)-Math.floor(g.y)))/roadHeuristic;if(f<bf){bf=f;bi=k}}let i=open.splice(bi,1)[0];if(closed[i])continue;closed[i]=1;let x=i%N,y=i/N|0,d=Math.hypot(x-g.x,y-g.y);if(d<bestD){best=i;bestD=d}if(i===target)break;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){let xx=x+dx,yy=y+dy,j=idx(xx,yy);if(!inside(xx,yy)||closed[j]||blocked[j]||state.explored[e.side][j]&&state.terrain[j])continue;let c=cost[i]+(state.explored[e.side][j]?(state.features?.[j]===1&&!(frostyActive()&&e.side===challengeEnemy())?1/.85:1/terrainMoveFactor(e,j)):1)*(frostyActive()&&e.side===challengeSide()&&state.explored[challengeSide()][j]&&state.snow?.[j]?2:1);if(c<cost[j]){came[j]=i;cost[j]=c;open.push(j)}}}let path=[],i=best;while(i!==s&&i>=0){path.push({x:i%N+.5,y:(i/N|0)+.5});i=came[i]}return path.reverse()}
function placementError(side,type,x,y,range=TYPES.sniper.range){
 const t=TYPES[type];if(!t)return 'Unknown unit or building';if(t.wrathOnly&&(!wrathActive()||side!==challengeSide()))return 'Dawnwarden is available only to the challenged side in Wrath';if(!inside(x,y))return 'Outside the map';
 const i=idx(x,y);if(!walk(x,y))return state.features?.[i]===2?'River blocks this cell — choose land or a bridge':'Mountain blocks this cell — choose open ground';
 if(state.owner[i]!==side)return state.owner[i]>=0?'Enemy territory — capture this cell first':'Unclaimed cell — claim it before deploying';
 if(!t.speed&&state.features?.[i]===6)return 'Marsh cannot support structures — choose firm ground';const price=purchaseCost(type,range,x,y);if(!price)return 'Choose a valid Sniper range';const reasons=[];if(type==='sniper'){const land=sniperLandError(side,x,y,Number(range));if(land)reasons.push(land)}
 if(!t.speed){let outside=0;flood(x,y,t.claim,j=>{if(state.owner[j]!==side)outside++});if(outside)reasons.push('Not enough claimed space: '+outside+' cells in the tower’s claim area are outside your territory');const blocker=state.entities.find(e=>!TYPES[e.type].speed&&dist(e,{x,y})<2);if(blocker)reasons.push('Too close to '+TYPES[blocker.type].name+' — leave at least 2 tiles between building centers')}
 const missing=price.map((n,k)=>({name:['Gold','Wood','Stone','Iron'][k],amount:Math.max(0,Math.ceil(n-state.money[side][k]))})).filter(r=>r.amount>0);if(missing.length)reasons.push('Need '+missing.map(r=>r.amount+' more '+r.name).join(', '));
 if(state.entities.filter(e=>e.side===side).length>=160)reasons.push('Army limit reached: 160 entities');return reasons.join(' · ');
}
function command(side,c){
 const row=spectatorMetric(side),nested=c.kind==='buy'&&c.count!==undefined,before=row&&!nested?state.money[side].slice():null;
 const ok=executeCommand(side,c);
 if(ok&&before){for(let k=0;k<4;k++)row.spent[k]+=Math.max(0,before[k]-state.money[side][k]);
  if(c.kind==='buy')row.purchased[c.type]=(row.purchased[c.type]||0)+1;if(['research','upgradeTower','upgradeSniper'].includes(c.kind))row.upgrades=(row.upgrades||0)+1;
  if(c.kind==='research'||c.kind==='upgradeTower'){const tower=c.kind==='upgradeTower'?state.entities.find(e=>e.id===c.id):null,type=tower?.type||c.type,u=tower?upgradeRecord(tower):state.research?.[side]?.[type];spectatorStatsEvent(side,(TYPES[type]?.name||type)+' upgraded to L'+(u?.level||'?')+(u?.branch?' · '+UPGRADE_PATHS[type][u.branch-1][0]:''))}
 }
 return ok;
}
function executeCommand(side,c){if(c.kind==='buy'&&Number.isFinite(c.x)&&Number.isFinite(c.y))c={...c,x:Math.floor(c.x)+.5,y:Math.floor(c.y)+.5};if(window.FrontierNetwork?.active){window.FrontierNetwork.send(c);return true}if(state.ended||state.spectator&&!state.botActing)return false;if(MANUAL_COMMANDS.includes(c.kind))return manualOrderCommand(side,c);if(c.kind==='research'||c.kind==='upgradeTower')return upgradeCommand(side,c);if(c.kind==='buy'&&c.count!==undefined){
 const count=c.count,type=TYPES[c.type];
 if(!Number.isInteger(count)||count<1||count>100||!type||(!type.speed&&count!==1))return false;
 let purchased=0;
 for(let n=0;n<count;n++){if(!command(side,{...c,count:undefined}))break;purchased++}
 return purchased>0;
 }if(c.kind==='auto'||c.kind==='hold'){for(const e of state.entities)if(e.side===side&&c.ids.includes(e.id)&&TYPES[e.type].speed){clearManualOrder(e);e.auto=c.kind==='auto';e.path=[];e.goal=null;e.order=e.auto?'auto':'hold'}return true}if(c.kind==='move'){if(!Number.isFinite(c.x)||!Number.isFinite(c.y)||c.attackMove!==undefined&&typeof c.attackMove!=='boolean')return false;for(const e of state.entities)if(e.side===side&&c.ids.includes(e.id)&&TYPES[e.type].speed){clearManualOrder(e);e.auto=false;e.attackMove=c.attackMove!==false;e.goal={x:Math.max(.5,Math.min(N-.5,c.x)),y:Math.max(.5,Math.min(N-.5,c.y))};e.path=pathfind(e,e.goal);e.order='move'}return true}
 if(c.kind==='upgradeSniper'){
  const e=state.entities.find(e=>e.id===c.id),range=c.range;if(!Number.isInteger(c.id)||sniperUpgradeError(side,e,range))return false;
  const price=purchaseCost('sniper',range,e.x,e.y).map((n,k)=>n-purchaseCost('sniper',sniperRange(e),e.x,e.y)[k]);price.forEach((n,k)=>state.money[side][k]-=n);e.sniperRange=range;return true;
 }
 if(c.kind==='buy'){const t=TYPES[c.type],range=c.range??TYPES.sniper.range;if(!t||t.wrathOnly&&(!wrathActive()||side!==challengeSide())||t.enemyOnly&&(side===0||state.pvp)||c.type==='sniper'&&!Number.isInteger(range)||placementError(side,c.type,c.x,c.y,range))return false;const price=purchaseCost(c.type,range,c.x,c.y);price.forEach((n,k)=>state.money[side][k]-=n);const e=spawn(side,c.type,c.x,c.y);if(c.type==='sniper')e.sniperRange=range;return true}return false}

function workerSource(e,x,y){const i=idx(x,y);return inside(x,y)&&state.explored[e.side][i]&&(e.type==='woodcutter'?state.features?.[i]===1:state.terrain[i]&&state.features?.[i]!==2)}
function workerGathering(e){if(phased(e)||frostFrozen(e)||e.hp<=0||e.path.length||state.owner[idx(e.x,e.y)]!==e.side)return false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=Math.floor(e.x)+dx,y=Math.floor(e.y)+dy;if(workerSource(e,x,y)&&Math.hypot(x+.5-e.x,y+.5-e.y)<=1.5)return true}return false}
function workerOrder(e,blocked){if(workerGathering(e)){e.path=[];return}if(e.path.length&&!e.path.some(p=>blocked[idx(p.x,p.y)]))return;const choices=[];for(let i=0;i<SIZE;i++){const x=i%N,y=i/N|0;if(!workerSource(e,x,y))continue;for(const [dx,dy]of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy;if(inside(a,b)&&state.explored[e.side][idx(a,b)]&&!state.terrain[idx(a,b)]&&state.owner[idx(a,b)]===e.side&&!state.entities.some(u=>u.id!==e.id&&u.side===e.side&&['woodcutter','miner'].includes(u.type)&&dist(u,{x:a+.5,y:b+.5})<.7))choices.push({x:a+.5,y:b+.5})}}
 choices.sort((a,b)=>dist(e,a)-dist(e,b));for(const target of choices.slice(0,12)){const path=pathfind(e,target,blocked);if(path.length&&dist(path[path.length-1],target)<.8){e.path=path;e.goal=target;return}}e.path=[];e.goal=null;
}
function autoUnits(side=0){
 const units=state.entities.filter(e=>e.side===side&&e.auto&&TYPES[e.type].speed),visible=state.visible[side],explored=state.explored[side],blocked=side===0?(state.autoBlocked||(state.autoBlocked={} )):(state.autoBlockedRed||(state.autoBlockedRed={})),assigned=new Map();
 for(const e of units)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let x=Math.floor(e.x)+dx,y=Math.floor(e.y)+dy;if(inside(x,y)&&state.terrain[idx(x,y)])blocked[idx(x,y)]=true}
 const enemies=state.entities.filter(e=>e.side!==side&&visible[idx(e.x,e.y)]),sites=state.sites.filter(n=>visible[idx(n.x,n.y)]&&n.owner!==side),frontier=[];
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){let i=idx(x,y);if(!explored[i]&&!blocked[i]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>explored[idx(x+dx,y+dy)]))frontier.push({x:x+.5,y:y+.5})}
 for(const e of units){if(e.type==='woodcutter'||e.type==='miner'){workerOrder(e,blocked);continue}
  if(e.type==='medic'||e.type==='spawner'){const target=supportTarget(e,state.entities);if(target&&dist(e,target)>2){e.path=pathfind(e,target,blocked);e.goal={x:target.x,y:target.y};e.order='auto'}else{e.path=[];e.goal=null}continue}
  if(e.type==='thief'){const target=enemies.find(t=>t.type==='castle')||Object.values(state.memory[side]).find(t=>t.type==='castle');if(target){if(dist(e,target)>1.5){e.path=pathfind(e,target,blocked);e.goal={x:target.x,y:target.y};e.order='auto'}else e.path=[];continue}}
  if(e.path.length&&!e.path.some(p=>blocked[idx(p.x,p.y)])){if(e.autoSite)assigned.set(e.autoSite,(assigned.get(e.autoSite)||0)+1);continue}
  const capture=sites.find(n=>dist(e,n)<2.2);if(capture){e.path=[];assigned.set(capture.id,(assigned.get(capture.id)||0)+1);continue}
  let target;if(e.type!=='scout')target=enemies.filter(t=>dist(e,t)<10).sort((a,b)=>dist(e,a)-dist(e,b))[0];
  if(!target&&e.type!=='scout')target=sites.filter(n=>(assigned.get(n.id)||0)<2).sort((a,b)=>dist(e,a)-dist(e,b))[0];
  if(target&&sites.includes(target)){e.autoSite=target.id;assigned.set(target.id,(assigned.get(target.id)||0)+1)}else e.autoSite=null;
  if(!target&&e.type!=='scout')target=enemies.find(t=>t.type==='castle')||Object.values(state.memory[side]).find(t=>t.type==='castle');
  if(!target)target=frontier.filter(p=>!enemies.some(t=>dist(p,t)<attackRange(t)+2)).sort((a,b)=>(dist(e,a)+(side?1:-1)*.35*(a.x+a.y))-(dist(e,b)+(side?1:-1)*.35*(b.x+b.y)))[0];
  if(target){e.path=pathfind(e,target,blocked);e.goal={x:target.x,y:target.y};e.order='auto'}
 }
}
function supportTarget(e,entities){return entities.filter(a=>a.id!==e.id&&a.side===e.side&&a.hp>0&&TYPES[a.type].speed&&TYPES[a.type].dmg>0).sort((a,b)=>{const score=a=>dist(e,a)+(e.type==='medic'?a.hp/upgradeStats(a).hp*8:0);return score(a)-score(b)})[0]}
function chooseTower(own,enemies,money){const count=t=>own.filter(e=>e.type===t).length,units=enemies.filter(e=>TYPES[e.type].speed),choices=[];if(units.some(e=>e.type==='thief')&&count('guard')<2)choices.push('guard');if(units.length>=5&&count('charger')<2)choices.push('charger');if(!units.length&&count('bank')<2&&money[0]>200)choices.push('bank');if(own.filter(e=>!TYPES[e.type].speed&&e.hp<upgradeStats(e).hp*.7).length>=2&&!count('beacon'))choices.push('beacon');if(units.some(e=>TYPES[e.type].range>=4)&&!count('sniper'))choices.push('sniper');if(enemies.some(e=>!TYPES[e.type].speed)&&!count('cannon'))choices.push('cannon');if(count('tower')>0&&!count('wall'))choices.push('wall');choices.push('tower');return choices.find(t=>TYPES[t].cost.every((v,k)=>v<=money[k]))||'tower'}
function rosterPowers(dt){const existing=state.entities.slice(),slow=new Map(),healed=new Set(),drains=[0,0],goldBefore=[state.money[0][0],state.money[1][0]];
 for(const e of existing){if(e.hp<=0||phased(e)||frostFrozen(e))continue;const t=upgradeStats(e),u=upgradeRecord(e);
  if(e.type==='medic'||e.type==='beacon'){
   const clean=e.type==='medic'&&u.level>=4&&u.branch===3;
   const targets=existing.filter(a=>a.id!==e.id&&a.side===e.side&&a.hp>0&&(a.hp<upgradeStats(a).hp||clean&&(a.exposure>0||a.frozen>0))&&!healed.has(a.id)&&dist(e,a)<=attackRange(e)&&(e.type==='medic'?TYPES[a.type].speed:!TYPES[a.type].speed)).sort((a,b)=>a.hp/upgradeStats(a).hp-b.hp/upgradeStats(b).hp);
   for(const a of targets.slice(0,t.healTargets||1)){const amount=(t.healing||6)*dt*(e.type==='beacon'&&!e.supplied?.15:1);if(e.type==='beacon')repairStructure(a,amount,dt);else a.hp=Math.min(upgradeStats(a).hp,a.hp+amount);if(clean){a.exposure=0;a.cold=false;a.frozen=Math.max(0,(a.frozen||0)-dt*(u.level===5?4:2))}healed.add(a.id)}
  }
  if(e.type==='spawner'){if(personalityReserveBroodSlot(e))continue;const brood=broodConfig(e);e.spawnClock=(e.spawnClock||0)+dt;if(e.spawnClock+1e-9>=brood.interval){const children=existing.filter(a=>a.hp>0&&a.spawnedBy===e.id).length;if(children<brood.cap&&state.entities.filter(a=>a.side===e.side).length<160){for(let k=0;k<12;k++){const angle=k*Math.PI/6,x=e.x+Math.cos(angle)*1.3,y=e.y+Math.sin(angle)*1.3;if(walk(x,y)&&state.owner[idx(x,y)]===e.side){const child=spawn(e.side,brood.type,x,y);child.spawnedBy=e.id;const metric=spectatorMetric(e.side);if(metric)metric.brood[brood.type]=(metric.brood[brood.type]||0)+1;child.broodVariant=brood.variant;child.hp=upgradeStats(child).hp;child.auto=true;child.order='auto';e.spawnClock=0;break}}}else e.spawnClock=brood.interval}}
 }
 for(const a of existing){if(a.hp<=0||!TYPES[a.type].speed)continue;let strength=0;for(const e of existing.filter(e=>e.hp>0&&e.side!==a.side&&e.type==='charger'&&state.visible[e.side][idx(a.x,a.y)]&&dist(e,a)<=attackRange(e))){const u=upgradeRecord(e),stats=upgradeStats(e),supplied=e.supplied?1:.15;drains[a.side]+=(stats.drain||2.4)*supplied*dt;if(!(u.level>=4&&u.branch===3))strength=Math.max(strength,(stats.slow||.5)*supplied)}if(strength)slow.set(a.id,1-strength);if(a.slowUntil>state.time)slow.set(a.id,Math.min(slow.get(a.id)||1,a.upgradeSlow||.7));if(a.moveAura)slow.set(a.id,(slow.get(a.id)||1)*(1+a.moveAura))}
 for(const e of existing)if(e.hp>0&&!phased(e)&&e.type==='thief'){const castle=existing.find(a=>a.hp>0&&a.side!==e.side&&a.type==='castle'&&state.visible[e.side][idx(a.x,a.y)]&&dist(e,a)<=attackRange(e));if(castle){let vault=0;for(const bank of existing.filter(a=>a.side===castle.side&&a.type==='bank'&&a.hp>0&&a.supplied&&dist(a,castle)<=9)){const u=upgradeRecord(bank);if(u.level>=4&&u.branch===1)vault=Math.max(vault,u.level===5?.4:.2)}drains[castle.side]+=(upgradeStats(e).theft||6)*dt*(1-vault)}}
 const taken=drains.map((amount,side)=>Math.min(goldBefore[side],amount));for(let side=0;side<2;side++){const metric=spectatorMetric(side);if(metric)metric.stolen+=taken[1-side]}for(let side=0;side<2;side++)state.money[side][0]=goldBefore[side]-taken[side]+taken[1-side];return slow;
}
function incomes(side){const out=[3,0,0,0];for(const e of state.entities)if(e.side===side&&['woodcutter','miner'].includes(e.type)&&workerGathering(e)){if(e.type==='woodcutter')out[1]+=upgradeStats(e).gatherWood||.7;else{out[2]+=upgradeStats(e).gatherStone||.5;out[3]+=upgradeStats(e).gatherIron||.25}}const rates=bankRates(side);for(const e of state.entities)if(e.side===side&&e.type==='bank'&&e.hp>0&&e.supplied){const u=upgradeRecord(e);let rate=rates.get(e.id)||0;if(u.level>=4&&u.branch===3)rate=Math.min(3,rate+(u.level===5?1:.5));if(u.level>=4&&u.branch===2){out[1]+=rate*.25;rate*=.75}out[0]+=rate};for(const n of state.sites)if(n.owner===side)out[n.type]+=n.type===0?2:1.5;return out}
function event(msg){state.events.unshift(msg);state.events=state.events.slice(0,4)}

// Presentation-only events. Damage and reloads still resolve in the original combat step.
function recordCombatVisual(attacker,target){
 const type=TYPES[attacker.type];if(!type.dmg||attackRange(attacker)<2.5)return;
 const kind=attacker.type==='sniper'?'sniper':['cannon','cannoneer','siege','godCannoneer'].includes(attacker.type)?'blast':attacker.type==='mage'?'magic':'arrow';
 const list=state.combatVisuals||(state.combatVisuals=[]);state.visualSerial=(state.visualSerial||0)+1;
 list.push({id:state.visualSerial,at:state.time,side:attacker.side,kind,from:{x:attacker.x,y:attacker.y},to:{x:target.x,y:target.y},radius:type.splash||.55});
 if(list.length>96)list.splice(0,list.length-96);
}

function tick(dt){if(state.ended)return;state.time+=dt;if(state.combatVisuals)state.combatVisuals=state.combatVisuals.filter(effect=>state.time-effect.at<=1.5);wrathTick();upgradeAbilityTick(dt);frostTick(dt);melancholyTick(dt);emberTick(dt);stormTick(dt);waterTick(dt);state.autoClock=(state.autoClock||0)+dt;if(state.autoClock>=1){state.autoClock=0;if(!state.spectator){autoUnits();if(state.pvp)autoUnits(1)}}for(let side=0;side<2;side++){const cfg=botDifficulty(side),isBot=!state.pvp&&(state.spectator||side===1);incomes(side).forEach((v,k)=>{const earned=v*dt*(isBot?(k===0?(cfg.goldIncome??cfg.income):cfg.income):1);state.money[side][k]+=earned;const metric=spectatorMetric(side);if(metric)metric.earned[k]+=earned})}
 manualOrdersTick();const slow=rosterPowers(dt);const all=state.entities,hits=new Map(),frostHits=[],positions=new Map(all.map(e=>[e.id,{x:e.x,y:e.y}])),combatDistance=(a,b)=>Math.max(0,dist(positions.get(a.id),positions.get(b.id))-entityHitPadding(b));for(const e of all){if(e.hp<=0||frostFrozen(e))continue;const t=upgradeStats(e);if(t.storm||t.water||t.frostArmy||t.revolution)continue;e.cool-=dt;let enemies=all.filter(o=>acceptsManualTarget(e,o)&&!phased(e)&&!phased(o)&&o.hp>0&&o.side!==e.side&&state.visible[e.side][idx(o.x,o.y)]&&combatDistance(e,o)<=attackRange(e)&&(e.type!=='sniper'||TYPES[o.type].speed));if(t.dmg&&enemies.length&&!((e.side===1||state.spectator)&&e.botRetreat)){enemies.sort((a,b)=>(e.type==='warden'?Number(b.type==='godEmissary')-Number(a.type==='godEmissary'):0)||(e.type==='sniper'&&upgradeRecord(e).level>=4&&upgradeRecord(e).branch===2?Number(['medic','banner','spawner','woodcutter','miner','thief'].includes(b.type))-Number(['medic','banner','spawner','woodcutter','miner','thief'].includes(a.type)):0)||(e.type==='guard'?Number(b.type==='thief')-Number(a.type==='thief'):0)||(e.type==='siege'||e.type==='cannon'?Number(!!TYPES[a.type].speed)-Number(!!TYPES[b.type].speed):0)||combatDistance(e,a)-combatDistance(e,b));if(e.cool<=0){let o=enemies[0],damage=t.dmg*(t.speed||e.supplied?1:.15);if(e.type==='siege'&&!TYPES[o.type].speed)damage*=2.5;if(TYPES[o.type].speed&&t.unitDamageScale)damage*=t.unitDamageScale;if(e.type==='guard'&&o.type==='thief')damage*=5;if(e.type==='castle'&&o.type==='thief')damage*=2;if(e.type==='sniper'&&combatDistance(e,o)<3)damage*=.25;if(t.contactDps)damage=t.contactDps*dt;if(t.instantKill)damage=o.type==='warden'?upgradeStats(o).hp*.99:o.hp/(upgradeStats(o).damageTaken||1);else damage=damageModifier(e,o,damage);stormHit(e,o);if(o.type==='waterBoss'&&o.waterForm!==2&&t.speed&&attackRange(e)<=1.5)hits.set(e.id,(hits.get(e.id)||0)+80);recordCombatVisual(e,o);hits.set(o.id,(hits.get(o.id)||0)+damage*tristesseHitFactor(e,o));frostHits.push([e,o]);afterUpgradeHit(e,o,hits);const extra=upgradeStats(e).extraTargets||(e.type==='mage'&&upgradeRecord(e).level>=4&&upgradeRecord(e).branch===2?(upgradeRecord(e).level===5?2:1):0);if(extra)for(const other of enemies.filter(a=>a.id!==o.id).slice(0,extra)){hits.set(other.id,(hits.get(other.id)||0)+damage*tristesseHitFactor(e,other));recordCombatVisual(e,other);afterUpgradeHit(e,other,hits)}if(t.splash)for(const neighbor of all)if(neighbor.id!==o.id&&neighbor.hp>0&&neighbor.side!==e.side&&TYPES[neighbor.type].speed&&state.visible[e.side][idx(neighbor.x,neighbor.y)]&&combatDistance(o,neighbor)<=t.splash){hits.set(neighbor.id,(hits.get(neighbor.id)||0)+damage*t.splashScale*tristesseHitFactor(e,neighbor));frostHits.push([e,neighbor])}e.cool=t.contactDps?0:t.attackInterval?e.cool+t.attackInterval:1}}else if(t.speed&&e.path.length){let p=e.path[0];if(!walk(p.x,p.y)){if(['focus','route','move','follow'].includes(e.order)&&!e.auto){(e.orderBlocked||(e.orderBlocked={}))[idx(p.x,p.y)]=true;e.path=e.goal?pathfind(e,e.goal,e.orderBlocked):[];continue}if(!state.pvp&&(e.side===1||state.spectator)){const brain=state.spectator?(state.botStates[e.side]||(state.botStates[e.side]={})):state;(brain.botBlocked||(brain.botBlocked={}))[idx(p.x,p.y)]=true;e.path=[]}else if(e.auto){(e.side===0?(state.autoBlocked||(state.autoBlocked={})):(state.autoBlockedRed||(state.autoBlockedRed={})))[idx(p.x,p.y)]=true;e.path=[]}else e.path=e.goal?pathfind(e,e.goal):[];continue}let d=dist(e,p),step=t.speed*dt*(slow.get(e.id)||1)*(e.shockUntil>state.time?.65:1)*frostMove(e);if(d<=step){e.x=p.x;e.y=p.y;e.path.shift()}else{e.x+=(p.x-e.x)/d*step;e.y+=(p.y-e.y)/d*step}}
 }
 for(const [attacker,target]of frostHits){frostHit(attacker,target);if(TYPES[attacker.type].fire)igniteTarget(target,attacker.side)}
 for(const e of all)applyUpgradeDamage(e,hits.get(e.id)||0,1-e.side);
 for(const n of state.sites){let near=all.filter(e=>e.hp>0&&!phased(e)&&TYPES[e.type].speed&&dist(e,n)<2.2),sides=new Set(near.map(e=>e.side));if(sides.size===1){let s=near[0].side;if(s!==n.owner){if(n.by!==s){n.by=s;n.capture=0}n.capture+=dt*Math.max(...near.map(e=>upgradeStats(e).capture||1));if(n.capture>=3){n.owner=s;n.capture=0;if(s===0){event(['Town','Lumber camp','Quarry','Iron mine'][n.type]+' captured');toast('Resource site secured')}}}else n.capture=0}else n.capture=Math.max(0,n.capture-dt)}
 if(!melancholyCastleDeaths(all)&&!waterCastleDeaths(all)&&!stormCastleDeaths(all)&&!emberCastleDeaths(all))for(const e of all)if(e.hp<=0&&e.type==='castle'){state.ended=true;$('result').textContent=state.spectator?(all.filter(a=>a.type==='castle'&&a.hp>0).length===0?'Draw.':(e.side===1?'Blue':'Red')+' bot wins.'):(e.side===1?'Victory. The frontier is yours.':'Your crown has fallen.');$('resultText').textContent='Campaign time '+formatTime(state.time)+'. Start a new expedition to try another strategy.';$('ending').showModal();if(!state.spectator)try{localStorage.removeItem('frontier-v6')}catch{}}
 recordSpectatorLosses(all);state.entities=all.filter(e=>e.hp>0);updateSpectatorStatistics();if(state.ended&&!state.pvp&&!state.spectator)window.FrontierCrowns?.awardSoloVictory(state);state.worldClock+=dt;state.botClock+=dt;state.saveClock+=dt;if(state.worldClock>=.4){state.worldClock=0;recalculate()}if(state.spectator){for(let side=0;side<2;side++)state.botClocks[side]+=dt;for(const side of state.botOrder++%2?[1,0]:[0,1])if(state.botClocks[side]>botDifficulty(side).interval){state.botClocks[side]=0;bot(side)}}else if(!state.pvp&&state.botClock>botDifficulty().interval){state.botClock=0;bot()}if(state.saveClock>10){state.saveClock=0;save(false)}}
// Shared reverse-BFS routes keep bot planning bounded, without revealing hidden terrain.
function bot(side=1){if(![0,1].includes(side))return;if(state.spectator){state.botActing=true;try{return botPlan(side)}finally{delete state.botActing}}return botPlan(side)}
function makeBotMatch(seed,blue='Hard',red='Brutal',gameMode='classic',options={}){
 const levels=['Easy','Normal','Hard','Brutal','Impossible','God'];if(!levels.includes(blue)||!levels.includes(red)||!['classic','war'].includes(gameMode))throw Error('Choose standard bot difficulties and Classic or War.');
 const stage=options.stage??'standard',challenged=options.challengeSide??0,starting=options.resources??[null,null];
 if(!['standard','Frosty','Wrath','Ember','Storm','Water'].includes(stage)||![0,1].includes(challenged))throw Error('Choose a valid map and challenged bot.');
 if(!Array.isArray(starting)||starting.length!==2||starting.some(v=>v!==null&&!validSpectatorResources(v)))throw Error('Resources must be four whole numbers from 0 to 1000000000 for each bot.');
 makeGame(seed,gameMode,'Normal',options.mapLayout);state.spectator=true;state.spectatorStage=stage;state.botPersonalities=(options.personalities||[null,null]).map((p,side)=>chooseBotPersonality(p,seed,side));state.challengeSide=challenged;state.botDifficulties=[blue,red];state.botStates=[{},{}];state.botClocks=[0,0];state.botOrder=0;state.resourceOverrides=[false,false];state.spectatorEdits=[];
 if(frostyActive()){frostyMap();melancholySetup()}if(emberActive()){emberMap();revolutionSetup()}if(stormActive()){stormMap();stormSetup()}if(waterActive())waterSetup();if(wrathActive())wrathTick();
 for(const side of [0,1])if(starting[side]!==null)setSpectatorResources(side,starting[side]);
 for(const e of state.entities)e.auto=false;recalculate();initSpectatorStatistics();return state;
}
function botPlan(side=1){
 const foe=1-side,brain=state.spectator?(state.botStates[side]||(state.botStates[side]={})):state,difficulty=state.spectator?state.botDifficulties[side]:state.difficulty,directionScore=p=>side===1?p.x+p.y:2*N-p.x-p.y;
 if(emberActive()&&side===challengeEnemy())return;if(frostyActive()&&side===challengeEnemy())return;if(waterActive()&&side===challengeEnemy())return;if(stormActive()&&side===challengeEnemy())return;if(wrathActive()&&(!state.spectator||side===challengeEnemy()))return;const botChoice=botPersonality(side),personality=botChoice?.stockRush?null:botChoice;if(!personality)upgradeBotPurchases(side);
 const godMode=difficulty==='God';
 if(godMode&&!(state.spectator&&state.resourceOverrides?.[side]))state.money[side].fill(1e9);
 const baseCfg=botDifficulty(side),cfg=personality?{...baseCfg,attack:Math.max(4,Math.round(baseCfg.attack*(personality.name==='neutral'&&state.time>=personality.pivotAt&&state.time<personality.pivotAt+45?2.5:personality.attackScale))),reserve:personality.reserve,scouts:2}:{...baseCfg},own=state.entities.filter(e=>e.side===side),base=own.find(e=>e.type==='castle');if(!base)return;
 const sharpHard=(difficulty==='Hard'||botChoice?.stockRush===true)&&difficulty!=='God'&&!personality&&!state.pvp&&!wrathActive()&&!frostyActive()&&!emberActive()&&!stormActive()&&!waterActive()&&(state.sharpHardSides?.[side]??true);
 const advanced=['Hard','Brutal','Impossible','God'].includes(difficulty);
 const army=own.filter(e=>TYPES[e.type].speed&&!TYPES[e.type].storm&&!TYPES[e.type].water),known=state.explored[side],seen=state.visible[side],enemies=state.entities.filter(e=>e.side===foe&&seen[idx(e.x,e.y)]);
 // Learn obstacles only at physical contact. Mountain tiles are never marked explored
 // by the existing visibility rules, so the bot must remember failed approaches itself.
 const blocked=brain.botBlocked||(brain.botBlocked={});for(const e of army)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let x=Math.floor(e.x)+dx,y=Math.floor(e.y)+dy;if(inside(x,y)&&state.terrain[idx(x,y)])blocked[idx(x,y)]=true}
 const castle=enemies.find(e=>e.type==='castle')||Object.values(state.memory[side]).find(e=>e.type==='castle');
 // Remember sites as last observed, rather than reading ownership behind enemy fog.
 const siteMemory=brain.botSiteMemory||(brain.botSiteMemory={});for(const n of state.sites)if(seen[idx(n.x,n.y)]||n.owner===side)siteMemory[n.id]={...n};
 const sites=Object.values(siteMemory).filter(n=>n.owner!==side),fields=new Map(),assigned=new Map();
 const strength=e=>{const t=upgradeStats(e);return e.hp/t.hp*(t.dmg*(e.type==='siege'?1.6:1)+e.hp*.08)*(t.speed||e.supplied?1:.15)};
 const friendlySites=state.sites.filter(n=>n.owner===side),assets=[base,...friendlySites];
 const pressure=p=>enemies.reduce((v,e)=>v+(dist(e,p)<attackRange(e)+5?strength(e):0),0);
 const income=incomes(side),need=income.map((v,k)=>1+Math.max(0,(k===0?150:80)-state.money[side][k])/80+1/(v+1));
 const siteScore=(e,n)=>dist(e,n)/(need[n.type]*(n.owner===foe?1.2:1)*(advanced&&n.type===0?1.8:1))+pressure(n)*1.5;
 function field(target){const key=idx(target.x,target.y);if(fields.has(key))return fields.get(key);const d=new Int16Array(SIZE).fill(-1),queue=new Int32Array(SIZE);let head=0,tail=0;if(!inside(target.x,target.y)||blocked[key]||known[key]&&state.terrain[key])return null;d[key]=0;queue[tail++]=key;while(head<tail){let i=queue[head++],x=i%N,y=i/N|0;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,j=idx(a,b);if(inside(a,b)&&d[j]<0&&!blocked[j]&&!(known[j]&&state.terrain[j])){d[j]=d[i]+1;queue[tail++]=j}}}fields.set(key,d);return d}
 function order(e,target){if(!target)return;const d=field(target);let i=idx(e.x,e.y);if(!d||d[i]<0)return;let path=[];while(d[i]>0&&path.length<SIZE){let x=i%N,y=i/N|0,next=-1;for(const [dx,dy]of (side===1?[[-1,0],[0,-1],[1,0],[0,1]]:[[1,0],[0,1],[-1,0],[0,-1]])){let a=x+dx,b=y+dy,j=idx(a,b);if(inside(a,b)&&d[j]===d[i]-1){next=j;break}}if(next<0)break;i=next;path.push({x:i%N+.5,y:(i/N|0)+.5})}e.goal={x:target.x,y:target.y};e.path=path;e.order='move'}
 const danger=enemies.filter(e=>assets.some(a=>dist(e,a)<(a===base?22:8))).sort((a,b)=>(dist(a,base)<22?-1000:0)+dist(a,base)-(dist(b,base)<22?-1000:0)-dist(b,base));
 // Scouts spread across frontier tiles; prefer progress toward the opposing corner.
 const frontier=[];for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){let i=idx(x,y);if(!known[i]&&!blocked[i]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>known[idx(x+dx,y+dy)]))frontier.push({x:x+.5,y:y+.5})}
 const explorers=army.filter(e=>e.type==='scout').slice(0,cfg.scouts),explorerIds=new Set(explorers.map(e=>e.id));let frontierUsed=[];
 for(const e of explorers){const threat=enemies.find(t=>dist(e,t)<attackRange(t)+4);e.botRetreat=!!threat;if(threat){const d=Math.max(.1,dist(e,threat)),away={x:Math.max(.5,Math.min(N-.5,e.x+(e.x-threat.x)/d*9)),y:Math.max(.5,Math.min(N-.5,e.y+(e.y-threat.y)/d*9))};order(e,!blocked[idx(away.x,away.y)]?away:assets.slice().sort((a,b)=>(dist(e,a)+pressure(a)*3)-(dist(e,b)+pressure(b)*3))[0]);continue}if(e.path.length>2&&!e.path.some(p=>blocked[idx(p.x,p.y)]))continue;let target=frontier.filter(p=>frontierUsed.every(q=>dist(p,q)>12)).sort((a,b)=>(dist(e,a)+.4*directionScore(a)+pressure(a)*3)-(dist(e,b)+.4*directionScore(b)+pressure(b)*3))[0];if(target){frontierUsed.push(target);order(e,target)}}
 if(personality)personalityWorkerOrders(side,own,base,order);
 const force=army.filter(e=>!explorerIds.has(e.id)&&(!personality||!['woodcutter','miner'].includes(e.type)));
 const assault=personalityFinishPlan(side,personality,brain,base,own,enemies,castle);
 const plan=brain.botPlan||(brain.botPlan={attacking:false});
 if(!castle||force.length<Math.ceil(cfg.attack*.55)||personality?.name==='neutral'&&state.time>=personality.pivotAt&&state.time<personality.pivotAt+45)plan.attacking=false;
 let rally=force.length?{x:force.map(e=>e.x).sort((a,b)=>a-b)[force.length>>1],y:force.map(e=>e.y).sort((a,b)=>a-b)[force.length>>1]}:base;
 if(blocked[idx(rally.x,rally.y)]||!known[idx(rally.x,rally.y)])rally=force[0]||base;
 const grouped=force.filter(e=>dist(e,rally)<14).length>=Math.ceil(force.length*.6);
 if(castle&&force.length>=cfg.attack&&grouped)plan.attacking=true;
 const attacking=!!castle&&(plan.attacking||personality?.name==='offensive'&&force.length>=5),assembling=!!castle&&!attacking&&force.length>=cfg.attack;
 const averagePower=force.reduce((v,e)=>v+strength(e),0)/Math.max(1,force.length),defenseCount=danger.length?Math.max(cfg.reserve,Math.ceil(danger.reduce((v,e)=>v+strength(e),0)*1.3/Math.max(1,averagePower))):cfg.reserve;
 const defenders=force.slice().sort((a,b)=>dist(a,danger[0]||base)-dist(b,danger[0]||base)).slice(0,defenseCount);const defending=new Set(defenders.map(e=>e.id));
 for(const e of force){
  if(assault&&personalityAssaultOrder(e,assault,side,base,own,enemies,order))continue;
  if(personality&&e.type==='spawner'){e.botRetreat=false;const rear=personalityRear(base,side);if(dist(e,rear)>1.5)order(e,rear);else e.path=[];continue}
  if(e.type==='medic'||e.type==='spawner'||personality&&e.type==='banner'){e.botRetreat=false;const target=supportTarget(e,army);if(target&&dist(e,target)>2)order(e,target);else e.path=[];continue}
  if(e.type==='thief'&&castle){e.botRetreat=false;order(e,castle);continue}
  if(personality&&e.type==='rider'&&(personality.name==='offensive'||personality.name==='neutral'&&state.time<personality.pivotAt)){const economic=enemies.filter(a=>['bank','woodcutter','miner','spawner'].includes(a.type)).sort((a,b)=>dist(a,e)-dist(b,e))[0],raidTarget=economic||castle;if(raidTarget){order(e,raidTarget);e.order='focus';e.focusTarget=raidTarget.id;e.lastTargetPosition={x:raidTarget.x,y:raidTarget.y};e.attackMove=true;e.auto=false;continue}const raidSite=sites.filter(n=>n.type===0).sort((a,b)=>(dist(e,a)+.6*directionScore(a))-(dist(e,b)+.6*directionScore(b)))[0];if(raidSite){order(e,raidSite);e.attackMove=false;continue}}
  if(personality&&e.type==='siege'&&castle&&force.length>=5&&(personality.name!=='defensive'||attacking)){order(e,castle);e.order='focus';e.focusTarget=castle.id;e.lastTargetPosition={x:castle.x,y:castle.y};e.attackMove=true;e.auto=false;continue}
  const localEnemies=enemies.filter(t=>dist(e,t)<10),localFriends=army.filter(t=>dist(e,t)<10),enemyPower=localEnemies.reduce((v,t)=>v+strength(t),0),friendPower=localFriends.reduce((v,t)=>v+strength(t),0);
  e.botRetreat=e.hp<upgradeStats(e).hp*.35&&enemyPower>friendPower*1.25;
  if(e.botRetreat){order(e,assets.slice().sort((a,b)=>(dist(e,a)+pressure(a)*3)-(dist(e,b)+pressure(b)*3))[0]);continue}
  if(danger.length&&defending.has(e.id)&&(!personality||dist(danger[0],base)<(personality.name==='defensive'?8:14))&&!(personality?.name==='defensive'&&['cannoneer','archer','mage'].includes(e.type))){order(e,danger[0]);continue}
  if(personality?.name==='defensive'&&!attacking&&['cannoneer','archer','mage'].includes(e.type)){const line=own.filter(a=>['wall','tower','cannon'].includes(a.type)&&a.supplied).sort((a,b)=>directionScore(a)-directionScore(b))[0];if(line){const f=side===0?1:-1,p={x:line.x-f*.5,y:line.y-f*.5};e.botRetreat=false;if(walk(p.x,p.y)&&known[idx(p.x,p.y)]){if(dist(e,p)>1)order(e,p);else e.path=[];continue}}}
  if(personality?.name==='defensive'&&!attacking&&['soldier','knight'].includes(e.type)&&force.filter(a=>['soldier','knight'].includes(a.type)).slice(0,3).some(a=>a.id===e.id)){const f=side===0?1:-1,p={x:base.x+f*2,y:base.y+f*2};if(walk(p.x,p.y)&&known[idx(p.x,p.y)]){if(dist(e,p)>1)order(e,p);else e.path=[];continue}}
  if(sharpHard&&attacking&&castle&&['soldier','knight'].includes(e.type)&&dist(e,castle)<10&&dist(e,base)>18&&friendPower>enemyPower*1.5){order(e,castle);e.order='focus';e.focusTarget=castle.id;e.lastTargetPosition={x:castle.x,y:castle.y};e.attackMove=true;e.auto=false;continue}
  const nearby=localEnemies.sort((a,b)=>{const priority=t=>(e.type==='siege'&&!TYPES[t.type].speed?-12:0)+(TYPES[t.type].speed&&t.type==='siege'?-8:0)+t.hp/upgradeStats(t).hp*3+dist(e,t);return priority(a)-priority(b)})[0];
  if(nearby&&(!attacking||nearby.type==='castle'||TYPES[nearby.type].speed)){if(TYPES[e.type].range>=4&&TYPES[nearby.type].range<3){const d=dist(e,nearby),reach=TYPES[e.type].range-.5;if(d<reach&&d>.1){const p={x:nearby.x+(e.x-nearby.x)/d*reach,y:nearby.y+(e.y-nearby.y)/d*reach};if(inside(p.x,p.y)&&!blocked[idx(p.x,p.y)]){e.botRetreat=true;order(e,p);continue}}}order(e,nearby);continue}
  if(assembling&&!defending.has(e.id)){order(e,rally);continue}
  if(attacking&&!defending.has(e.id)){order(e,castle);if(personality&&['siege','rider'].includes(e.type)){e.order='focus';e.focusTarget=castle.id;e.lastTargetPosition={x:castle.x,y:castle.y};e.attackMove=true;e.auto=false}continue}
  // Remain on a capture point until ownership actually changes.
  const capturing=sites.find(n=>dist(e,n)<2.2);if(capturing){assigned.set(capturing.id,(assigned.get(capturing.id)||0)+1);continue}
  const target=sites.filter(n=>(assigned.get(n.id)||0)<2&&pressure(n)<Math.max(20,friendPower)).sort((a,b)=>siteScore(e,a)-siteScore(e,b))[0];
  if(target){assigned.set(target.id,(assigned.get(target.id)||0)+1);order(e,target)}
  else if(!e.path.length){const p=frontier.slice().sort((a,b)=>(dist(e,a)+.3*directionScore(a))-(dist(e,b)+.3*directionScore(b)))[0];if(p)order(e,p)}
 }
 if(personality){personalityProcure(side,personality,cfg,brain,base,army,enemies,assets,castle);return}
 // Expand income with two Banks, then reinforce with Soldiers and Archers.
 const anchors=assets;
 const bankCount=state.entities.filter(e=>e.side===side&&e.type==='bank').length;
 if(!godMode&&army.length>=6&&bankCount<2){
  if(TYPES.bank.cost.every((v,k)=>v<=state.money[side][k])){
   let built=false;
   for(let r=3;r<=8&&!built;r++)for(let j=0;j<16&&!built;j++){
    const angle=j*Math.PI/8;
    const x=base.x+Math.cos(angle)*r*(side===1?1:-1),y=base.y+Math.sin(angle)*r*(side===1?1:-1);if(sharpHard&&enemies.some(e=>upgradeStats(e).dmg>0&&dist(e,{x,y})<attackRange(e)+2))continue;built=command(side,{kind:'buy',type:'bank',x,y});
   }
  }
  // Keep defending and moving while reserving the next Bank's budget.
  return;
 }
 for(let n=0;n<cfg.batch;n++){
  const current=state.entities.filter(e=>e.side===side&&TYPES[e.type].speed);
  if(current.length>=100)break;
  const soldiers=current.filter(e=>e.type==='soldier').length,archers=current.filter(e=>e.type==='archer').length;
  const godRoster=['knight','cannoneer','rider'];
  const needWarden=wrathActive()&&side===challengeSide()&&current.filter(e=>e.type==='warden').length<2,knights=current.filter(e=>e.type==='knight').length,wantKnight=sharpHard&&soldiers+archers>=14&&knights<Math.min(3,Math.floor((soldiers+archers)/14)),wantMedic=sharpHard&&state.time>=120&&soldiers+archers+knights>=18&&current.filter(e=>e.type==='medic').length<Math.min(2,Math.floor((soldiers+archers+knights)/18))&&current.filter(e=>['soldier','archer','knight'].includes(e.type)&&e.hp<upgradeStats(e).hp*.75).length>=2;const preference=needWarden?['warden']:godMode?[godRoster[(brain.godPurchaseCount||0)%godRoster.length]]:wantMedic?['medic','archer','soldier']:wantKnight?['knight','archer','soldier']:archers*3<soldiers*4?['archer','soldier']:['soldier','archer'];
  let bought=false;
  for(const type of preference){
   if(TYPES[type].cost.some((v,k)=>v>state.money[side][k]))continue;
   const target=danger[0]||castle;
   const anchor=anchors.slice().sort((a,b)=>{const score=p=>pressure(p)*4+(target?dist(p,target):directionScore(p));return score(a)-score(b)})[0];
   const forward=current.filter(e=>e.type!=='scout'&&e.hp>upgradeStats(e).hp*.5).sort((a,b)=>dist(a,target||anchor)-dist(b,target||anchor))[0];
   let deploy=forward&&pressure(forward)<current.reduce((v,e)=>v+(dist(e,forward)<8?strength(e):0),0)?forward:anchor;
   const fallbackDeploy=deploy;if(sharpHard&&['archer','medic'].includes(type)){const screen=current.filter(e=>['soldier','knight'].includes(e.type)&&e.hp>upgradeStats(e).hp*.5&&known[idx(e.x,e.y)]).sort((a,b)=>dist(a,target||anchor)-dist(b,target||anchor))[0];if(screen){const aim=target||{x:base.x+(side===0?10:-10),y:base.y+(side===0?10:-10)},d=Math.max(1,dist(screen,aim)),gap=type==='medic'?3.5:2;deploy={x:screen.x-(aim.x-screen.x)/d*gap,y:screen.y-(aim.y-screen.y)/d*gap}}}
   for(let j=0;j<12;j++){const angle=j*2.4,x=deploy.x+Math.cos(angle)*(1+j%3)*(side===1?1:-1),y=deploy.y+Math.sin(angle)*(1+j%3)*(side===1?1:-1);if(sharpHard&&type==='archer'&&enemies.some(e=>TYPES[e.type].speed&&upgradeStats(e).dmg>0&&attackRange(e)<3&&dist(e,{x,y})<attackRange(e)+.75))continue;if(command(side,{kind:'buy',type,x,y})){bought=true;break}}
   if(!bought&&sharpHard&&type==='archer')for(let j=0;j<12;j++){const angle=j*2.4,x=fallbackDeploy.x+Math.cos(angle)*(1+j%3)*(side===1?1:-1),y=fallbackDeploy.y+Math.sin(angle)*(1+j%3)*(side===1?1:-1);if(command(side,{kind:'buy',type,x,y})){bought=true;break}}
   if(bought){if(godMode)brain.godPurchaseCount=(brain.godPurchaseCount||0)+1;break;}
  }
  if(!bought)break;
 }

}
function formatTime(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')}
function save(manual=true){if(state.pvp||state.spectator)return;try{localStorage.setItem('frontier-v6',JSON.stringify({state,nextId,cam}));if(manual)toast('Campaign saved on this browser')}catch{if(manual)toast('Browser storage unavailable')}}
function load(){try{let data=JSON.parse(localStorage.getItem('frontier-v6'));if(!data||data.state.version!==1)return false;const size=data.state.mapSize||Math.sqrt(data.state.terrain.length);if(![50,96,128].includes(size))return false;N=size;SIZE=N*N;drawMini.tmp=null;state=data.state;state.gameMode=state.gameMode==='war'?'war':'classic';nextId=data.nextId;cam=data.cam;recalculate();return true}catch{return false}}
function toast(msg){$('toast').textContent=msg;$('toast').style.opacity=1;toastUntil=performance.now()+2600}

function wrathActive(){return (state?.difficulty==='Wrath'||state?.spectator&&state.spectatorStage==='Wrath')&&!state.pvp}
function wrathTick(){
 if(!wrathActive())return;
 const castle=state.entities.find(e=>e.side===challengeSide()&&e.type==='castle');
 const base=state.entities.find(e=>e.side===challengeEnemy()&&e.type==='castle');
 if(!castle||!base)return;
 const wrath=state.wrath||(state.wrath={wave:0,nextAt:10+rng(state.seed^971)()*5,timingVersion:2});
 if(!(state.spectator&&state.resourceOverrides?.[challengeSide()]))state.money[challengeSide()].fill(1e9);
 if(!wrath.timingVersion){wrath.nextAt=Math.min(wrath.nextAt,state.time+10);wrath.timingVersion=2}
 wrathGuards(wrath,base);
 wrathPlague(wrath);
 const troops=state.entities.filter(e=>e.side===challengeEnemy()&&e.hp>0&&TYPES[e.type].divine);
 if(state.time>=wrath.nextAt){
  const random=rng(state.seed+wrath.wave*7919+163);
  const type=['godEmissary','godSoldier','godKnight'][wrath.wave%3];
  const escorts=type==='godKnight'?['godCannoneer',...(wrath.wave===2||random()<.5?['godArcher']:[])]:[];
  const count=type==='godSoldier'?30:1;
  const emissaries=troops.filter(e=>e.type==='godEmissary');
  const anchor=emissaries.sort((a,b)=>dist(a,castle)-dist(b,castle))[0]||base;
  const cells=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(walk(x,y)&&dist({x:x+.5,y:y+.5},anchor)<5)cells.push({x:x+.5,y:y+.5});
  if(cells.length&&state.entities.filter(e=>e.side===challengeEnemy()).length+count+escorts.length<=160){
cells.sort((a,b)=>dist(a,anchor)-dist(b,anchor));
   let formation=type==='godSoldier'?[]:[cells[0]];
   if(type==='godSoldier'){
    const origins=[];
    for(let y=0;y<=N-6;y++)for(let x=0;x<=N-5;x++)origins.push({x,y});
    origins.sort((a,b)=>dist({x:a.x+2.5,y:a.y+3},anchor)-dist({x:b.x+2.5,y:b.y+3},anchor));
    for(const origin of origins){
     const grid=[];
     for(let row=0;row<6;row++)for(let column=0;column<5;column++){
      const x=origin.x+column+.5,y=origin.y+row+.5;
      if(walk(x,y)&&!state.entities.some(e=>e.hp>0&&Math.floor(e.x)===Math.floor(x)&&Math.floor(e.y)===Math.floor(y)))grid.push({x,y});
     }
     if(grid.length===30){formation=grid;break}
    }
   }
   if(formation.length===count){
    for(const cell of formation)spawn(challengeEnemy(),type,cell.x,cell.y);
    for(const escort of escorts){const cell=formation[0];spawn(challengeEnemy(),escort,cell.x,cell.y)}
    event(type==='godSoldier'?'Thirty Soldiers of the God enter the darkness.':TYPES[type].name+' enters the darkness.');
   }
  }
  wrath.wave++;wrath.nextAt=state.time+8+random()*4;
 }
 const distance=new Int16Array(SIZE).fill(-1),queue=[idx(castle.x,castle.y)];
 distance[queue[0]]=0;
 for(let n=0;n<queue.length;n++){const i=queue[n],x=i%N,y=i/N|0;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,j=idx(a,b);if(walk(a,b)&&distance[j]<0){distance[j]=distance[i]+1;queue.push(j)}}}
 for(const unit of state.entities.filter(e=>e.side===challengeEnemy()&&e.hp>0&&TYPES[e.type].divine&&e.type!=='godGuard')){
  if(unit.type==='godEmissary'){
   const claims=state.wrathClaims||(state.wrathClaims={});
   flood(unit.x,unit.y,TYPES[unit.type].claim,i=>{claims[i]=1;if(state.wrathReclaimed)delete state.wrathReclaimed[i]});
  }
  if(unit.type==='godEmissary'){
   const decoy=state.entities.filter(e=>e.side===challengeSide()&&TYPES[e.type].speed>0&&e.hp>0&&dist(unit,e)<=8).sort((a,b)=>dist(unit,a)-dist(unit,b)||a.id-b.id)[0];
   if(decoy){
    unit.wrathLured=true;
    if(dist(unit,decoy)<=TYPES.godEmissary.range){unit.path=[];unit.goal={x:decoy.x,y:decoy.y};continue}
    if(!unit.path.length||state.time>=(unit.wrathLureAt||0)){unit.goal={x:decoy.x,y:decoy.y};unit.path=pathfind(unit,unit.goal);unit.wrathLureAt=state.time+.5}
    continue;
   }
   if(unit.wrathLured){unit.path=[];unit.wrathLured=false}
  }
  if(unit.path.length)continue;
  let i=idx(unit.x,unit.y);const path=[];
  while(distance[i]>0){const x=i%N,y=i/N|0;let next=-1;for(const [dx,dy]of [[-1,0],[0,-1],[1,0],[0,1]]){const a=x+dx,b=y+dy,j=idx(a,b);if(inside(a,b)&&distance[j]===distance[i]-1){next=j;break}}if(next<0)break;i=next;path.push({x:i%N+.5,y:(i/N|0)+.5})}
  unit.path=path;unit.goal={x:castle.x,y:castle.y};unit.order='move';
 }
}


function wrathGuards(wrath,base){
 const offsets=[[-3,-3],[-3,3],[3,-3],[3,3]];
 const respawns=wrath.guardRespawns||(wrath.guardRespawns={});
 offsets.forEach(([dx,dy],slot)=>{
  const home={x:base.x+dx,y:base.y+dy};
  let guard=state.entities.find(e=>e.type==='godGuard'&&e.side===challengeEnemy()&&e.guardSlot===slot&&e.hp>0);
  if(!guard){
   if(respawns[slot]===undefined)respawns[slot]=wrath.guardsInitialized?state.time+3:state.time;
   if(state.time<respawns[slot]||!walk(home.x,home.y))return;
   guard=spawn(challengeEnemy(),'godGuard',home.x,home.y);guard.guardSlot=slot;delete respawns[slot];
  }
  const target=state.entities.filter(e=>e.side===challengeSide()&&e.hp>0&&dist(e,guard)<=5).sort((a,b)=>dist(a,guard)-dist(b,guard))[0];
  const destination=target||home;
  if(!target&&dist(guard,home)<.2){guard.path=[];guard.goal=null;return}
  if(state.time>=(guard.guardOrderAt||0)){
   guard.goal={x:destination.x,y:destination.y};guard.path=pathfind(guard,guard.goal);guard.guardOrderAt=state.time+.5;
  }
 });
 wrath.guardsInitialized=true;
}
function wrathPlague(wrath){
 const second=Math.floor(state.time);
 if(wrath.plagueSecond===undefined)wrath.plagueSecond=second;
 while(wrath.plagueSecond<second){
  wrath.plagueSecond++;
  const random=rng(state.seed+wrath.plagueSecond*104729+701);
  const soldiers=state.entities.filter(e=>e.side===challengeSide()&&e.hp>0&&TYPES[e.type].speed>0).sort((a,b)=>a.id-b.id);
  const infected=soldiers.filter(()=>random()<.01);
  const affected=new Set();
  for(const source of infected)for(const soldier of soldiers)if(dist(source,soldier)<=5)affected.add(soldier);
  for(const soldier of affected)soldier.hp=Math.max(0,soldier.hp-upgradeStats(soldier).hp*.34);
  if(infected.length)event('Plague strikes your units within five tiles of an outbreak.');
 }
}

// Melancholy Winter: all gameplay timing uses 100 BPM simulation time.
const TRISTESSE_BEAT=60/100;
Object.assign(TYPES,{
 frostWolf:{name:'Frost Wolf',mark:'W',icon:'◇',frostArmy:true,enemyOnly:true,hp:65,dmg:12,speed:5,range:1.3,vision:10,claim:2,cost:[0,0,0,0]},
 iceSentinel:{name:'Icebound Sentinel',mark:'S',icon:'⬡',frostArmy:true,enemyOnly:true,hp:240,dmg:20,speed:1.1,range:1.4,vision:9,claim:3,cost:[0,0,0,0]},
 rimeweaver:{name:'Rimeweaver',mark:'R',icon:'✧',frostArmy:true,enemyOnly:true,hp:70,dmg:16,speed:2,range:6,vision:10,claim:2,cost:[0,0,0,0]},
 snowWraith:{name:'Snowveil Wraith',mark:'V',icon:'♧',frostArmy:true,enemyOnly:true,hp:80,dmg:8,speed:3,range:3,vision:9,claim:2,cost:[0,0,0,0]},
 glacierBreaker:{name:'Glacier Breaker',mark:'G',icon:'▲',frostArmy:true,enemyOnly:true,hp:320,dmg:35,speed:.8,range:6,vision:10,claim:3,cost:[0,0,0,0]},
 thawlessKeeper:{name:'Thawless Keeper',mark:'K',icon:'✥',frostArmy:true,enemyOnly:true,hp:90,dmg:0,speed:1.8,range:3,vision:9,claim:2,cost:[0,0,0,0]},
 tristesse:{name:'Tristesse',mark:'T',icon:'❄',frostArmy:true,enemyOnly:true,hp:7000,dmg:0,speed:1,range:8,vision:12,claim:3,cost:[0,0,0,0]}
});
function melancholyMap(){if(!frostyActive())return;if(!state.melancholy)state.melancholy={wave:0,nextWave:30,bossAt:210,bossSpawned:false,bossDefeated:false,warnings:[],shots:[],patches:[],effects:[]};return state.melancholy}
function melancholySpawn(type,count=1,source=null){const side=source?.side??challengeEnemy(),castle=source||state.entities.find(e=>e.side===side&&e.type==='castle')||{x:side?N-8.5:8.5,y:side?N-8.5:8.5};let first;for(let i=0;i<count&&state.entities.length<500;i++){let p;for(let radius=2;radius<=7&&!p;radius++)for(let k=0;k<16&&!p;k++){const a=(k+i*5)*Math.PI/8,x=castle.x+Math.cos(a)*radius,y=castle.y+Math.sin(a)*radius;if(walk(x,y))p={x,y}}if(!p)continue;const e=spawn(side,type,p.x,p.y);e.auto=false;e.coldOrigin=state.time;e.coldProcessed=-1;if(source)e.coldSummoner=source.id;first||=e}return first}
function melancholySetup(){const m=melancholyMap();if(!m||m.armyVersion)return;m.armyVersion=1;state.entities=state.entities.filter(e=>e.side!==challengeEnemy()||e.type==='castle'||TYPES[e.type].frostArmy);melancholySpawn('iceSentinel',2);melancholySpawn('rimeweaver');event('Melancholy Winter · the frost army awakens.')}
function coldDamageThreshold(e){if(!frostyActive()||e.type!=='tristesse'||e.hp>0||e.coldForm===2)return;e.coldForm=2;e.hp=TYPES.tristesse.hp;e.coldReformStart=state.time;e.coldReformUntil=state.time+3;e.phaseUntil=e.coldReformUntil;e.coldOrigin=e.coldReformUntil;e.coldProcessed=-1;e.coldSummons=0;e.path=[];event('TRISTESSE · the quiet shell shatters.');toast('Tristesse · Shattered Sorrow')}
function coldProjectile(e,target,damage){state.melancholy.shots.push({x:e.x,y:e.y,side:e.side,target:target.id,source:e.id,type:e.type,damage,at:state.time,until:state.time+2})}
function coldShotTick(dt){const m=state.melancholy;for(const p of m.shots){const target=state.entities.find(e=>e.id===p.target&&e.hp>0&&!phased(e));if(!target){p.until=0;continue}const d=dist(p,target),step=26*dt;if(d<=step+.2+entityHitPadding(target)){applyUpgradeDamage(target,p.damage*tristesseRangedArmor(target));frostHit({side:p.side,type:p.type},target);p.until=0;m.effects.push({x:target.x,y:target.y,at:state.time,until:state.time+.3})}else{p.x+=(target.x-p.x)/d*step;p.y+=(target.y-p.y)/d*step}}m.shots=m.shots.filter(p=>p.until>state.time)}
function coldWalk(e,target,stop,dt){if(!target||dist(e,target)<=stop)return;if(e.type==='tristesse'&&e.coldForm===2&&((state.time-(e.coldOrigin??state.time))/(TRISTESSE_BEAT/2)%16+16)%16<4)return;let node=target;if(!walk(target.x,target.y)||!walk(e.x+(target.x-e.x)/(dist(e,target)||1)*Math.min(.5,dist(e,target)),e.y+(target.y-e.y)/(dist(e,target)||1)*Math.min(.5,dist(e,target)))||!walk((e.x+target.x)/2,(e.y+target.y)/2)){if(state.time>=(e.coldRepath||0)||!e.path?.length){e.coldRepath=state.time+1;e.path=pathfind(e,target)}node=e.path?.[0];if(!node)return}const d=dist(e,node),speed=e.type==='tristesse'?(e.coldForm===2?1.8:1):TYPES[e.type].speed,step=Math.min(speed*dt,d);if(d){const x=e.x+(node.x-e.x)/d*step,y=e.y+(node.y-e.y)/d*step;if(walk(x,y)){e.x=x;e.y=y;if(node!==target&&dist(e,node)<.05)e.path.shift()}}}
function tristesseRangedArmor(e){if(e.type!=='tristesse')return 1;const elapsed=state.time-(e.coldOrigin??state.time),phase=((elapsed%(8*TRISTESSE_BEAT))+8*TRISTESSE_BEAT)%(8*TRISTESSE_BEAT);return e.coldForm===2&&elapsed>=0&&phase<2*TRISTESSE_BEAT-1e-8?.1:.5}
function tristesseHitFactor(source,target){return source.type==='ashLancer'?1:(!source.type||attackRange(source)>1.5)?tristesseRangedArmor(target):1}
function tristesseAttack(e,enemies,dt){const m=state.melancholy,second=e.coldForm===2,origin=(e.coldOrigin??=state.time),quantum=TRISTESSE_BEAT/2,current=Math.floor((state.time-origin+1e-8)/quantum);e.hp=Math.min(upgradeStats(e).hp,e.hp+(second?30:12)*dt);
 for(const o of state.entities)if(o.hp>0&&o.side!==e.side&&!phased(o)){const d=dist(e,o);if(d>5)continue;const inner=d<=3;applyUpgradeDamage(o,(second?(inner?36:16.2):(inner?18:7.2))*dt);if(TYPES[o.type].speed){const factor=inner?.3:second?.45:.6;o.tristesseSlow=Math.min(o.tristesseSlowUntil>state.time?o.tristesseSlow:1,factor);o.tristesseSlowUntil=state.time+.15;o.exposure=Math.min(60,(o.exposure||0)+(inner?6:2)*dt*(1-(o.coldShield||0)))}}
 for(let k=(e.coldProcessed??-1)+1;k<=current;k++){const half=k%(second?16:8);e.coldHalf=half;if(second){if(half>=4){const target=enemies.find(o=>o.hp>0&&!phased(o)&&dist(e,o)<=8);if(target)coldProjectile(e,target,100)}if(half===15){e.coldSummons=(e.coldSummons||0)+1;if(!state.melancholy.disableSummons&&e.coldSummons%2===0){const living=state.entities.filter(o=>o.hp>0&&o.coldSummoner===e.id).length,types=['frostWolf','frostWolf',e.coldSummons%6===0?'rimeweaver':'iceSentinel'];for(const type of types.slice(0,Math.max(0,12-living)))melancholySpawn(type,1,e)}}}else if(half===6){const target=enemies.find(o=>o.hp>0&&dist(e,o)<=8);if(target)m.warnings.push({kind:'needle',source:e.id,side:e.side,target:target.id,x:target.x,y:target.y,at:origin+(k+2)*quantum,until:origin+(k+2)*quantum+.3})}}
 e.coldProcessed=current;
}
function melancholyTick(dt){if(!frostyActive())return;melancholySetup();const m=state.melancholy,now=state.time;m.effects=m.effects.filter(p=>p.until>now);m.patches=m.patches.filter(p=>p.until>now);coldShotTick(dt);
 if(!m.bossDefeated&&now>=m.nextWave){m.wave++;m.nextWave=now+24;melancholySpawn('frostWolf',Math.min(5,2+Math.floor(m.wave/3)));melancholySpawn('iceSentinel');if(m.wave>=2)melancholySpawn('rimeweaver');if(m.wave>=3&&m.wave%2)melancholySpawn('snowWraith');if(m.wave>=4&&m.wave%2===0)melancholySpawn('glacierBreaker');if(m.wave>=3&&m.wave%3===0)melancholySpawn('thawlessKeeper');event('Melancholy Winter · wave '+m.wave)}
 if(!m.bossSpawned&&now>=m.bossAt){const e=melancholySpawn('tristesse');if(e){m.bossSpawned=true;event('TRISTESSE · 100 BPM');toast('Tristesse has arrived.')}}
 for(const w of m.warnings){if(w.done||now<w.at)continue;w.done=true;const source=state.entities.find(e=>e.id===w.source&&e.hp>0&&!phased(e)),target=state.entities.find(e=>e.id===w.target&&e.hp>0&&!phased(e));if(source&&target&&dist(source,target)<=TYPES[source.type].range){coldProjectile(source,target,w.kind==='needle'?150:!TYPES[target.type].speed?100:35)}}m.warnings=m.warnings.filter(w=>w.until>now);
 for(const o of state.entities)if(o.hp>0&&!TYPES[o.type].frostArmy&&!phased(o)&&m.patches.some(p=>p.side!==o.side&&dist(p,o)<=1.5)){applyUpgradeDamage(o,5*dt);if(TYPES[o.type].speed){o.tristesseSlow=.65;o.tristesseSlowUntil=now+.15}}
 const healing=new Map(),mobs=state.entities.filter(e=>TYPES[e.type].frostArmy&&e.hp>0&&!phased(e));for(const e of mobs){const t=TYPES[e.type],boss=e.type==='tristesse',visible=state.visible[e.side],enemies=state.entities.filter(o=>o.hp>0&&o.side!==e.side&&!phased(o)&&visible[idx(o.x,o.y)]&&dist(e,o)<=14);enemies.sort((a,b)=>((e.type==='frostWolf'&&['woodcutter','miner','archer','medic'].includes(a.type)?-6:0)+(e.type==='glacierBreaker'&&!TYPES[a.type].speed?-5:0)+dist(e,a))-((e.type==='frostWolf'&&['woodcutter','miner','archer','medic'].includes(b.type)?-6:0)+(e.type==='glacierBreaker'&&!TYPES[b.type].speed?-5:0)+dist(e,b))||a.id-b.id);const target=enemies[0];
 if(e.type==='thawlessKeeper'){const allies=mobs.filter(o=>o.side===e.side&&o.id!==e.id&&o.type!=='tristesse'&&o.hp<upgradeStats(o).hp&&dist(e,o)<=3).sort((a,b)=>a.hp/upgradeStats(a).hp-b.hp/upgradeStats(b).hp||a.id-b.id).slice(0,3);e.coldHealTargets=allies.map(o=>o.id);for(const o of allies)healing.set(o.id,6*dt)}
 const escort=e.type==='thawlessKeeper'?mobs.find(o=>o.side===e.side&&o.type!=='thawlessKeeper'&&o.type!=='tristesse'):null,goal=target||escort||state.entities.find(o=>o.type==='castle'&&o.side!==e.side);coldWalk(e,goal,target?(boss?4:e.type==='rimeweaver'?5:e.type==='glacierBreaker'?5:1):escort?2:1,dt);
 if(boss){tristesseAttack(e,enemies,dt);continue}if(!target||dist(e,target)>t.range||now<(e.coldAttackAt||0))continue;const beats=e.type==='rimeweaver'?4:e.type==='glacierBreaker'?8:2;e.coldAttackAt=now+beats*TRISTESSE_BEAT;
 if(e.type==='rimeweaver')coldProjectile(e,target,16);else if(e.type==='glacierBreaker')m.warnings.push({kind:'breaker',source:e.id,side:e.side,target:target.id,x:target.x,y:target.y,at:now+TRISTESSE_BEAT,until:now+TRISTESSE_BEAT+.3});else if(t.dmg){applyUpgradeDamage(target,t.dmg);frostHit(e,target);m.effects.push({x:target.x,y:target.y,at:now,until:now+.25});if(e.type==='snowWraith')m.patches.push({x:target.x,y:target.y,side:e.side,until:now+5})}}
 for(const [id,hp]of healing){const e=state.entities.find(o=>o.id===id);if(e?.hp>0&&!phased(e))e.hp=Math.min(upgradeStats(e).hp,e.hp+hp)}
}
function melancholyCastleDeaths(all){if(!frostyActive())return false;const m=melancholyMap(),side=challengeSide(),own=all.find(e=>e.type==='castle'&&e.side===side&&e.hp>0),enemy=all.find(e=>e.type==='castle'&&e.side!==side&&e.hp>0);if(all.some(e=>e.type==='tristesse'&&e.coldForm===2&&e.hp<=0))m.bossDefeated=true;if(!enemy&&!m.bossSpawned)m.bossAt=Math.min(m.bossAt,state.time+10);if(!own||!enemy&&m.bossDefeated){state.ended=true;m.completed=!!own;$('result').textContent=state.spectator?((own?side:1-side)===0?'Blue':'Red')+' bot wins.':own?'Victory. The winter falls silent.':'Your crown has fallen.';$('resultText').textContent='Campaign time '+formatTime(state.time)+'. '+(own?'Tristesse and the opposing castle were defeated.':'Tristesse’s winter claimed your crown.');$('ending').showModal();if(!state.spectator)try{localStorage.removeItem('frontier-v6')}catch{}}return true}
function drawFrostArmy(e,p,z){const boss=e.type==='tristesse',second=e.coldForm===2,reform=Math.max(0,(e.coldReformUntil||0)-state.time),pulse=.5+.5*Math.sin(state.time/TRISTESSE_BEAT*Math.PI*2);ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle='#bbdce9';ctx.fillStyle='#467789';ctx.lineWidth=Math.max(1,z*.06);const poly=points=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*z,y*z):ctx.moveTo(x*z,y*z));ctx.closePath();ctx.fill();ctx.stroke()};
 if(boss){const scale=second?1.3:1;ctx.save();ctx.scale(scale,scale);if(reform)ctx.rotate(Math.sin(state.time*35)*.05);ctx.fillStyle=second?'#2b435f':'#688d9f';poly([[0,-1.2],[.5,-.4],[.65,.6],[.25,.9],[0,.65],[-.25,.9],[-.65,.6],[-.5,-.4]]);ctx.fillStyle='#d7eef2';poly([[0,-.75],[.17,-.25],[0,.12],[-.17,-.25]]);ctx.strokeStyle='#effbff';ctx.beginPath();ctx.moveTo(-z*.22,-z*.1);ctx.lineTo(-z*.07,-z*.06);ctx.moveTo(z*.22,-z*.1);ctx.lineTo(z*.07,-z*.06);ctx.stroke();ctx.strokeStyle='#b1c8efaa';ctx.beginPath();ctx.moveTo(-z*.17,z*.05);ctx.lineTo(-z*.17,z*.38);ctx.moveTo(z*.17,z*.05);ctx.lineTo(z*.17,z*.38);ctx.stroke();
 if(second||reform){for(let i=0;i<7;i++){const a=i*Math.PI*2/7+state.time*.2,r=z*(.95+(reform?Math.sin((3-reform)/3*Math.PI)*1.2:0));ctx.save();ctx.translate(Math.cos(a)*r,Math.sin(a)*r);ctx.rotate(a);ctx.fillStyle='#9ebde8';poly([[0,-.2],[.1,0],[0,.25],[-.07,0]]);ctx.restore()}ctx.strokeStyle='#e3edff';ctx.beginPath();ctx.moveTo(-z*.45,-z*.2);ctx.lineTo(z*.1,z*.15);ctx.lineTo(-z*.1,z*.5);ctx.moveTo(z*.1,z*.15);ctx.lineTo(z*.5,z*.35);ctx.stroke()}
 ctx.restore();if(second&&!reform){const half=((state.time-(e.coldOrigin||0))/(TRISTESSE_BEAT/2)%16+16)%16,count=half<4?Math.floor(half/4*12):Math.max(0,12-Math.floor(half-4)-1);for(let i=0;i<count;i++){const a=i*Math.PI/6+state.time*.4;ctx.save();ctx.translate(Math.cos(a)*z*1.9,Math.sin(a)*z*1.9);ctx.rotate(a+Math.PI/2);ctx.fillStyle='#dcefff';poly([[0,-.18],[.075,0],[0,.18],[-.075,0]]);ctx.restore()}}ctx.fillStyle='#e3edf7';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText(reform?'SHATTERED SORROW':second?'TRISTESSE · II':'TRISTESSE · I',0,-z*2.5);
 }else if(e.type==='frostWolf'){ctx.fillStyle='#92b9ca';poly([[-.65,.15],[-.35,-.1],[.1,-.08],[.37,-.4],[.5,-.14],[.75,-.05],[.45,.12],[.3,.4],[.18,.15],[-.3,.2],[-.45,.45],[-.48,.15]]);ctx.fillStyle='#f2fdff';ctx.fillRect(z*.4,-z*.2,z*.07,z*.05)}
 else if(e.type==='iceSentinel'){ctx.fillStyle='#577f94';poly([[-.45,-.5],[.15,-.7],[.5,-.3],[.4,.45],[0,.65],[-.5,.25]]);ctx.fillStyle='#b4d7e7';poly([[-.48,-.12],[-.1,-.25],[.05,.1],[-.18,.5],[-.5,.22]]);ctx.fillStyle='#f0fbff';ctx.fillRect(z*.05,-z*.4,z*.2,z*.06)}
 else if(e.type==='rimeweaver'){poly([[0,-.65],[.22,-.25],[.35,.55],[-.35,.55],[-.2,-.2]]);ctx.beginPath();ctx.moveTo(z*.45,z*.5);ctx.lineTo(z*.45,-z*.5);ctx.stroke();ctx.fillStyle='#d7f4ff';poly([[.45,-.75],[.56,-.5],[.45,-.28],[.34,-.5]])}
 else if(e.type==='snowWraith'){ctx.globalAlpha*=.75;ctx.fillStyle='#96b9d8';poly([[0,-.7],[.3,-.35],[.45,.5],[.2,.3],[0,.65],[-.2,.3],[-.45,.5],[-.3,-.35]]);ctx.strokeStyle='#e6f7ff';ctx.beginPath();ctx.arc(0,-z*.15,z*.12,Math.PI,Math.PI*2);ctx.stroke()}
 else if(e.type==='glacierBreaker'){ctx.fillStyle='#648ba5';poly([[-.7,.35],[-.5,-.3],[-.2,-.65],[.05,-.3],[.35,-.8],[.6,-.1],[.75,.45],[.05,.65]]);ctx.strokeStyle='#d8f3ff';ctx.beginPath();ctx.moveTo(-z*.2,-z*.5);ctx.lineTo(0,z*.3);ctx.lineTo(z*.35,-z*.6);ctx.stroke()}
 else{ctx.fillStyle='#6e8fba';poly([[0,-.65],[.3,-.2],[.3,.5],[-.3,.5],[-.3,-.2]]);ctx.strokeStyle='#d6f5ec';ctx.beginPath();ctx.arc(0,-z*.15,z*.45,Math.PI*.1,Math.PI*.9);ctx.stroke();ctx.fillStyle='#c2efed';poly([[0,-.1],[.12,.1],[0,.3],[-.12,.1]])}
 const width=z*(boss?2:1);ctx.globalAlpha=1;ctx.fillStyle='#172633';ctx.fillRect(-width/2,z*(boss?2:.75),width,3);ctx.fillStyle=e.side===0?'#a8dfe5':'#dfb2cf';ctx.fillRect(-width/2,z*(boss?2:.75),width*Math.max(0,e.hp/upgradeStats(e).hp),3);ctx.restore();}
function melancholyDraw(){if(!frostyActive()||!state.melancholy)return;const m=state.melancholy,vis=spectatorObservation().vis,seen=e=>inside(e.x,e.y)&&vis[idx(e.x,e.y)];ctx.save();for(const e of state.entities)if(e.type==='tristesse'&&e.hp>0&&!phased(e)&&seen(e)){const p=screen(e.x,e.y);for(const r of [5,3]){ctx.strokeStyle=r===3?'#bbd8f288':'#a4c5df44';ctx.fillStyle=r===3?'#a3caef09':'#a3caef05';ctx.lineWidth=r===3?1.5:1;ctx.beginPath();ctx.arc(p.x,p.y,r*cam.z,0,Math.PI*2);ctx.fill();ctx.stroke()}}
 for(const w of m.warnings)if(!w.done&&seen(w)){const p=screen(w.x,w.y);ctx.strokeStyle='#e1f2ff';ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(p.x,p.y,cam.z*.55,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}for(const p of m.shots)if(seen(p)){const q=screen(p.x,p.y);ctx.fillStyle='#f0f9ff';ctx.strokeStyle='#81afd8';ctx.beginPath();ctx.moveTo(q.x,q.y-5);ctx.lineTo(q.x+2,q.y);ctx.lineTo(q.x,q.y+5);ctx.lineTo(q.x-2,q.y);ctx.closePath();ctx.fill();ctx.stroke()}for(const p of m.patches)if(seen(p)){const q=screen(p.x,p.y);ctx.strokeStyle='#abcbe366';ctx.beginPath();ctx.arc(q.x,q.y,cam.z*1.5,0,Math.PI*2);ctx.stroke()}for(const e of state.entities)if(e.type==='thawlessKeeper'&&seen(e))for(const id of e.coldHealTargets||[]){const t=state.entities.find(o=>o.id===id);if(t&&seen(t)){const a=screen(e.x,e.y),b=screen(t.x,t.y);ctx.strokeStyle='#c3e7de66';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}ctx.restore()}


// Revolutionary Etude-inspired rhythm, 160 BPM; no music recording is bundled.
const REVOLUTION_BEAT=60/160;
Object.assign(TYPES,{
 cinderHound:{name:'Cinder Hound',mark:'H',icon:'♨',revolution:true,enemyOnly:true,lavaImmune:true,hp:80,dmg:14,speed:4.5,range:1.3,vision:10,claim:2,cost:[0,0,0,0]},
 ashLancer:{name:'Ash Lancer',mark:'L',icon:'♜',revolution:true,enemyOnly:true,lavaImmune:true,hp:140,dmg:26,speed:2.5,range:2.2,vision:9,claim:3,cost:[0,0,0,0]},
 magmaSlinger:{name:'Magma Slinger',mark:'M',icon:'◉',revolution:true,enemyOnly:true,lavaImmune:true,hp:70,dmg:24,speed:2,range:6,vision:10,claim:2,cost:[0,0,0,0]},
 basaltBulwark:{name:'Basalt Bulwark',mark:'B',icon:'⬢',revolution:true,enemyOnly:true,lavaImmune:true,hp:380,dmg:16,damageTaken:.55,speed:.75,range:1.4,vision:9,claim:3,cost:[0,0,0,0]},
 pyreCantor:{name:'Pyre Cantor',mark:'P',icon:'♧',revolution:true,enemyOnly:true,lavaImmune:true,hp:100,dmg:0,speed:1.6,range:4,vision:10,claim:2,cost:[0,0,0,0]}
});
function revolutionSpawn(type,side=challengeEnemy()){const c=state.entities.find(e=>e.type==='castle'&&e.side===side);if(!c)return;for(let r=2;r<=7;r++)for(let k=0;k<16;k++){const a=k*Math.PI/8,x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;if(walk(x,y)){const e=spawn(side,type,x,y);e.auto=false;e.goal={x:side?8.5:N-8.5,y:side?8.5:N-8.5};e.path=pathfind(e,e.goal);return e}}}
function revolutionSetup(){if(!emberActive())return;emberMap();const s=state.ember;if(s.revolutionVersion)return;s.revolutionVersion=1;state.entities=state.entities.filter(e=>e.side!==challengeEnemy()||e.type==='castle'||TYPES[e.type].revolution||['emberling','ashWarden','lavaLord'].includes(e.type));revolutionSpawn('emberling');revolutionSpawn('emberling');revolutionSpawn('magmaSlinger');event('The Last Ember · Revolutionary rhythm · 160 BPM')}
function revolutionWaveType(wave,n,count){if(n===count)return 'ashWarden';const roster=['emberling','cinderHound'];if(wave>=2)roster.push('ashLancer','magmaSlinger');if(wave>=3)roster.push('pyreCantor');if(wave>=4)roster.push('basaltBulwark');return roster[n%roster.length]}
function revolutionFinalRoster(){return [...Array(12).fill('emberling'),...Array(4).fill('ashWarden'),...Array(4).fill('cinderHound'),...Array(3).fill('ashLancer'),...Array(3).fill('magmaSlinger'),'basaltBulwark','pyreCantor','lavaLord']}
function revolutionTick(dt){if(!emberActive())return;revolutionSetup();const s=state.ember,now=state.time;s.revolutionShots||=[];s.revolutionEffects||=[];s.revolutionEffects=s.revolutionEffects.filter(p=>p.until>now);
 for(const p of s.revolutionShots){const target=state.entities.find(e=>e.id===p.target&&e.hp>0&&!phased(e));if(!target){p.until=0;continue}const d=dist(p,target),step=15*dt;if(d<=step+.25+entityHitPadding(target)){fireHit(p,target,24);for(const e of state.entities)if(e.hp>0&&e.id!==target.id&&e.side!==p.side&&TYPES[e.type].speed&&dist(e,target)<=.9)fireHit(p,e,10);s.revolutionEffects.push({x:target.x,y:target.y,at:now,until:now+.4});p.until=0}else{p.x+=(target.x-p.x)/d*step;p.y+=(target.y-p.y)/d*step}}s.revolutionShots=s.revolutionShots.filter(p=>p.until>now);
 const healing=new Map(),mobs=state.entities.filter(e=>e.hp>0&&TYPES[e.type].revolution&&!phased(e));for(const e of mobs){const t=TYPES[e.type],enemies=state.entities.filter(o=>o.hp>0&&o.side!==e.side&&!phased(o)&&state.visible[e.side][idx(o.x,o.y)]&&dist(e,o)<=12);enemies.sort((a,b)=>((e.type==='cinderHound'&&['woodcutter','miner','medic','archer'].includes(a.type)?-5:0)+dist(e,a))-((e.type==='cinderHound'&&['woodcutter','miner','medic','archer'].includes(b.type)?-5:0)+dist(e,b))||a.id-b.id);const target=enemies[0];
 if(e.type==='pyreCantor'){const allies=state.entities.filter(o=>o.side===e.side&&o.hp>0&&!phased(o)&&(TYPES[o.type].revolution||['emberling','ashWarden'].includes(o.type))&&o.id!==e.id&&o.hp<upgradeStats(o).hp&&dist(e,o)<=4).sort((a,b)=>a.hp/upgradeStats(a).hp-b.hp/upgradeStats(b).hp||a.id-b.id).slice(0,3);e.revolutionHealTargets=allies.map(o=>o.id);for(const a of allies)healing.set(a.id,6*dt)}
 const escort=e.type==='pyreCantor'?state.entities.find(o=>o.side===e.side&&o.hp>0&&['basaltBulwark','ashWarden','ashLancer'].includes(o.type)):null,goal=target||escort||state.entities.find(o=>o.side!==e.side&&o.type==='castle');coldWalk(e,goal,target?(e.type==='magmaSlinger'?5:e.type==='pyreCantor'?4:Math.max(1,t.range-.2)):escort?2:1,dt);
 if(!target||!t.dmg||dist(e,target)>t.range||now<(e.revolutionAttackAt||0))continue;const beats=e.type==='basaltBulwark'?8:e.type==='cinderHound'?2:4,interval=beats*REVOLUTION_BEAT;e.revolutionAttackAt=(Math.floor((now+1e-8)/interval)+1)*interval;
 if(e.type==='magmaSlinger')s.revolutionShots.push({x:e.x,y:e.y,side:e.side,target:target.id,until:now+2});else{fireHit(e,target,t.dmg*(e.type==='ashLancer'&&!TYPES[target.type].speed?2:1));recordCombatVisual(e,target);s.revolutionEffects.push({x:target.x,y:target.y,at:now,until:now+.25})}}
 for(const [id,hp]of healing){const e=state.entities.find(o=>o.id===id);if(e?.hp>0&&!phased(e))e.hp=Math.min(upgradeStats(e).hp,e.hp+hp)}
}
function drawRevolutionMob(e,p,z){ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle='#e59b65';ctx.fillStyle='#493c3e';ctx.lineWidth=Math.max(1,z*.06);const poly=a=>{ctx.beginPath();a.forEach(([x,y],i)=>i?ctx.lineTo(x*z,y*z):ctx.moveTo(x*z,y*z));ctx.closePath();ctx.fill();ctx.stroke()};
 if(e.type==='cinderHound'){poly([[-.65,.2],[-.4,-.13],[.05,-.05],[.35,-.43],[.46,-.15],[.75,-.04],[.35,.23],[.18,.42],[.1,.14],[-.3,.23],[-.43,.47],[-.48,.2]]);ctx.fillStyle='#ffba59';poly([[-.35,-.1],[-.22,-.45],[-.1,-.15],[0,-.4],[.12,-.06]])}
 else if(e.type==='ashLancer'){poly([[0,-.6],[.27,-.3],[.3,.45],[-.3,.45],[-.25,-.2]]);ctx.strokeStyle='#f6bb7f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-z*.15,z*.4);ctx.lineTo(z*.65,-z*.7);ctx.stroke();ctx.fillStyle='#ffb356';poly([[.65,-.85],[.76,-.55],[.51,-.61]])}
 else if(e.type==='magmaSlinger'){poly([[-.4,-.05],[-.15,-.6],[.2,-.5],[.4,.4],[-.3,.5]]);ctx.fillStyle='#ff8b45';ctx.beginPath();ctx.arc(z*.35,-z*.05,z*.2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe3a0';ctx.beginPath();ctx.arc(z*.35,-z*.05,z*.08,0,Math.PI*2);ctx.fill()}
 else if(e.type==='basaltBulwark'){poly([[-.6,-.4],[-.1,-.75],[.5,-.4],[.65,.35],[0,.7],[-.65,.35]]);ctx.fillStyle='#2c3039';poly([[-.6,-.08],[-.15,-.3],[.1,0],[-.15,.55],[-.58,.4]]);ctx.strokeStyle='#ff9a58';ctx.beginPath();ctx.moveTo(-z*.1,-z*.6);ctx.lineTo(z*.2,-z*.1);ctx.lineTo(0,z*.4);ctx.stroke()}
 else{poly([[0,-.65],[.22,-.25],[.4,.5],[-.4,.5],[-.22,-.25]]);ctx.strokeStyle='#edb46c';ctx.beginPath();ctx.arc(0,-z*.15,z*.45,Math.PI,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffd887';poly([[0,-.05],[.15,.18],[0,.35],[-.15,.18]])}
 ctx.fillStyle='#ffdb9c';ctx.fillRect(-z*.1,-z*.25,z*.14,z*.05);ctx.fillStyle='#19201e';ctx.fillRect(-z*.5,z*.75,z,3);ctx.fillStyle=e.side===0?'#a6dfe0':'#e49a71';ctx.fillRect(-z*.5,z*.75,z*Math.max(0,e.hp/upgradeStats(e).hp),3);ctx.restore()}
function revolutionDraw(){if(!emberActive()||!state.ember)return;const vis=spectatorObservation().vis;ctx.save();for(const p of state.ember.revolutionShots||[])if(inside(p.x,p.y)&&vis[idx(p.x,p.y)]){const q=screen(p.x,p.y);ctx.fillStyle='#ffbd6f';ctx.beginPath();ctx.arc(q.x,q.y,Math.max(2,cam.z*.12),0,Math.PI*2);ctx.fill()}for(const p of state.ember.revolutionEffects||[])if(inside(p.x,p.y)&&vis[idx(p.x,p.y)]){const q=screen(p.x,p.y),progress=(state.time-p.at)/(p.until-p.at);ctx.strokeStyle='#ffb36f88';ctx.beginPath();ctx.arc(q.x,q.y,cam.z*(.15+progress*.65),0,Math.PI*2);ctx.stroke()}for(const e of state.entities)if(e.type==='pyreCantor'&&vis[idx(e.x,e.y)])for(const id of e.revolutionHealTargets||[]){const t=state.entities.find(o=>o.id===id);if(t&&vis[idx(t.x,t.y)]){const a=screen(e.x,e.y),b=screen(t.x,t.y);ctx.strokeStyle='#f7c17a66';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}ctx.restore()}

// The 16-beat gameplay phrase adapts the etude's sustained melody; not a score transcription.
const REVOLUTIONARY_NOTES=[{beat:0,length:2},{beat:4,length:2.25},{beat:8,length:2},{beat:12,length:4}];
for(const type of ['lavaLord','emberling','ashWarden','cinderHound','ashLancer','magmaSlinger','basaltBulwark'])TYPES[type].fire=true;
function igniteTarget(target,side){if(target.hp<=0||phased(target))return;const active=target.burnUntil>state.time;target.burnSince=active?(target.burnSince??state.time):state.time;target.burnUntil=state.time+3;target.burnDps=10;target.burnSide=side}
function fireHit(source,target,damage){if(!target||target.hp<=0||phased(target))return;applyUpgradeDamage(target,damage*tristesseHitFactor(source,target));igniteTarget(target,source.side)}
function revolutionaryThreshold(e){if(e.type!=='lavaLord'||e.hp>0||e.revolutionaryForm===2)return;e.revolutionaryVersion=1;e.revolutionaryForm=2;e.hp=8000;e.revolutionaryReformUntil=state.time+3;e.phaseUntil=e.revolutionaryReformUntil;e.revolutionaryOrigin=e.revolutionaryReformUntil;e.revolutionaryBeat=-1;e.bossWindupUntil=e.revolutionaryReformUntil;e.path=[];e.orderRepathAt=e.revolutionaryReformUntil;event('REVOLUTIONARY · the furnace breaks open. Phase II.');toast('Revolutionary · Phase II')}
function revolutionaryPool(boss,target,at,duration,radius,permanent=false){const s=state.ember;s.bossLava.push({x:Math.floor(target.x)+.5,y:Math.floor(target.y)+.5,side:boss.side,source:boss.id,created:state.time,at,until:permanent?undefined:at+duration,radius,permanent});}
function revolutionaryOnLava(e){if(e.revolutionaryForm===2)return true;const s=state.ember,now=state.time;return (s.bossLava||[]).some(p=>now>=p.at&&(p.permanent||p.until===undefined||now<p.until)&&dist(e,p)<=(p.radius||1.25))||(s.warnings||[]).some(p=>now>=p.at&&now<p.until&&dist(e,p)<=(p.radius||2.25))}
function revolutionaryTick(dt){if(!emberActive())return;const s=state.ember,now=state.time;s.bossLava||=[];s.revolutionaryShots||=[];s.bossLava=s.bossLava.filter(p=>p.permanent||p.until===undefined||now<p.until);
 for(const e of state.entities){if(e.hp<=0||phased(e))continue;for(const p of s.bossLava)if(e.side!==p.side&&now>=p.at&&dist(e,p)<=(p.radius||1.25)){applyUpgradeDamage(e,1e9);break}}
 for(const p of s.revolutionaryShots){let target=state.entities.find(e=>e.id===p.target&&e.hp>0&&!phased(e));if(!target){target=state.entities.filter(e=>e.hp>0&&e.side!==p.side&&!phased(e)&&state.visible[p.side][idx(e.x,e.y)]&&dist(p,e)<=7-p.travel).sort((a,b)=>dist(p,a)-dist(p,b)||a.id-b.id)[0];if(!target){p.until=0;continue}p.target=target.id}const d=dist(p,target),step=20*dt;p.travel+=step;if(d<=step+.2+entityHitPadding(target)){fireHit(p,target,15);p.until=0}else{p.x+=(target.x-p.x)/d*step;p.y+=(target.y-p.y)/d*step}}s.revolutionaryShots=s.revolutionaryShots.filter(p=>p.until>now&&p.travel<=8);
 for(const boss of state.entities.filter(e=>e.type==='lavaLord'&&e.hp>0&&!phased(e))){if(!boss.revolutionaryVersion){boss.revolutionaryVersion=1;boss.revolutionaryForm||=1;boss.hp=Math.min(boss.hp,upgradeStats(boss).hp);boss.revolutionaryOrigin=now;boss.revolutionaryBeat=-1;delete boss.bossShotAt}
 if(revolutionaryOnLava(boss))boss.hp=Math.min(upgradeStats(boss).hp,boss.hp+10*dt);
 if(boss.revolutionaryForm===2)for(const e of state.entities)if(e.hp>0&&e.side!==boss.side&&!phased(e)&&dist(e,boss)<=3)applyUpgradeDamage(e,1e9);
 const origin=boss.revolutionaryOrigin??now,current=Math.floor((now-origin+1e-8)/REVOLUTION_BEAT);for(let k=(boss.revolutionaryBeat??-1)+1;k<=current;k++){const step=k%16,at=origin+k*REVOLUTION_BEAT;boss.revolutionaryStep=step;const enemies=state.entities.filter(e=>e.hp>0&&e.side!==boss.side&&!phased(e)&&dist(e,boss)<=7&&state.visible[boss.side][idx(e.x,e.y)]).sort((a,b)=>dist(a,boss)-dist(b,boss)||a.id-b.id),target=enemies[0];if(target)s.revolutionaryShots.push({x:boss.x,y:boss.y,side:boss.side,target:target.id,travel:0,until:now+1});const note=REVOLUTIONARY_NOTES.find(n=>n.beat===step);if(note&&target)revolutionaryPool(boss,target,at+REVOLUTION_BEAT,note.length*REVOLUTION_BEAT,1.25);
 if(step===12){boss.bossWindupUntil=at+4*REVOLUTION_BEAT;const declaration=enemies.sort((a,b)=>Number(b.type==='castle')-Number(a.type==='castle')||dist(a,boss)-dist(b,boss))[0];if(declaration){revolutionaryPool(boss,declaration,at+4*REVOLUTION_BEAT,0,3,true);event('FINAL DECLARATION · permanent lava in four beats.')}}}boss.revolutionaryBeat=current;
 }
}
function drawRevolutionary(e,p,z){ctx.save();const second=e.revolutionaryForm===2,reform=e.revolutionaryReformUntil>state.time,pulse=.5+.5*Math.sin(state.time/REVOLUTION_BEAT*Math.PI*2);ctx.translate(p.x,p.y);ctx.fillStyle='#ff6d2522';ctx.beginPath();ctx.arc(0,0,z*(.75+pulse*.15),0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d9774c';ctx.fillStyle=second?'#231f2b':'#393039';ctx.lineWidth=Math.max(1,z*.035);ctx.beginPath();for(const [i,[x,y]]of [[0,-.95],[.26,-.55],[.47,-.1],[.38,.65],[.12,.45],[0,.8],[-.12,.45],[-.38,.65],[-.47,-.1],[-.26,-.55]].entries())i?ctx.lineTo(x*z,y*z):ctx.moveTo(x*z,y*z);ctx.closePath();ctx.fill();ctx.stroke();
 for(const side of [-1,1]){ctx.fillStyle=second?'#ff9d5844':'#cb53363d';ctx.beginPath();ctx.moveTo(side*z*.2,-z*.45);ctx.lineTo(side*z*(.85+(second?.1:0)),z*.6);ctx.lineTo(side*z*.35,z*.3);ctx.fill();ctx.strokeStyle='#f68a53';ctx.beginPath();ctx.moveTo(side*z*.25,-z*.25);ctx.lineTo(side*z*.55,z*.1);ctx.lineTo(side*z*.42,z*.4);ctx.stroke()}
 ctx.fillStyle='#ffb55f';ctx.beginPath();ctx.moveTo(0,-z*.38);ctx.lineTo(z*.13,0);ctx.lineTo(0,z*.32);ctx.lineTo(-z*.13,0);ctx.closePath();ctx.fill();ctx.fillStyle='#fff0b4';ctx.beginPath();ctx.arc(0,-z*.02,z*(.055+pulse*.025),0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe1a0';ctx.fillRect(-z*.18,-z*.56,z*.12,z*.035);ctx.fillRect(z*.06,-z*.56,z*.12,z*.035);
 if(second||reform){ctx.strokeStyle='#ffb97c';for(let i=0;i<7;i++){const a=i*Math.PI*2/7+state.time*.4,r=z*(reform?1.2:.8);ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.4,Math.sin(a)*r*.4);ctx.lineTo(Math.cos(a+.15)*r,Math.sin(a+.15)*r);ctx.stroke()}}ctx.fillStyle='#ffe4bf';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText(reform?'REVOLUTIONARY · REFORMING':'REVOLUTIONARY · '+(second?'II':'I'),0,-z*1.25);ctx.fillStyle='#231d22';ctx.fillRect(-z*.65,z*.9,z*1.3,4);ctx.fillStyle='#e79066';ctx.fillRect(-z*.65,z*.9,z*1.3*Math.max(0,e.hp/upgradeStats(e).hp),4);ctx.restore()}
function revolutionaryDraw(){const obs=spectatorObservation();ctx.save();if(emberActive()){for(const e of state.entities)if(e.type==='lavaLord'&&e.revolutionaryForm===2&&e.hp>0&&!phased(e)&&obs.vis[idx(e.x,e.y)]){const p=screen(e.x,e.y);ctx.fillStyle='#f25c241b';ctx.strokeStyle='#ff8b55dd';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,3*cam.z,0,Math.PI*2);ctx.fill();ctx.stroke()}for(const p of state.ember.revolutionaryShots||[])if(inside(p.x,p.y)&&obs.vis[idx(p.x,p.y)]){const q=screen(p.x,p.y);ctx.fillStyle='#ff9c51';ctx.beginPath();ctx.arc(q.x,q.y,Math.max(2,cam.z*.1),0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe3a6';ctx.beginPath();ctx.arc(q.x,q.y,Math.max(1,cam.z*.045),0,Math.PI*2);ctx.fill()}}
 for(const e of state.entities)if(e.hp>0&&e.burnUntil>state.time&&obs.vis[idx(e.x,e.y)]){const p=screen(e.x,e.y),z=cam.z;ctx.strokeStyle='#f6a25daa';ctx.fillStyle='#ff8d3c';ctx.beginPath();ctx.arc(p.x,p.y,z*.52,0,Math.PI*2);ctx.stroke();const y=p.y-z*(.75+.07*Math.sin(state.time*12+e.id));ctx.beginPath();ctx.moveTo(p.x,y-z*.25);ctx.quadraticCurveTo(p.x+z*.2,y+z*.1,p.x,y+z*.12);ctx.quadraticCurveTo(p.x-z*.2,y+z*.1,p.x,y-z*.25);ctx.fill()}ctx.restore()}


// Read-only match accounting. Never used by the bot's decision-making.
function spectatorMetric(side){return (state?.spectator||state?.soloStatistics)&&!state.pvp&&state.matchStatistics?.sides?.[side]||null}
function spectatorStatsEvent(side,text){const stats=state.matchStatistics;if(!stats||!spectatorMetric(side))return;stats.events.push({at:state.time,side,text});if(stats.events.length>64)stats.events.shift()}
function initSpectatorStatistics(allowSolo=false){
 if((!state.spectator&&!allowSolo)||state.pvp)return;if(allowSolo&&!state.spectator)state.soloStatistics=true;
 state.matchStatistics={version:1,startedAt:state.time,sides:[0,1].map(side=>({earned:[0,0,0,0],spent:[0,0,0,0],stolen:0,upgrades:0,purchased:{},produced:{},brood:{},lost:{},damageDealt:0,damageTaken:0,castleDamageDealt:0,peakEntities:state.entities.filter(e=>e.side===side&&e.hp>0).length,phase:null})),events:[]};
}
function recordSpectatorDamage(target,before,sourceSide){
 const row=spectatorMetric(target.side);if(!row)return;
 const damage=Math.max(0,Math.min(Math.max(0,before),before-target.hp));if(!Number.isFinite(damage)||!damage)return;
 row.damageTaken+=damage;
 if([0,1].includes(sourceSide)&&sourceSide!==target.side){const source=spectatorMetric(sourceSide);source.damageDealt+=damage;if(target.type==='castle')source.castleDamageDealt+=damage}
}
function recordSpectatorLosses(entities){if(!state.matchStatistics||(!state.spectator&&!state.soloStatistics)||state.pvp)return;for(const e of entities)if(e.hp<=0){const row=spectatorMetric(e.side);row.lost[e.type]=(row.lost[e.type]||0)+1}}
function updateSpectatorStatistics(){
 if(!state.matchStatistics||(!state.spectator&&!state.soloStatistics)||state.pvp)return;
 for(const side of [0,1]){const row=spectatorMetric(side),alive=state.entities.filter(e=>e.side===side&&e.hp>0);row.peakEntities=Math.max(row.peakEntities,alive.length);const campaign=(state.spectator?state.botStates?.[side]:side===1?state:null)?.personalityCampaign;
  if(campaign?.phase&&campaign.phase!==row.phase){row.phase=campaign.phase;spectatorStatsEvent(side,({hold:'Building / holding',assemble:'Assembling the Carrier march',push:'Carrier march advancing',recover:'Withdrawing to recover'})[campaign.phase]||campaign.phase)}
 }
}
function spectatorPlanSummary(side){
 const c=state.botStates?.[side]?.personalityCampaign,own=state.entities.filter(e=>e.side===side&&e.hp>0),count=type=>own.filter(e=>e.type===type).length;
 if(state.ended)return {title:'Match finished',detail:'Final statistics',checks:[]};
 if(state.spectatorStage!=='standard')return {title:side===challengeEnemy()?'Stage army / wave controller':'Fighting the exclusive stage',detail:'Stage rules replace the ordinary opponent strategy.',checks:[]};
 if(!c){const attacking=state.botStates?.[side]?.botPlan?.attacking;return {title:attacking?'Attacking':'Exploring / gathering an army',detail:(state.botPersonalities?.[side]||'Standard')+' strategy',checks:[]}}
 const number=n=>Math.max(0,Math.round(n)),research=type=>state.research?.[side]?.[type]?.level||1,checks=[];
 checks.push(['Banks',count('bank'),15],['Carriers',count('spawner'),20],['Knight research',research('knight'),5],['Carrier research',research('spawner'),5]);
 for(const type of ['cannoneer','medic'])if(count(type))checks.push([TYPES[type].name+' research',research(type),5]);
 const reserve=(c.reserve||[4800,1600,1000,1200]).map((n,k)=>({name:RES[k],have:Math.floor(state.money[side][k]),need:n}));
 const phase=({hold:'Building / holding',assemble:'Assembling',push:'Marching',recover:'Recovering'})[c.phase]||'Building / holding';
 return {title:phase,detail:c.reason||'Preparing the economy and army',checks,reserve,attempt:c.attempt||0,carriers:own.filter(e=>c.carrierIds?.includes(e.id)).length,escorts:own.filter(e=>c.escortIds?.includes(e.id)).length,homeGuards:own.filter(e=>c.homeIds?.includes(e.id)&&['assemble','push','recover'].includes(c.phase)).length,missingSupport:(c.neededSupport||[]).map(r=>({name:TYPES[r.type].name,missing:number(r.missing)}))};
}


// Standard-map bot styles. Difficulty still controls income and planning cadence.
const BOT_PERSONALITY_NAMES=['offensive','defensive'];
const BOT_PERSONALITY_DEFAULTS={
 offensive:{stockRush:true},
 defensive:{"name":"defensive","core":["cannoneer","spawner"],"weights":{"soldier":5.35,"archer":5.38,"knight":5.66,"siege":2.34,"rider":1.1,"medic":2.48,"cannoneer":58.35,"thief":3.37,"mage":1.83,"spawner":32.3,"banner":2.41,"scout":0.3},"attackScale":1.4392683961661532,"reserve":4,"pivotAt":162,"bankGoal":10,"woodGoal":10,"minerGoal":5,"towerGoal":7,"towerAt":29,"towers":["wall","cannon","beacon","cannon","wall"],"carrierAt":106,"carrierGoal":20,"branches":{"soldier":2,"scout":3,"banner":1,"archer":2,"knight":3,"siege":1,"rider":3,"medic":1,"cannoneer":3,"thief":2,"mage":1,"spawner":3,"woodcutter":1,"miner":1,"tower":2,"wall":2,"cannon":2,"guard":3,"charger":3,"bank":3,"sniper":3,"beacon":1},"scoutSupport":false,"broodResearchLevel":4,"carrierSwarm":true,"efficientSwarm":true,"adaptiveDefense":true},
};
function botPersonality(side){if(state.pvp||state.spectator&&state.spectatorStage!=='standard'||!['Easy','Normal','Hard','Brutal','Impossible','God'].includes(state.spectator?state.botDifficulties[side]:state.difficulty))return null;const name=state.botPersonalities?.[side];return BOT_PERSONALITY_NAMES.includes(name)?{name,...(state.botPersonalityConfigs?.[side]||BOT_PERSONALITY_DEFAULTS[name])}:null}
function chooseBotPersonality(value,seed,side=1){return value==='random'?BOT_PERSONALITY_NAMES[((seed+side*17)>>>0)%BOT_PERSONALITY_NAMES.length]:BOT_PERSONALITY_NAMES.includes(value)?value:null}
function personalityWorkerOrders(side,own,base,order){
 const workers=own.filter(e=>['woodcutter','miner'].includes(e.type)),known=state.explored[side],f=side===0?1:-1;
 const threats=state.entities.filter(e=>e.side!==side&&e.hp>0&&state.visible[side][idx(e.x,e.y)]&&upgradeStats(e).dmg>0);
 const danger=p=>threats.some(e=>dist(e,p)<attackRange(e)+3);
 const options={woodcutter:[],miner:[]},unsafe={};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const point={x:x+.5,y:y+.5};if(!known[idx(x,y)]||state.owner[idx(x,y)]!==side||!walk(x,y)||danger(point)){unsafe[idx(x,y)]=true;continue}
  for(const type of ['woodcutter','miner'])if([[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>inside(x+dx,y+dy)&&workerSource({side,type},x+dx,y+dy)))options[type].push(point);
 }
 const score=p=>dist(base,p)+f*(p.x+p.y-base.x-base.y)*.65;
 for(const type of Object.keys(options))options[type].sort((a,b)=>score(a)-score(b));
 for(const e of workers){
  if(workerGathering(e)&&!danger(e)){e.path=[];continue}
  let found=false;for(const target of options[e.type].slice(0,24)){order(e,target);if(e.path.some(p=>unsafe[idx(p.x,p.y)])){e.path=pathfind(e,target,unsafe);e.goal=target;e.order='move'}if(dist(e,target)<.5||e.path.length&&dist(e.path[e.path.length-1],target)<.5){found=true;break}}
  if(!found&&danger(e)){order(e,personalityRear(base,side));e.botRetreat=true}
  else if(!found){e.path=[];e.goal=null}
 }
}
function personalityRear(base,side){const f=side===0?1:-1,point={x:base.x-f*3,y:base.y-f*3};return walk(point.x,point.y)&&state.owner[idx(point.x,point.y)]===side?point:base}
function personalityWorkerDeployments(side,type,base){
 const threats=state.entities.filter(e=>e.side!==side&&e.hp>0&&state.visible[side][idx(e.x,e.y)]&&upgradeStats(e).dmg>0),cells=[],f=side===0?1:-1;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=idx(x,y),point={x:x+.5,y:y+.5};
  if(!state.explored[side][i]||state.owner[i]!==side||!walk(x,y)||threats.some(e=>dist(e,point)<attackRange(e)+3))continue;
  let source=false;for(let dy=-1;dy<=1&&!source;dy++)for(let dx=-1;dx<=1;dx++)if(workerSource({side,type},x+dx,y+dy)){source=true;break}
  if(source)cells.push(point);
 }
 return cells.sort((a,b)=>(dist(a,base)+f*(a.x+a.y-base.x-base.y)*.65)-(dist(b,base)+f*(b.x+b.y-base.x-base.y)*.65));
}
function personalityRecoverEconomy(side,p,brain,base,combat,enemies,buy){
 if(p.name!=='defensive'||p.economyRecovery===false||state.time<90||combat<3)return false;
 const money=state.money[side],income=incomes(side),own=state.entities.filter(e=>e.side===side&&e.hp>0);
 const urgent=base.hp<upgradeStats(base).hp*.5&&enemies.some(e=>e.hp>0&&upgradeStats(e).dmg>0&&state.visible[side][idx(e.x,e.y)]&&dist(e,base)<=attackRange(e)+1);
 if(urgent||money[0]<160||state.time<(brain.personalityRecoveryAt||0))return false;
 const needsWood=money[1]<160&&income[1]<2.8,needsMiner=money[2]<100&&income[2]<3||money[3]<120&&income[3]<1.5;
 if(!needsWood&&!needsMiner){brain.personalityEconomyRecovery=null;return false}
 const type=needsWood||needsMiner&&money[1]<purchaseCost('miner')[1]?'woodcutter':'miner';
 const limit=type==='woodcutter'?p.woodGoal:p.minerGoal;
 brain.personalityEconomyRecovery={type,resource:type==='woodcutter'?'Wood':money[2]<100?'Stone':'Iron',at:state.time};
 if(own.filter(e=>e.type===type).length>=limit)return false;
 const cells=personalityWorkerDeployments(side,type,base);
 if(!cells.length){brain.personalityEconomyRecovery.reason='no safe known source';return false}
 if(buy(type,true,cells[0])){brain.personalityRecoveryAt=state.time+8;brain.personalityRecoveryPurchases=(brain.personalityRecoveryPurchases||0)+1;return true}
 return false;
}
function personalitySwarmThreat(side,base,enemies){
 const approaching=enemies.filter(e=>e.hp>0&&TYPES[e.type].speed&&upgradeStats(e).dmg>0&&state.visible[side][idx(e.x,e.y)]&&dist(e,base)<18);
 let group=[];for(const e of approaching){const cluster=approaching.filter(a=>dist(a,e)<4.5);if(cluster.length>group.length)group=cluster}
 return group.length>=5?{count:group.length,x:group.reduce((n,e)=>n+e.x,0)/group.length,y:group.reduce((n,e)=>n+e.y,0)/group.length}:null;
}
// Defensive endgame policy. Reserves are leftover resources, never extra income.
const DEFENSIVE_PUSH_RESERVE=[4800,1600,1000,1200];
const DEFENSIVE_ROUTE_CACHE=new WeakMap();
function personalityFinishEnabled(p){return p?.name==='defensive'&&p.finishing!==false&&p.economyRecovery!==false}
function personalityBrain(side){return state.spectator?(state.botStates[side]||(state.botStates[side]={})):state}
function personalityFinishFunded(side,price=[0,0,0,0]){return state.money[side].every((n,k)=>n-price[k]>=DEFENSIVE_PUSH_RESERVE[k])}
function personalityForwardWallSites(c,own){
 if(c?.phase!=='push'||!c.target)return [];
 const carriers=own.filter(e=>e.hp>0&&c.carrierIds?.includes(e.id));if(!carriers.length)return [];
 const center={x:carriers.reduce((n,e)=>n+e.x,0)/carriers.length,y:carriers.reduce((n,e)=>n+e.y,0)/carriers.length},distance=dist(center,c.target);
 if(distance>TYPES.castle.claim+6||distance<TYPES.castle.claim+1||carriers.filter(e=>dist(e,center)<4).length<Math.ceil(carriers.length*.7))return [];
 const dx=(c.target.x-center.x)/distance,dy=(c.target.y-center.y)/distance,walls=own.filter(e=>e.hp>0&&e.type==='wall'),sites=[];
 for(const lane of [0,-2.5,2.5,-5,5]){const p={x:Math.floor(center.x+dx*1.25-dy*lane)+.5,y:Math.floor(center.y+dy*1.25+dx*lane)+.5};if(inside(p.x,p.y)&&dist(p,c.target)>TYPES.castle.claim+.75&&!walls.some(w=>dist(w,p)<1.6))sites.push(p)}
 return sites;
}
function personalitySafePoint(side,desired,fallback,enemies,pad=2){
 const cells=[];for(let r=0;r<=4;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
  if(r&&Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=Math.floor(desired.x)+dx,y=Math.floor(desired.y)+dy;if(!inside(x,y))continue;
  const i=idx(x,y),p={x:x+.5,y:y+.5};if(!state.explored[side][i]||state.owner[i]!==side||!walk(x,y)||enemies.some(e=>e.hp>0&&upgradeStats(e).dmg>0&&state.visible[side][idx(e.x,e.y)]&&dist(e,p)<attackRange(e)+pad))continue;cells.push(p);
 }return cells.sort((a,b)=>dist(a,desired)-dist(b,desired))[0]||fallback;
}
function personalityFinishPlan(side,p,brain,base,own,enemies,castle){
 if(!personalityFinishEnabled(p))return null;
 const now=state.time,c=brain.personalityCampaign||(brain.personalityCampaign={phase:'hold',attempt:0,reserve:DEFENSIVE_PUSH_RESERVE.slice(),observations:[],previousIds:[],losses:0,lastCastleDamage:0,nextTry:0}),oldPhase=c.phase,oldReason=c.reason;
 const alive=own.filter(e=>e.hp>0),ids=new Set(alive.map(e=>e.id)),territory=state.owner.filter(n=>n===side).length;
 c.losses+=c.previousIds.filter(id=>!ids.has(id)).length;c.previousIds=alive.map(e=>e.id);
 const diagnostics=brain.personalityDiagnostics||(brain.personalityDiagnostics={requests:0,bought:0,failures:{}});if(c.lastDiagnosticAt!==undefined&&c.previouslyAtCap)diagnostics.capSeconds=(diagnostics.capSeconds||0)+Math.min(5,Math.max(0,now-c.lastDiagnosticAt));c.lastDiagnosticAt=now;c.previouslyAtCap=alive.length>=160;
 const seenCastle=enemies.find(e=>e.type==='castle'&&e.hp>0&&state.visible[side][idx(e.x,e.y)]);
 if(seenCastle){if(c.enemyHP!==undefined&&seenCastle.hp<c.enemyHP-1)c.lastCastleDamage=now;c.enemyHP=seenCastle.hp}
 if(!c.observations.length||now-c.observations.at(-1).at>=15){c.observations.push({at:now,territory,losses:c.losses});while(c.observations.length>1&&c.observations[1].at<=now-180)c.observations.shift()}
 const first=c.observations[0],front=alive.filter(e=>['soldier','knight','rider'].includes(e.type)&&e.hp>=upgradeStats(e).hp*.4),carriers=alive.filter(e=>e.type==='spawner'),combat=alive.filter(e=>TYPES[e.type].speed&&upgradeStats(e).dmg>0);
 c.stalled=now>=360&&now-first.at>=165&&territory<=first.territory+12&&now-c.lastCastleDamage>=180&&(c.losses-first.losses>=8||combat.length>=20);
 c.mature=now>=360&&carriers.length>=4&&combat.length>=16;c.supportGoals=c.stalled||['assemble','push'].includes(c.phase)?{siege:3,medic:4,banner:1,rider:4,cannoneer:3,archer:6}:{siege:3,medic:3,banner:1};
 c.buildGoals={wall:6,charger:2,beacon:2,sniper:2};if(personalitySwarmThreat(side,base,enemies))c.buildGoals.cannon=2;
 const count=t=>alive.filter(e=>e.type===t).length;c.neededSupport=Object.entries(c.supportGoals).filter(([t,n])=>count(t)<n).map(([type,n])=>({type,missing:n-count(type)}));
 c.productionReady=count('bank')>=15&&carriers.length>=20;c.trainingReady=(state.research?.[side]?.knight?.level||1)>=5&&(state.research?.[side]?.spawner?.level||1)>=5&&['cannoneer','medic'].every(type=>!count(type)||(state.research?.[side]?.[type]?.level||1)>=5);
 const banked=state.money[side];c.reserveReady=personalityFinishFunded(side);c.resourceShortages=c.reserve.map((n,k)=>Math.max(0,Math.ceil(n-banked[k])));
 c.reservedSlots=0;if(c.mature){for(const {type,missing}of c.neededSupport){const price=purchaseCost(type);if(price.every((n,k)=>banked[k]>=n)&&(c.phase==='hold'||c.phase==='recover'||personalityFinishFunded(side,price)))c.reservedSlots+=missing}
  c.reservedSlots+=personalityForwardWallSites(c,alive).length;
  for(const [type,goal]of [['bank',15],['spawner',20]])if(count(type)<goal&&purchaseCost(type).every((v,k)=>banked[k]>=v))c.reservedSlots+=goal-count(type);
  if(now>=(c.nextBuild||0)&&Object.entries(c.buildGoals).some(([t,n])=>count(t)<n&&purchaseCost(t).every((v,k)=>banked[k]>=v)))c.reservedSlots+=2;c.reservedSlots=Math.min(12,c.reservedSlots)}
 const threat=enemies.some(e=>e.hp>0&&upgradeStats(e).dmg>0&&dist(e,base)<10),homeDanger=threat&&base.hp<upgradeStats(base).hp*.65;
 if(c.phase==='recover'||threat&&base.hp<upgradeStats(base).hp*.85)c.reservedSlots=0;
 function retreat(reason){c.phase='recover';c.reason=reason;c.nextTry=now+120;c.recoverUntil=now+45;c.reservedSlots=0}
 if(c.phase==='recover'&&now>=(c.recoverUntil||0)){c.phase='hold';c.carrierIds=[];c.escortIds=[]}
 if(c.phase==='hold'){
  c.reason=!c.mature?'Building the army':!c.productionReady?'Building 15 Banks and 20 Carriers':!c.trainingReady?'Training brood Knights before the assault':!c.stalled?'Holding / making progress':!c.reserveReady?'Gathering the recovery reserve':!castle?'Locating the opposing castle':homeDanger?'Defending home':'Preparing an assault';
  if(c.mature&&c.productionReady&&c.trainingReady&&c.stalled&&c.reserveReady&&castle&&!homeDanger&&now>=c.nextTry&&front.length>=12){
   const chosen=carriers.filter(e=>e.hp>=upgradeStats(e).hp*.75).sort((a,b)=>b.hp/upgradeStats(b).hp-a.hp/upgradeStats(a).hp||a.id-b.id).slice(0,Math.floor(carriers.length/2));
   if(chosen.length>=2){c.phase='assemble';c.attempt++;c.startedAt=now;c.carrierIds=chosen.map(e=>e.id);c.initialCarriers=chosen.length;c.target={x:castle.x,y:castle.y,id:castle.id};
    const d=Math.max(1,dist(base,castle)),dx=(castle.x-base.x)/d,dy=(castle.y-base.y)/d,flank=c.attempt%2?1:-1;
    c.rally=personalitySafePoint(side,{x:base.x+dx*9-dy*flank*4,y:base.y+dy*9+dx*flank*4},personalityRear(base,side),enemies);
    c.waypoint=personalitySafePoint(side,{x:(base.x+castle.x)/2-dy*flank*7,y:(base.y+castle.y)/2+dx*flank*7},c.rally,enemies);c.initialTerritory=territory;c.lastPushProgress=now;c.reason='Gathering escorts and half the Carriers';
   }
  }
 }
 if(['assemble','push'].includes(c.phase)){
  c.homeIds=front.slice().sort((a,b)=>dist(a,base)-dist(b,base)).slice(0,16).map(e=>e.id);
  c.escortIds=front.filter(e=>!c.homeIds.includes(e.id)).sort((a,b)=>dist(a,c.rally)-dist(b,c.rally)).slice(0,Math.max(12,c.initialCarriers*4)).map(e=>e.id);
  const liveCarriers=carriers.filter(e=>c.carrierIds.includes(e.id));
  if(homeDanger)retreat('Castle needs its reserve');else if(!c.reserveReady)retreat('Rebuilding reserve is no longer available');else if(liveCarriers.length<Math.ceil(c.initialCarriers*.5)||c.escortIds.length<8)retreat('Escort or Carrier losses');
  else if(c.phase==='assemble'){
   const readyCarriers=liveCarriers.filter(e=>dist(e,c.rally)<7).length,readyEscorts=front.filter(e=>c.escortIds.includes(e.id)&&dist(e,c.rally)<8).length;
   const supportReady=count('medic')>=2&&count('rider')>=2&&count('cannoneer')>=2&&count('archer')>=3&&count('siege')>=1;
   if(now-c.startedAt>=15&&supportReady&&readyCarriers>=Math.ceil(liveCarriers.length*.7)&&readyEscorts>=Math.ceil(c.escortIds.length*.6)){c.phase='push';c.pushAt=now;c.lastPushProgress=now;c.reason='Protected Carrier advance'}
   else if(now-c.startedAt>90)retreat('Assembly did not converge; try the other flank next');
  }else{
   if(c.lastCastleDamage>=c.pushAt||territory>c.initialTerritory+20){c.lastPushProgress=now;c.initialTerritory=Math.max(territory,c.initialTerritory);c.pushAt=now}
   if(now-c.lastPushProgress>180)retreat('No breakthrough; regroup and change approach');
  }
 }
 if(oldPhase!==c.phase||oldReason!==c.reason){c.events||=[];c.events.push({at:now,phase:c.phase,reason:c.reason,carriers:c.carrierIds?.length||0,escorts:c.escortIds?.length||0,money:state.money[side].slice()});c.events=c.events.slice(-40)}
 return c;
}
function personalityReserveBroodSlot(e){
 if(state.pvp||!state.spectator&&e.side!==1||!personalityFinishEnabled(botPersonality(e.side)))return false;
 const c=personalityBrain(e.side).personalityCampaign;if(!c?.reservedSlots)return false;
 return state.entities.filter(a=>a.side===e.side&&a.hp>0).length>=160-c.reservedSlots;
}
function personalityBudgetCommand(side,cmd){
 if(!personalityFinishEnabled(botPersonality(side)))return command(side,cmd);
 const c=personalityBrain(side).personalityCampaign;
 if(c&&['assemble','push'].includes(c.phase)){
  const base=state.entities.find(e=>e.side===side&&e.type==='castle'&&e.hp>0),emergency=base&&base.hp<upgradeStats(base).hp*.5&&state.entities.some(e=>e.side!==side&&e.hp>0&&state.visible[side][idx(e.x,e.y)]&&upgradeStats(e).dmg>0&&dist(e,base)<10);
  let price=null;if(cmd.kind==='buy')price=purchaseCost(cmd.type,cmd.range||6,cmd.x,cmd.y);
  if(cmd.kind==='research')price=upgradeCost(cmd.type,(state.research?.[side]?.[cmd.type]?.level||1)+1,null);
  if(cmd.kind==='upgradeTower'){const e=state.entities.find(e=>e.id===cmd.id&&e.side===side);if(e)price=upgradeCost(e.type,upgradeRecord(e).level+1,e)}
  if(price&&!emergency&&!personalityFinishFunded(side,price)){const d=personalityBrain(side).personalityDiagnostics||(personalityBrain(side).personalityDiagnostics={});d.reserveBlocks=(d.reserveBlocks||0)+1;d.lastFailure='Recovery reserve protected';return false}
 }
 return command(side,cmd);
}
function personalityFinishingPurchases(side,p,brain,base,critical,buy){
 if(!personalityFinishEnabled(p))return false;const c=brain.personalityCampaign;if(!c?.mature||!c.productionReady&&!['assemble','push'].includes(c.phase))return false;
 const own=state.entities.filter(e=>e.side===side&&e.hp>0),count=t=>own.filter(e=>e.type===t).length,money=state.money[side];
 const pushing=['assemble','push'].includes(c.phase),carriers=own.filter(e=>c.carrierIds?.includes(e.id));
 const center=carriers.length?{x:carriers.reduce((n,e)=>n+e.x,0)/carriers.length,y:carriers.reduce((n,e)=>n+e.y,0)/carriers.length}:base;
 const enemies=state.entities.filter(e=>e.side!==side&&e.hp>0&&state.visible[side][idx(e.x,e.y)]),anchor=pushing?personalitySafePoint(side,center,personalityRear(base,side),enemies,3):null;
 if(!critical){
  const knightLevel=state.research?.[side]?.knight?.level||1,knightPrice=upgradeCost('knight',knightLevel+1,null);if(count('knight')>=12&&knightLevel<5&&knightPrice){if(state.time>=(c.nextKnightResearch||0)&&personalityFinishFunded(side,knightPrice)&&personalityBudgetCommand(side,{kind:'research',type:'knight',branch:1}))c.nextKnightResearch=state.time+5;return true}
  for(const [type,branch]of [['spawner',3],['cannoneer',3],['medic',1]]){const level=state.research?.[side]?.[type]?.level||1,price=upgradeCost(type,level+1,null);if(count(type)>0&&level<5&&price){if(personalityFinishFunded(side,price)&&personalityBudgetCommand(side,{kind:'research',type,branch}))return true;if(pushing||c.productionReady)return true}}
  if(pushing&&state.time>=(c.nextForwardWall||0)){for(const site of personalityForwardWallSites(c,own))if(buy('wall',true,site,true)){c.nextForwardWall=state.time+3;return true}}
  for(const {type}of c.neededSupport)if(buy(type,true,anchor))return true;
  if(state.time>=(c.nextBuild||0)&&money[0]>=1000&&money[1]>=100&&money[2]>=120){
   for(const [type,goal]of Object.entries(c.buildGoals))if(count(type)<goal&&buy(type,true)){c.nextBuild=state.time+15;return true}
  }
  if(state.time>=(c.nextResearch||0)&&money[0]>=2000){for(const type of ['siege','medic']){const level=state.research?.[side]?.[type]?.level||1;if(count(type)>=2&&level<4&&personalityBudgetCommand(side,{kind:'research',type,branch:p.branches[type]||1})){c.nextResearch=state.time+15;return true}}}
 }
 return false;
}
function personalityCarrierPath(e,side,base,goal,enemies){
 let cache=DEFENSIVE_ROUTE_CACHE.get(state);if(!cache||cache.at!==state.time){cache={at:state.time,sides:[]};DEFENSIVE_ROUTE_CACHE.set(state,cache)}
 if(!cache.sides[side]){
  const threats=enemies.filter(a=>a.hp>0&&upgradeStats(a).dmg>0&&state.visible[side][idx(a.x,a.y)]).map(a=>({x:a.x,y:a.y,reach:attackRange(a)+2})),risk=new Float32Array(SIZE),known=new Uint8Array(SIZE);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=idx(x,y);known[i]=state.explored[side][i]&&!state.terrain[i];for(const a of threats)risk[i]=Math.max(risk[i],a.reach-Math.hypot(a.x-x-.5,a.y-y-.5))}
  cache.sides[side]={risk,known};
 }
 const {risk,known}=cache.sides[side],origin=idx(e.x,e.y),startRisk=risk[origin],leavingLostLand=state.owner[origin]!==side,blocked={};
 for(let i=0;i<SIZE;i++)if(!known[i]||state.owner[i]!==side&&!(leavingLostLand&&Math.hypot(i%N+.5-base.x,(i/N|0)+.5-base.y)<dist(e,base)+1)||risk[i]>0&&(startRisk<=0||risk[i]>=startRisk-.01))blocked[i]=true;
 return pathfind(e,goal,blocked);
}
function personalityAssaultOrder(e,c,side,base,own,enemies,order){
 if(!c||!['assemble','push','recover'].includes(c.phase))return false;
 const carriers=own.filter(a=>a.hp>0&&c.carrierIds?.includes(a.id)),escorts=own.filter(a=>a.hp>0&&c.escortIds?.includes(a.id));
 const center=carriers.length?{x:carriers.reduce((n,a)=>n+a.x,0)/carriers.length,y:carriers.reduce((n,a)=>n+a.y,0)/carriers.length}:c.rally||base;
 const target=c.target||base,d=Math.max(1,dist(center,target)),dx=(target.x-center.x)/d,dy=(target.y-center.y)/d;
 function move(p){delete e.focusTarget;delete e.lastTargetPosition;e.attackMove=true;e.auto=false;e.botRetreat=false;order(e,p)}
 if(c.carrierIds?.includes(e.id)){
  let goal=personalityRear(base,side);
  if(c.phase==='assemble')goal=c.rally;
  const advancing=c.phase==='push'&&e.hp>=upgradeStats(e).hp*.55&&escorts.length>=8;
  if(advancing){const approach=Math.max(1,dist(base,target)),ux=(target.x-base.x)/approach,uy=(target.y-base.y)/approach,lane=(c.carrierIds.indexOf(e.id)%5-2)*1.25,standOff=TYPES.castle.claim+2.5;goal={x:Math.max(.5,Math.min(N-.5,target.x-ux*standOff-uy*lane)),y:Math.max(.5,Math.min(N-.5,target.y-uy*standOff+ux*lane))}}
  move(goal);if(advancing){const blocked={},limit=Math.min(TYPES.castle.claim+1,dist(e,target)-.01);for(let i=0;i<SIZE;i++)if(Math.hypot(i%N+.5-target.x,(i/N|0)+.5-target.y)<limit)blocked[i]=true;e.path=pathfind(e,goal,blocked)}else e.path=personalityCarrierPath(e,side,base,goal,enemies);e.botRetreat=!advancing;return true;
 }
 if(c.homeIds?.includes(e.id)){
  const danger=enemies.filter(a=>a.hp>0&&dist(a,base)<9).sort((a,b)=>dist(a,base)-dist(b,base))[0];move(danger||{x:base.x+dx*2,y:base.y+dy*2});return true;
 }
 const escort=c.escortIds?.includes(e.id),support=['siege','medic','banner','cannoneer','mage','archer'].includes(e.type);
 if(!escort&&!support)return false;
 if(c.phase==='recover'){if(escort||e.type==='medic')move(c.rally||base);return escort||e.type==='medic'}
 if(c.phase==='assemble'){move({x:c.rally.x+dx*(escort?2:0),y:c.rally.y+dy*(escort?2:0)});return true}
 const carrierThreat=enemies.filter(a=>a.hp>0&&upgradeStats(a).dmg>0&&carriers.some(b=>dist(a,b)<attackRange(a)+4)).sort((a,b)=>dist(a,center)-dist(b,center))[0];
 if(e.type==='medic'){const hurt=carriers.filter(a=>a.hp<upgradeStats(a).hp*.8).sort((a,b)=>a.hp-b.hp)[0],patient=hurt||center;move({x:patient.x-dx*2,y:patient.y-dy*2});return true}
 const seenCastle=enemies.find(a=>a.id===target.id&&a.hp>0);
 if(carrierThreat&&carriers.some(a=>a.hp<upgradeStats(a).hp*.55)&&dist(e,carrierThreat)<8){move(carrierThreat);e.order='focus';e.focusTarget=carrierThreat.id;e.lastTargetPosition={x:carrierThreat.x,y:carrierThreat.y};return true}
 if(seenCastle&&dist(e,seenCastle)<=attackRange(e)+2){move(seenCastle);e.order='focus';e.focusTarget=seenCastle.id;e.lastTargetPosition={x:seenCastle.x,y:seenCastle.y};return true}
 // Commit to the castle, rather than making the escorts and Carriers wait on each other.
 move(target);return true;
}

function personalityProcure(side,p,cfg,brain,base,army,enemies,assets,castle){
 const now=state.time,money=state.money[side],own=()=>state.entities.filter(e=>e.side===side&&e.hp>0),count=t=>own().filter(e=>e.type===t).length,force=()=>own().filter(e=>TYPES[e.type].speed&&!['woodcutter','miner','scout'].includes(e.type)),critical=enemies.some(e=>dist(e,base)<=10)&&base.hp<upgradeStats(base).hp*.85;
 const afford=(type,range=6)=>purchaseCost(type,range)?.every((n,k)=>money[k]>=n),target=castle||enemies[0],rear=personalityRear(base,side),f=side===0?1:-1,swarm=p.adaptiveDefense?personalitySwarmThreat(side,base,enemies):null;
 function buy(type,back=false,anchor=null,exact=false){const campaign=brain.personalityCampaign,diag=personalityFinishEnabled(p)?(brain.personalityDiagnostics||(brain.personalityDiagnostics={requests:0,bought:0,failures:{}})):null;const fail=reason=>{if(diag){diag.failures[reason]=(diag.failures[reason]||0)+1;diag.lastFailure=reason;diag.lastType=type}return false};if(diag){diag.failures||={};diag.bought||=0;diag.requests=(diag.requests||0)+1}if(own().length>=160)return fail('Army limit');if(personalityFinishEnabled(p)&&type==='soldier'&&now>=360&&count('spawner')>=4&&force().filter(e=>upgradeStats(e).dmg>0).length>=16&&!(critical&&base.hp<upgradeStats(base).hp*.65))return fail('Brood supplies the mature army');if(personalityFinishEnabled(p)&&!['assemble','push'].includes(campaign?.phase)&&(!campaign?.productionReady||!personalityFinishFunded(side))&&TYPES[type].speed&&!['soldier','spawner','woodcutter','miner'].includes(type))return fail('Economy buildup');if(p.adaptiveDefense&&['cannon','cannoneer','mage'].includes(type)&&!swarm&&!['assemble','push'].includes(campaign?.phase))return fail('No swarm');if(!afford(type))return fail('Resources');if(campaign&&['assemble','push'].includes(campaign.phase)&&!(critical&&base.hp<upgradeStats(base).hp*.5)&&!personalityFinishFunded(side,purchaseCost(type)))return fail('Recovery reserve');let center=anchor||rear;if(TYPES[type].speed&&!back&&target){const forward=force().filter(e=>e.type!=='spawner'&&e.hp>upgradeStats(e).hp*.5&&state.owner[idx(e.x,e.y)]===side).sort((a,b)=>dist(a,target)-dist(b,target))[0];if(forward&&!enemies.some(e=>dist(e,forward)<3))center=forward}
  const cells=[];if(!TYPES[type].speed){const rearward=type==='bank'||type==='beacon';for(let r=2.5;r<=(rearward?6:4);r+=1.5)for(let k=0;k<16;k++){const a=k*Math.PI/8,x=base.x+Math.cos(a)*r,y=base.y+Math.sin(a)*r;if(inside(x,y))cells.push({x,y,score:(rearward?1:-1)*f*(x+y-base.x-base.y)})}cells.sort((a,b)=>a.score-b.score)}else{for(let k=0;k<16;k++){const a=k*2.4;cells.push({x:center.x+Math.cos(a)*(1+k%3),y:center.y+Math.sin(a)*(1+k%3)})}if(['woodcutter','miner'].includes(type)){for(let y=Math.max(0,base.y-7|0);y<Math.min(N,base.y+8);y++)for(let x=Math.max(0,base.x-7|0);x<Math.min(N,base.x+8);x++)if(walk(x,y)&&state.owner[idx(x,y)]===side&&(type==='woodcutter'?state.features[idx(x,y)]===1:[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>inside(x+dx,y+dy)&&state.explored[side][idx(x+dx,y+dy)]&&state.terrain[idx(x+dx,y+dy)]&&state.features[idx(x+dx,y+dy)]!==2)))cells.unshift({x:x+.5,y:y+.5})}}
  if(p.name==='defensive'&&p.economyRecovery!==false&&['woodcutter','miner'].includes(type)){cells.length=0;cells.push(...personalityWorkerDeployments(side,type,base))}
  if(personalityFinishEnabled(p)&&now>=360&&!TYPES[type].speed){for(let r=8;r<=12;r+=2)for(let k=0;k<16;k++){const angle=k*Math.PI/8,point={x:base.x+Math.cos(angle)*r,y:base.y+Math.sin(angle)*r};if(inside(point.x,point.y)&&state.explored[side][idx(point.x,point.y)]&&state.owner[idx(point.x,point.y)]===side&&!enemies.some(e=>upgradeStats(e).dmg>0&&dist(e,point)<attackRange(e)+2))cells.push(point)}}
  if(anchor&&!TYPES[type].speed){const preferred=[anchor];for(let k=0;k<8;k++)preferred.push({x:anchor.x+Math.cos(k*Math.PI/4),y:anchor.y+Math.sin(k*Math.PI/4)});cells.unshift(...preferred)}
  if(['woodcutter','miner'].includes(type))cells.sort((a,b)=>(dist(a,base)+f*(a.x+a.y-base.x-base.y)*.65)-(dist(b,base)+f*(b.x+b.y-base.x-base.y)*.65));for(const cell of cells)if((!exact||dist(cell,anchor)<.1)&&personalityBudgetCommand(side,{kind:'buy',type,x:cell.x,y:cell.y,...(type==='sniper'?{range:6}:{})})){if(diag){diag.bought++;diag.lastPurchase=type}if(type==='scout')brain.personalityScouts=(brain.personalityScouts||0)+1;if(['woodcutter','miner'].includes(type)){brain.personalityWorkerPurchases||={};brain.personalityWorkerPurchases[type]=(brain.personalityWorkerPurchases[type]||0)+1}return true}return fail('Deployment space')}
 const combat=force().filter(e=>TYPES[e.type].dmg>0).length,woodWanted=Math.min(p.woodGoal,count('bank')<2?1:2+Math.floor(Math.max(0,now-90)/50)),minerWanted=now<75?0:Math.min(p.minerGoal,1+Math.floor(Math.max(0,now-150)/90));
 if(personalityRecoverEconomy(side,p,brain,base,combat,enemies,buy))return;
 if(p.adaptiveDefense){
  const direction=swarm||enemies.filter(e=>TYPES[e.type].dmg>0).sort((a,b)=>dist(a,base)-dist(b,base))[0]||{x:base.x+f*10,y:base.y+f*10},d=Math.max(1,dist(direction,base)),dx=(direction.x-base.x)/d,dy=(direction.y-base.y)/d;
  const walls=own().filter(e=>e.type==='wall'),chargers=own().filter(e=>e.type==='charger');
  const exposed=chargers.find(c=>!walls.some(w=>dist(w,c)<4&&(w.x-c.x)*dx+(w.y-c.y)*dy>1));
  if(exposed&&now>=(brain.personalityShieldAt||0)&&(!swarm||count('cannon')||money[2]>=70)&&buy('wall',true,{x:exposed.x+dx*2.5,y:exposed.y+dy*2.5})){brain.personalityShieldAt=now+30;return}
  if(swarm){
   brain.personalitySwarmResponses=(brain.personalitySwarmResponses||0)+1;
   const line=walls.slice().sort((a,b)=>dist(a,swarm)-dist(b,swarm))[0],behind=line?{x:line.x-dx*2.5,y:line.y-dy*2.5}:{x:base.x+dx*3.25,y:base.y+dy*3.25};
   if(!count('cannon')&&now>=(brain.personalityCannonAt||0)&&buy('cannon',true,behind)){brain.personalityCannonAt=now+45;return}
   if(!count('cannon')&&!count('cannoneer')&&!count('mage')){const pending=['cannon','cannoneer'].find(t=>purchaseCost(t).every((n,k)=>k===0||money[k]>=n));if(pending&&money[0]<purchaseCost(pending)[0])return}
   if(!walls.length&&count('cannon')&&buy('wall',true))return;
   const splashGoal=Math.min(4,Math.max(1,Math.ceil(swarm.count/4)-(count('cannon')?1:0)));
   if(count('cannoneer')+count('mage')<splashGoal&&now>=(brain.personalitySplashAt||0)){if(buy('cannoneer',true,behind)||dist(base,swarm)<12&&buy('mage',true,behind)){brain.personalitySplashAt=now+12;return}}
  }
  const injured=force().filter(e=>e.hp<upgradeStats(e).hp*.85),medicGoal=Math.min(3,Math.ceil(combat/10));
  if(combat>=5&&injured.length>=2&&count('medic')<medicGoal&&now>=(brain.personalityMedicAt||0)&&buy('medic',true)){brain.personalityMedicAt=now+30;return}
  const damaged=own().filter(e=>['wall','charger','cannon'].includes(e.type)&&e.hp<upgradeStats(e).hp*.75);
  if(damaged.length>=2&&!count('beacon')&&now>=(brain.personalityBeaconAt||0)&&buy('beacon',true,damaged[0])){brain.personalityBeaconAt=now+90;return}
  if(walls.length>=2&&!chargers.length&&(brain.personalityChargerPurchases||0)<3&&combat>=5&&now>60){const line=walls.slice().sort((a,b)=>dist(a,direction)-dist(b,direction))[0];if(buy('charger',true,{x:line.x-dx*2.5,y:line.y-dy*2.5})){brain.personalityChargerPurchases=(brain.personalityChargerPurchases||0)+1;return}}
  p={...p,carrierAt:combat<7?Number.MAX_SAFE_INTEGER:p.carrierAt,weights:{...p.weights,archer:Math.max(p.weights.archer||0,p.weights.cannoneer||0),cannoneer:0,mage:0,spawner:combat<7?0:p.weights.spawner},core:p.core.filter(t=>!['cannoneer','mage'].includes(t)),towers:p.towers.filter(t=>t!=='cannon')};
 }
 // A threatened defensive economy protects its damage dealers before expanding.
 if(p.name==='defensive'&&critical){
  brain.personalityDangerSince??=now;
  const nearbyWalls=own().filter(e=>e.type==='wall'&&dist(e,base)<7);
  if(nearbyWalls.length<2&&now>=(brain.personalityEmergencyWallAt||0)&&buy('wall',true)){brain.personalityEmergencyWallAt=now+12;return}
  const damaged=nearbyWalls.find(e=>e.hp<upgradeStats(e).hp*.6&&upgradeRecord(e).level<3);
  if(damaged&&(!p.efficientSwarm||(brain.personalityEmergencyUpgrades||0)<2)&&personalityBudgetCommand(side,{kind:'upgradeTower',id:damaged.id,branch:p.branches.wall||2})){brain.personalityEmergencyUpgrades=(brain.personalityEmergencyUpgrades||0)+1;return}
  if((now-brain.personalityDangerSince>15||base.hp<upgradeStats(base).hp*.65)&&count('sniper')<2&&(brain.personalityFallbackSnipers||0)<3&&now>=(brain.personalityFallbackSniperAt||0)&&buy('sniper',true)){brain.personalityFallbackSnipers=(brain.personalityFallbackSnipers||0)+1;brain.personalityFallbackSniperAt=now+30;return}
 }else brain.personalityDangerSince=null;
 if(critical&&own().filter(e=>!TYPES[e.type].speed&&!['bank','castle','wall'].includes(e.type)&&dist(e,base)<7).length<2){if(buy(afford('cannon')?'cannon':'tower',true))return}
 const frontline=count('soldier')+count('knight')+count('rider');if(frontline<(p.efficientSwarm&&now<90?6:p.name==='defensive'?3:2)){if(buy(p.core.includes('knight')&&afford('knight')?'knight':'soldier'))return}
 if(personalityFinishingPurchases(side,p,brain,base,critical,buy))return;
 if(p.carrierSwarm&&now>70&&combat>=(p.efficientSwarm?7:4)&&(!p.efficientSwarm||!critical)){
  // Fund production and a guarded drain position before optional army spending.
  const workers=own().filter(e=>e.type==='woodcutter'),miners=count('miner');
  const carrierCount=count('spawner'),woodGoal=p.efficientSwarm?Math.min(p.woodGoal,carrierCount?10:4):p.woodGoal,minerGoal=p.efficientSwarm?Math.min(p.minerGoal,carrierCount?5:2):p.minerGoal;
  if(workers.length<woodGoal&&buy('woodcutter',true))return;
  if(miners<minerGoal&&buy('miner',true))return;
  const forester=state.research?.[side]?.woodcutter?.level||1;
  if(workers.length>=4&&forester<4&&personalityBudgetCommand(side,{kind:'research',type:'woodcutter',branch:1}))return;
  if(count('wall')<2&&buy('wall',true))return;
  if(!count('charger')&&(!p.efficientSwarm||(brain.personalityChargerPurchases||0)<3)&&buy('charger',true)){brain.personalityChargerPurchases=(brain.personalityChargerPurchases||0)+1;return}
  if(count('charger')&&count('wall')<3&&buy('wall',true))return;
  const banks=personalityFinishEnabled(p)&&now>=360&&carrierCount>=20?15:Math.min(p.bankGoal,p.efficientSwarm?(carrierCount?6:2):2+Math.floor(Math.max(0,now-100)/60));
  if(count('bank')<banks&&buy('bank',true))return;
  const carriers=count('spawner'),level=state.research?.[side]?.spawner?.level||1;
  const productionGoal=p.efficientSwarm?(level===1?3:level===2?5:level===3?12:p.carrierGoal):2;
  if(carriers<Math.min(productionGoal,p.carrierGoal)){if(buy('spawner',true))return;return}
  if(carriers>=productionGoal&&level<4){if(personalityBudgetCommand(side,{kind:'research',type:'spawner',branch:p.branches.spawner||3}))return;return}
  if(carriers<p.carrierGoal){if(buy('spawner',true))return;return}
 }
 if(combat>=6&&count('cannoneer')+count('archer')>=3&&!count('medic')){if(buy('medic',true))return;if(!critical)return}
 if(brain.personalitySaving==='spawner'&&base.hp>upgradeStats(base).hp*.3&&combat>=5){if(buy('spawner',true)){brain.personalitySaving=null;return}return}
 const earlyBankAt=p.name==='offensive'?p.pivotAt:p.name==='neutral'?Math.min(60,p.pivotAt):22,earlyBankGoal=now>=earlyBankAt?Math.min(p.bankGoal,now>=earlyBankAt+25?2:1):0;
 if(!critical&&combat>=4&&count('bank')<earlyBankGoal){if(buy('bank',true))return;if(!p.adaptiveDefense||purchaseCost('bank').every((n,k)=>k===0||money[k]>=n))return}
 const broodLevel=state.research?.[side]?.spawner?.level||1,broodTarget=p.broodResearchLevel||0;
 if(!p.efficientSwarm&&broodTarget>=4&&count('spawner')>=1&&broodLevel<broodTarget&&now>120&&base.hp>upgradeStats(base).hp*.3){
  if(count('woodcutter')<p.woodGoal&&(brain.personalityWorkerPurchases?.woodcutter||0)<p.woodGoal+2&&buy('woodcutter',true))return;
  if(count('miner')<Math.min(3,p.minerGoal)&&(brain.personalityWorkerPurchases?.miner||0)<p.minerGoal+1&&buy('miner',true))return;
  const foresterLevel=state.research?.[side]?.woodcutter?.level||1;
  if(count('woodcutter')>=3&&foresterLevel<4&&personalityBudgetCommand(side,{kind:'research',type:'woodcutter',branch:1}))return;
  if(count('bank')<Math.min(4,p.bankGoal)&&buy('bank',true))return;
  const towerList=own().filter(e=>!TYPES[e.type].speed&&!['castle','bank'].includes(e.type));if(towerList.length<3&&buy(towerList.length===0?'wall':towerList.length===1?'cannon':'tower',true))return;
  if(personalityBudgetCommand(side,{kind:'research',type:'spawner',branch:p.branches.spawner||3})){brain.personalityBroodMilestone=broodLevel+1;return}
  brain.personalitySavingResearch='spawner L'+(broodLevel+1);return;
 }
 if(!critical&&combat>=3&&count('woodcutter')<woodWanted&&(brain.personalityWorkerPurchases?.woodcutter||0)<p.woodGoal+2&&now>8){if(buy('woodcutter',true))return;if(!count('woodcutter')&&(p.name!=='defensive'||p.economyRecovery===false||personalityWorkerDeployments(side,'woodcutter',base).length))return}
 if(!critical&&combat>=4&&count('miner')<minerWanted&&(brain.personalityWorkerPurchases?.miner||0)<p.minerGoal+1&&now>20){if(buy('miner',true))return;if(!count('miner')&&(p.name!=='defensive'||p.economyRecovery===false||personalityWorkerDeployments(side,'miner',base).length))return}
 const towers=own().filter(e=>!TYPES[e.type].speed&&!['castle','bank'].includes(e.type));
 if(!critical&&now>=p.towerAt&&combat>=4&&towers.length<Math.min(p.towerGoal,1+Math.floor((now-p.towerAt)/45))){const type=p.towers[towers.length%p.towers.length];if(buy(type,true))return;if(type!=='tower'&&buy('tower',true))return;if(!towers.length)return}
 if(!critical&&now>=45&&count('bank')>=1&&towers.length&&!brain.personalityFirstUpgrade){const tower=towers.find(e=>upgradeRecord(e).level===1);if(tower){if(personalityBudgetCommand(side,{kind:'upgradeTower',id:tower.id,branch:p.branches[tower.type]||1}))brain.personalityFirstUpgrade=true;return}else brain.personalityFirstUpgrade=true}
 const phase= p.name==='neutral'?(now<p.pivotAt?'poke':'boom'):p.name;
 const bankAt=p.name==='offensive'?p.pivotAt:p.name==='neutral'?p.pivotAt:25,bankGoal=now<bankAt?0:Math.min(p.bankGoal,1+Math.floor((now-bankAt)/45));
 if(!critical&&combat>=6&&count('bank')<bankGoal&&buy('bank',true))return;
 if(now>=(brain.personalityResearchAt||35)&&combat>=5){brain.personalityResearchAt=now+12;const choices=[...p.core,'soldier','medic','miner'].filter((t,i,a)=>a.indexOf(t)===i&&count(t)>=(t==='miner'?1:3));for(const type of choices){const level=state.research?.[side]?.[type]?.level||1,limit=now>270?5:now>150?4:now>80?3:2,price=upgradeCost(type,level+1,null);if(level<limit&&price&&price.every((n,k)=>money[k]>=n+(k===0?60:0))&&personalityBudgetCommand(side,{kind:'research',type,branch:p.branches[type]||1}))return}
  for(const tower of towers){const level=upgradeRecord(tower).level;if(level<(now>150?3:2)&&personalityBudgetCommand(side,{kind:'upgradeTower',id:tower.id,branch:p.branches[tower.type]||1}))return}}
 const carrierTarget=now<p.carrierAt?0:Math.min(p.carrierGoal,1+Math.floor((now-p.carrierAt)/90));if((!critical||p.name==='defensive'&&base.hp>upgradeStats(base).hp*.3)&&combat>=5&&count('spawner')<carrierTarget){if(buy('spawner',true))return;brain.personalitySaving='spawner';if(money[0]<600||money[1]<160||money[2]<100||money[3]<120)return}else brain.personalitySaving=null;
 for(let n=0;n<cfg.batch;n++){if(own().length>=150)break;const weights={...p.weights};if(phase==='poke'){weights.soldier*=1.4;weights.rider=(weights.rider||1)*1.5;weights.spawner=0}if(p.name==='defensive'&&now<60)weights.soldier*=1.5;const ranked=Object.entries(weights).filter(([type,w])=>w>0&&!(type==='scout'&&(!p.scoutSupport||count('scout')>=2||(brain.personalityScouts||0)>=2))&&!(type==='spawner'&&count(type)>=carrierTarget)&&!(type==='medic'&&count(type)>=Math.max(1,Math.ceil(combat/4)))&&!(type==='banner'&&count(type)>=2)&&!(type==='thief'&&count(type)>=2)).map(([type,w])=>({type,score:w/(count(type)+1)})).sort((a,b)=>b.score-a.score||a.type.localeCompare(b.type));if(!critical&&ranked[0]&&p.core.includes(ranked[0].type)&&!afford(ranked[0].type))return;let bought=false;for(const {type}of ranked){if(!afford(type))continue;if(buy(type,type==='spawner'||type==='medic'||type==='banner')){bought=true;break}}if(!bought)break}
}


const canvas=$('map'),ctx=canvas.getContext('2d'),mini=$('mini'),mc=mini.getContext('2d');let width=1,height=1,dpr=1;
function resize(){dpr=Math.min(devicePixelRatio||1,2);width=canvas.clientWidth;height=canvas.clientHeight;canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}new ResizeObserver(resize).observe(canvas);
function screen(x,y){return{x:(x-cam.x)*cam.z+width/2,y:(y-cam.y)*cam.z+height/2}}function world(x,y){return{x:(x-width/2)/cam.z+cam.x,y:(y-height/2)/cam.z+cam.y}}

function refreshMapLayoutHints(){for(const [select,hint]of [['mapLayout','mapLayoutHint'],['spectatorLayout','spectatorLayoutHint']]){const value=$(select).value,layout=MAP_LAYOUTS[value];$(hint).textContent=(value==='random'?'Random chooses from all '+Object.keys(MAP_LAYOUTS).length+' layouts.':layout?.description||'Choose a battlefield layout.')+' Every map stays 50 × 50, mirrored, with connected resources. Roads: +25% movement. Marsh: −70% movement, no structures. High ground: +2 vision; structures +50% cost, +1 range.'}}
for(const id of ['mapLayout','spectatorLayout'])$(id).onchange=refreshMapLayoutHints;refreshMapLayoutHints();

function spectatorObservation(){
 const side=state.spectator&&$('spectatorView').value==='red'?1:0;
 if(state.spectator&&$('spectatorView').value==='all'){if(!spectatorObservation.full||spectatorObservation.full.length!==SIZE)spectatorObservation.full=Array(SIZE).fill(1);return {side,vis:spectatorObservation.full,exp:spectatorObservation.full}}
 return {side,vis:state.visible[side],exp:state.explored[side]};
}
function spectatorNumber(n){return Math.round(Number.isFinite(n)?n:0).toLocaleString('en-US')}
function spectatorEscape(text){return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function selectSpectatorTab(view){
 for(const name of ['Overview','Army','Economy']){const selected=name===view,button=$('spectatorTab'+name);button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;$('spectator'+name).hidden=!selected}
}
for(const name of ['Overview','Army','Economy']){
 const button=$('spectatorTab'+name);button.onclick=()=>selectSpectatorTab(name);
 button.onkeydown=e=>{const names=['Overview','Army','Economy'],i=names.indexOf(name);if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;selectSpectatorTab(names[next]);$('spectatorTab'+names[next]).focus()};
}
function spectatorStatisticsReport(){return {version:1,seed:state.seed,mapLayout:state.mapLayout,mode:state.gameMode,stage:state.spectatorStage,seconds:state.time,ended:!!state.ended,difficulties:state.botDifficulties||['Player',state.difficulty],strategies:state.botPersonalities,statistics:state.matchStatistics||null,resourceEdits:state.spectatorEdits||[],sides:[0,1].map(side=>({castleHP:Math.max(0,state.entities.find(e=>e.side===side&&e.type==='castle')?.hp||0),resources:state.money[side].slice(),research:state.research?.[side]||{},plan:state.spectator?spectatorPlanSummary(side):null,army:Object.fromEntries(Object.keys(TYPES).map(type=>[type,state.entities.filter(e=>e.hp>0&&e.side===side&&e.type===type).length]).filter(([,n])=>n))})),damageScope:'Damage dealt counts ordinary attacks, splash and hit-map retaliation. Special attacks without a recorded source and environmental hazards are not attributed. Income excludes starting funds, manual edits and infinite-resource refills; theft is separate.'}}
function downloadMatchStatistics(){if(state.pvp||(!state.spectator&&!state.ended))return;const blob=new Blob([JSON.stringify(spectatorStatisticsReport(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='frontier-'+(state.spectator?'bot':'solo')+'-match-'+state.seed+'-'+Math.floor(state.time)+'s.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('exportSpectatorStats').onclick=downloadMatchStatistics;
function renderSpectatorStatistics(){
 const stats=state.matchStatistics,rows=stats?.sides,own=[0,1].map(side=>state.entities.filter(e=>e.side===side&&e.hp>0));
 $('spectatorMatchClock').textContent=(state.ended?'FINAL · ':'LIVE · ')+formatTime(state.time)+' · Seed '+state.seed;
 $('exportSpectatorStats').disabled=!stats;
 for(const side of [0,1]){const p=spectatorPlanSummary(side),esc=spectatorEscape;
  $('spectatorPlanTitle'+side).textContent=p.title;$('spectatorPlanDetail'+side).textContent=p.detail;
  $('spectatorReadiness'+side).hidden=!p.checks.length;
  $('spectatorReadinessBody'+side).innerHTML=p.checks.length?'<ul>'+p.checks.map(([label,have,need])=>'<li class="'+(have>=need?'ready':'waiting')+'">'+esc(label)+': '+have+' / '+need+'</li>').join('')+'</ul><p>Reserve after spending</p><ul>'+p.reserve.map(r=>'<li class="'+(r.have>=r.need?'ready':'waiting')+'">'+esc(r.name)+': '+spectatorNumber(r.have)+' / '+spectatorNumber(r.need)+'</li>').join('')+'</ul><p>March attempts: '+p.attempt+' · Assigned Carriers: '+p.carriers+' · Escorts: '+p.escorts+' · Home guard: '+p.homeGuards+'</p>'+(p.missingSupport.length?'<p>Support shortfall: '+p.missingSupport.map(r=>r.missing+' '+esc(r.name)).join(', ')+'</p>':'')+'<p class="hint">Also needs a known enemy castle, a stalled front, enough healthy troops and a safe home. These are live conditions, not a countdown.</p>':'';
 }
 const losses=row=>Object.values(row?.lost||{}).reduce((a,b)=>a+b,0),totals=[['Combat damage dealt',side=>spectatorNumber(rows?.[side]?.damageDealt)],['Castle damage dealt',side=>spectatorNumber(rows?.[side]?.castleDamageDealt)],['Hit damage taken',side=>spectatorNumber(rows?.[side]?.damageTaken)],['Entities lost',side=>spectatorNumber(losses(rows?.[side]))],['Peak entities',side=>spectatorNumber(rows?.[side]?.peakEntities)]];
 $('spectatorTotals').innerHTML='<thead><tr><th scope="col">Match totals</th><th scope="col">Blue</th><th scope="col">Red</th></tr></thead><tbody>'+totals.map(([label,value])=>'<tr><th scope="row">'+label+'</th><td>'+value(0)+'</td><td>'+value(1)+'</td></tr>').join('')+'</tbody>';
 const types=Object.keys(TYPES).filter(type=>own.some(army=>army.some(e=>e.type===type))||rows?.some(r=>r.purchased[type]||r.produced[type]||r.lost[type]));
 $('spectatorArmyTable').innerHTML='<thead><tr><th scope="col">Unit / tower</th><th scope="col">Blue</th><th scope="col">Red</th></tr></thead><tbody>'+types.map(type=>'<tr><th scope="row">'+spectatorEscape(TYPES[type].name)+'</th>'+[0,1].map(side=>{const r=rows?.[side],living=own[side].filter(e=>e.type===type),u=state.research?.[side]?.[type],levels=[...new Set(living.map(e=>upgradeRecord(e).level))].sort((a,b)=>a-b),branch=u?.branch&&UPGRADE_PATHS[type]?.[u.branch-1]?.[0],level=u?.level||levels.length===1&&levels[0];return '<td><b>'+living.length+' alive</b><small>'+spectatorNumber(r?.purchased[type])+' bought · '+spectatorNumber(r?.brood[type])+' brood · '+spectatorNumber(r?.lost[type])+' lost</small><small>'+spectatorNumber(r?.produced[type])+' produced / summoned</small>'+(level?'<small>L'+level+(branch?' · '+spectatorEscape(branch):'')+'</small>':levels.length?'<small>L'+levels[0]+'–'+levels.at(-1)+'</small>':'')+'</td>'}).join('')+'</tr>').join('')+'</tbody>';
 const rates=[0,1].map(side=>{const c=botDifficulty(side);return incomes(side).map((n,k)=>n*(k===0?(c.goldIncome??c.income):c.income))});
 $('spectatorEconomyTable').innerHTML='<thead><tr><th scope="col">Resource</th><th scope="col">Blue</th><th scope="col">Red</th></tr></thead><tbody>'+RES.map((name,k)=>'<tr><th scope="row">'+spectatorEscape(name)+'</th>'+[0,1].map(side=>'<td><b>'+spectatorNumber(state.money[side][k])+'</b><small>'+rates[side][k].toFixed(1)+' / game sec</small><small>'+spectatorNumber(rows?.[side]?.earned[k])+' earned</small><small>'+spectatorNumber(rows?.[side]?.spent[k])+' spent</small></td>').join('')+'</tr>').join('')+'<tr><th scope="row">Gold stolen</th>'+[0,1].map(side=>'<td>'+spectatorNumber(rows?.[side]?.stolen)+'</td>').join('')+'</tr></tbody>';
 $('spectatorAccountingNote').textContent='Earned excludes starting funds, manual edits and infinite-resource refills. Theft is listed separately. '+(state.spectatorEdits?.length||0)+' manual resource edits this match.';
 $('spectatorActivity').innerHTML=(stats?.events||[]).slice(-12).reverse().map(e=>'<li><time>'+formatTime(e.at)+'</time> <span class="'+(e.side?'red':'blue')+'">'+(e.side?'Red':'Blue')+'</span> '+spectatorEscape(e.text)+'</li>').join('')||'<li>Research and march events will appear here.</li>';
}


function spectatorUI(){
 const active=!!state.spectator;$('spectatorPanel').hidden=!active;
 for(const id of ['catalog','selection','autoOrder','holdOrder','units','buildings','select','deployCount','setDeployCount'])$(id).hidden=active;
 if($('deployCount').parentElement)$('deployCount').parentElement.hidden=active;
 for(const id of ['save','online'])$(id).disabled=active||!!state.pvp;
 if(!active)return;
 $('spectatorTitle').textContent=state.botDifficulties[0]+' / '+(state.botPersonalities?.[0]||'standard')+' (Blue) vs '+state.botDifficulties[1]+' / '+(state.botPersonalities?.[1]||'standard')+' (Red)';$('spectatorStageInfo').textContent=state.spectatorStage&&state.spectatorStage!=='standard'?(({Frosty:'Exclusive: Melancholy Winter',Wrath:'Exclusive: The Wrath of the God',Ember:'Exclusive: The Last Ember',Storm:'Exclusive: Winter Wind',Water:'Exclusive: The Endless Torrent'})[state.spectatorStage])+' · '+(challengeSide()===0?'Blue':'Red')+' faces the challenge':'Standard map';$('editBotResources').disabled=state.ended;
 for(const side of [0,1]){
  const own=state.entities.filter(e=>e.side===side),base=own.find(e=>e.type==='castle'),cfg=botDifficulty(side);
  $('spectatorStats'+side).textContent=(side===0?'Blue':'Red')+' · '+state.botDifficulties[side]+'\nCastle '+Math.ceil(Math.max(0,base?.hp||0))+' / '+TYPES.castle.hp+' HP · '+own.filter(e=>TYPES[e.type].speed).length+' troops\n'+state.sites.filter(n=>n.owner===side).length+' sites · '+Math.round(state.owner.filter(n=>n===side).length/SIZE*100)+'% territory\n'+RES.map((r,k)=>r+': '+Math.floor(state.money[side][k])).join(' · ')+'\nGold income ×'+(cfg.goldIncome??cfg.income).toFixed(2)+' · other resources ×'+cfg.income.toFixed(2)+' · planning every '+cfg.interval.toFixed(2)+'s'+(state.resourceOverrides?.[side]?'\nCustom resources · automatic refills off':'')+(wrathActive()&&side===challengeEnemy()?'\nDivine wave controller · normal purchasing disabled':'');
 }
 renderSpectatorStatistics();
 $('status').textContent='SPECTATING · '+state.gameMode.toUpperCase();
}
let spectatorWasPaused=true;
function openSpectatorSetup(){if(window.FrontierNetwork?.active)return;const war=$('spectatorMode').querySelector?.('option[value="war"]');if(war){war.disabled=!window.FrontierCrowns?.hasUnlock('war');if(war.disabled&&$('spectatorMode').value==='war')$('spectatorMode').value='classic'}syncSpectatorStage();spectatorWasPaused=paused;paused=true;$('spectatorSetup').showModal();ui()}
function startSpectator(){
 if(window.FrontierNetwork?.active)return;
 if($('spectatorMode').value==='war'&&!window.FrontierCrowns?.hasUnlock('war')){toast('Unlock War in the Crown Shop first.');return}
 if(started&&!state.spectator&&!state.ended)save(false);
 const raw=$('spectatorSeed').value.trim(),seed=raw===''?Date.now()>>>0:Number(raw);
 if(!Number.isInteger(seed)||seed<0||seed>4294967295){$('spectatorMessage').textContent='Map seed must be a whole number from 0 to 4294967295.';return}
 try{const stage=$('spectatorStage').value;if(stage!=='standard'&&$('spectatorStage').querySelector?.('option[value="'+stage+'"]')?.disabled)throw Error('Enable this stage in the admin panel first.');makeBotMatch(seed,$('spectatorBlue').value,$('spectatorRed').value,$('spectatorMode').value,{mapLayout:$('spectatorLayout').value,personalities:[$('botStyleBlue').value,$('botStyleRed').value],stage,challengeSide:Number($('spectatorChallengeSide').value),resources:[0,1].map(side=>$('customStart'+side).checked?RES.map((_,k)=>Number($('startResource'+side+k).value)):null)})}catch(e){$('spectatorMessage').textContent=e.message;return}
 started=true;paused=false;acc=0;selected.clear();mode=null;cam={x:N/2,y:N/2,z:Math.max(5,Math.min(14,Math.min(width,height)/N*.9))};
 $('spectatorView').value='all';$('crownReward').textContent='Spectator matches do not award Crowns.';$('retryCrownReward').hidden=true;$('spectatorSetup').close();$('intro').close();$('ending').close();$('spectatorMessage').textContent='';catalog();ui();toast('Both bots control their own armies. Drag or use the minimap to explore.');
}

function syncSpectatorStage(){const select=$('spectatorStage');const chosen=select.querySelector?.('option:checked');if(chosen?.disabled)select.value='standard';$('spectatorChallengeLabel').hidden=select.value==='standard';$('spectatorStageNote').textContent=select.value==='Water'?'The opposing side uses water troops instead of normal bot purchases. Defeat both boss forms and its castle. Waterfall builds for four measures at 176 BPM; Torrent attacks at 178 BPM.':select.value==='Storm'?'The challenged bot faces Storm Spirits and Winter Wind. Defeat both boss forms and the opposing castle. Solo victory awards 500 Silver Crowns; spectator matches award none.':select.value==='Ember'?'The challenged bot faces volcanic eruptions and the final ash wave.':select.value==='Wrath'?'Wrath keeps its original divine waves, permanent claims, Plague and unlimited challenged-side budget. The opposing side uses waves instead of normal bot purchases. Custom resources disable automatic refills but do not change free wave spawns.':select.value==='Frosty'?'The challenged bot faces a dedicated frost army and Tristesse at 100 BPM. Defeat both boss forms and the opposing castle.':'Both bots play normally on the standard map.'}
$('spectatorStage').onchange=syncSpectatorStage;
for(const side of [0,1])$('customStart'+side).onchange=()=>{for(let k=0;k<4;k++)$('startResource'+side+k).disabled=!$('customStart'+side).checked};
let resourceWasPaused=true;
function fillResourceEditor(){const side=Number($('resourceEditSide').value);for(let k=0;k<4;k++)$('editResource'+k).value=$('resourceEditOperation').value==='add'?0:Math.floor(state.money[side][k]);$('resourceEditMessage').textContent='';$('restoreBotResources').disabled=!state.resourceOverrides?.[side]}
$('editBotResources').onclick=()=>{if(!state.spectator||state.ended)return;resourceWasPaused=paused;paused=true;$('resourceEditSide').value='0';$('resourceEditOperation').value='set';fillResourceEditor();$('spectatorResourceEditor').showModal();ui()};
$('resourceEditSide').onchange=$('resourceEditOperation').onchange=fillResourceEditor;
function closeResourceEditor(){$('spectatorResourceEditor').close();paused=resourceWasPaused;ui()}
$('cancelBotResources').onclick=closeResourceEditor;$('spectatorResourceEditor').addEventListener('cancel',()=>{paused=resourceWasPaused;ui()});
$('applyBotResources').onclick=()=>{const values=RES.map((_,k)=>Number($('editResource'+k).value));if(!setSpectatorResources(Number($('resourceEditSide').value),values,$('resourceEditOperation').value)){$('resourceEditMessage').textContent='Use four whole numbers from 0 to 1000000000. Resulting balances must stay within that range. Changes are only allowed during a spectator match.';return}closeResourceEditor()};
$('restoreBotResources').onclick=()=>{if(restoreSpectatorResources(Number($('resourceEditSide').value))){$('restoreBotResources').disabled=true;$('resourceEditMessage').textContent='Automatic rules restored. Infinite refills, where applicable, resume when the match runs.';ui()}};

$('watchBots').onclick=openSpectatorSetup;$('newBotMatch').onclick=openSpectatorSetup;$('startSpectator').onclick=startSpectator;
$('cancelSpectator').onclick=()=>{$('spectatorSetup').close();paused=spectatorWasPaused;ui()};
$('spectatorSetup').addEventListener('cancel',()=>{paused=spectatorWasPaused;ui()});
for(const side of [0,1])$('focusBot'+side).onclick=()=>{const base=state.entities.find(e=>e.side===side&&e.type==='castle');if(base){cam.x=base.x;cam.y=base.y}};


const visualClock={time:-1,seed:null,stamp:0};
function combatVisualTime(){
 const real=performance.now();if(visualClock.time!==state.time||visualClock.seed!==state.seed){visualClock.time=state.time;visualClock.seed=state.seed;visualClock.stamp=real}
 return state.time+(paused?0:Math.min(state.pvp?.5:.1,Math.max(0,real-visualClock.stamp)/1000*(state.pvp?1:soloSpeed)));
}
function drawCombatVisuals(observation,z){
 const now=combatVisualTime();
 for(const effect of state.combatVisuals||[]){
  const age=now-effect.at;if(age<0||age>1.5)continue;
  const distance=dist(effect.from,effect.to),flight=effect.kind==='sniper'?Math.min(.16,.06+distance*.006):effect.kind==='blast'?Math.min(.65,.25+distance*.02):Math.min(.5,.15+distance*.022);
  const progress=Math.min(1,age/flight),wx=effect.from.x+(effect.to.x-effect.from.x)*progress,wy=effect.from.y+(effect.to.y-effect.from.y)*progress;
  if(!inside(wx,wy)||!observation.vis[idx(wx,wy)])continue;
  const from=screen(effect.from.x,effect.from.y),to=screen(effect.to.x,effect.to.y),p={x:from.x+(to.x-from.x)*progress,y:from.y+(to.y-from.y)*progress-z*.15};
  if(p.x< -70||p.y< -70||p.x>width+70||p.y>height+70)continue;
  ctx.save();
  if(age<flight){
   if(effect.kind==='sniper'){
    // A small, fast dot: intentionally no long tracer line.
    ctx.fillStyle='#fff1ce';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1.25,z*.065),0,Math.PI*2);ctx.fill();
   }else if(effect.kind==='blast'){
    p.y-=Math.sin(progress*Math.PI)*z*.65;ctx.fillStyle='#453a35';ctx.strokeStyle='#f09b65';ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,z*.13),0,Math.PI*2);ctx.fill();ctx.stroke();
   }else if(effect.kind==='magic'){
    ctx.fillStyle='#c6a1f2';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,z*.13),0,Math.PI*2);ctx.fill();ctx.strokeStyle='#e4caff88';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(3,z*.24),0,Math.PI*2);ctx.stroke();
   }else{
    const angle=Math.atan2(to.y-from.y,to.x-from.x),length=Math.max(4,z*.35);ctx.strokeStyle=effect.side===0?'#c2e1ed':'#edb39b';ctx.lineWidth=Math.max(1,z*.06);ctx.beginPath();ctx.moveTo(p.x-Math.cos(angle)*length,p.y-Math.sin(angle)*length);ctx.lineTo(p.x,p.y);ctx.lineTo(p.x-Math.cos(angle-.6)*length*.4,p.y-Math.sin(angle-.6)*length*.4);ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-Math.cos(angle+.6)*length*.4,p.y-Math.sin(angle+.6)*length*.4);ctx.stroke();
   }
  }else{
   const duration=effect.kind==='blast'?.55:effect.kind==='magic'?.35:.15,t=(age-flight)/duration;
   if(t<1){
    const radius=Math.max(2,z*(effect.kind==='blast'?effect.radius*(.15+.85*t):effect.kind==='magic'?.2+.5*t:.06+.12*t));
    if(effect.kind==='blast'){
     ctx.fillStyle='rgba(244,83,42,'+(.3*(1-t))+')';ctx.strokeStyle='rgba(255,137,70,'+(.65*(1-t))+')';ctx.lineWidth=Math.max(1,z*.055);
    }else{ctx.fillStyle='rgba(200,161,242,'+(.3*(1-t))+')';ctx.strokeStyle='rgba(238,218,171,'+(.65*(1-t))+')';ctx.lineWidth=1}
    ctx.beginPath();ctx.arc(to.x,to.y-z*.15,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
   }
  }
  ctx.restore();
 }
}

function draw(){if(!state)return;const hx=width/2/cam.z,hy=height/2/cam.z;cam.x=hx>=N/2?N/2:Math.max(hx,Math.min(N-hx,cam.x));cam.y=hy>=N/2?N/2:Math.max(hy,Math.min(N-hy,cam.y));ctx.fillStyle=window.FrontierAppearance?.background||'#0b100e';ctx.fillRect(0,0,width,height);const z=cam.z,x0=Math.max(0,Math.floor(cam.x-width/2/z)-1),x1=Math.min(N,Math.ceil(cam.x+width/2/z)+1),y0=Math.max(0,Math.floor(cam.y-height/2/z)-1),y1=Math.min(N,Math.ceil(cam.y+height/2/z)+1),observation=spectatorObservation(),vis=observation.vis,exp=observation.exp;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){let i=idx(x,y),p=screen(x,y);if(!exp[i]){ctx.fillStyle=window.FrontierAppearance?.background&&window.FrontierAppearance.background!=='#0b100e'?window.FrontierAppearance.background:((x+y)%2?'#101a17':'#111c18');ctx.fillRect(p.x,p.y,z+.5,z+.5);continue}let feature=state.features?.[i]||0,mountain=state.terrain[i],owner=vis[i]?state.owner[i]:-1;ctx.fillStyle=feature===2?'#254e5b':mountain?'#424b3b':owner===0?'#294b4d':owner===1?'#593b34':((x*17+y*31)%7<2?'#2c3929':'#303e2d');if(window.FrontierAppearance?.style==='parchment'&&!mountain&&feature!==2)ctx.fillStyle=owner===0?'#4b7777':owner===1?'#8a5a4c':'#807955';if(window.FrontierAppearance?.style==='slate'&&!mountain&&feature!==2)ctx.fillStyle=owner===0?'#365976':owner===1?'#764958':'#394750';if(emberActive())ctx.fillStyle=feature===2?'#463f45':mountain?'#403b3d':owner===0?'#35494d':owner===1?'#624035':'#3b3331';if(frostyActive())ctx.fillStyle=mountain&&feature!==2?'#596d88':feature===2?'#365c7e':owner===0?'#719ba9':owner===1?'#a48793':state.snow?.[i]?'#c1d5e1':'#7c98a6';ctx.fillRect(p.x,p.y,z+.5,z+.5);if(frostyActive()&&state.snow?.[i]&&!mountain&&z>10){ctx.strokeStyle='#e9f8ff99';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x+z*.3,p.y+z*.3);ctx.lineTo(p.x+z*.6,p.y+z*.3);ctx.moveTo(p.x+z*.45,p.y+z*.15);ctx.lineTo(p.x+z*.45,p.y+z*.45);ctx.stroke()}if(mountain&&feature!==2&&z>9){ctx.fillStyle='#68705a';ctx.beginPath();ctx.moveTo(p.x+z*.15,p.y+z*.85);ctx.lineTo(p.x+z*.5,p.y+z*.15);ctx.lineTo(p.x+z*.9,p.y+z*.85);ctx.fill();ctx.fillStyle='#b7bca0';ctx.beginPath();ctx.moveTo(p.x+z*.5,p.y+z*.15);ctx.lineTo(p.x+z*.9,p.y+z*.85);ctx.lineTo(p.x+z*.53,p.y+z*.63);ctx.fill();ctx.fillStyle='#d3d7bc';ctx.fillRect(p.x+z*.45,p.y+z*.25,z*.14,z*.15)}if(!mountain&&feature!==2&&z>12){ctx.fillStyle='#e3edbc0b';const h=(x*73+y*37)%11;ctx.fillRect(p.x+z*(h/15),p.y+z*.3,z*.08,z*.04);ctx.fillRect(p.x+z*.7,p.y+z*.75,z*.12,z*.035)}drawTerrainFeature(feature,p,z);if(!vis[i]){ctx.fillStyle='#06110db0';ctx.fillRect(p.x,p.y,z+.5,z+.5)}else if(owner>=0){ctx.strokeStyle=owner===0?'#66a8bd88':'#ce786c88';ctx.lineWidth=1;for(const [dx,dy,ax,ay,bx,by]of [[1,0,1,0,1,1],[0,1,0,1,1,1],[-1,0,0,0,0,1],[0,-1,0,0,1,0]])if(!inside(x+dx,y+dy)||state.owner[idx(x+dx,y+dy)]!==owner){ctx.beginPath();ctx.moveTo(p.x+ax*z,p.y+ay*z);ctx.lineTo(p.x+bx*z,p.y+by*z);ctx.stroke()}}}
 drawCombatVisuals(observation,z);
 for(const n of state.sites)if(exp[idx(n.x,n.y)]){let p=screen(n.x,n.y),visible=vis[idx(n.x,n.y)];ctx.globalAlpha=visible?1:.35;ctx.fillStyle=['#d5ba68','#80ae6a','#a7ac9c','#8ba8be'][n.type];ctx.fillRect(p.x-z*.42,p.y-z*.35,z*.84,z*.7);if(window.FrontierAppearance?.style==='parchment'){ctx.fillStyle='#886044';ctx.beginPath();ctx.moveTo(p.x-z*.55,p.y-z*.35);ctx.lineTo(p.x,p.y-z*.8);ctx.lineTo(p.x+z*.55,p.y-z*.35);ctx.fill()}else if(window.FrontierAppearance?.style==='slate'){ctx.strokeStyle='#bdced6';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y-z*.65);ctx.lineTo(p.x+z*.65,p.y);ctx.lineTo(p.x,p.y+z*.65);ctx.lineTo(p.x-z*.65,p.y);ctx.closePath();ctx.stroke()}ctx.strokeStyle=n.owner===0?'#74b9df':n.owner===1&&visible?'#e78b7b':'#d9d6b0';ctx.lineWidth=2;ctx.strokeRect(p.x-z*.5,p.y-z*.45,z,z*.9);ctx.fillStyle='#15201b';ctx.font=`bold ${Math.max(9,z*.6)}px monospace`;ctx.textAlign='center';ctx.fillText(['G','W','S','I'][n.type],p.x,p.y+z*.22);if(z>14){ctx.fillStyle='#dce1c8';ctx.font='9px sans-serif';ctx.fillText(['TOWN','LUMBER','QUARRY','IRON'][n.type],p.x,p.y-z*.7)}if(n.capture){ctx.fillStyle='#c9dc8c';ctx.fillRect(p.x-z/2,p.y+z*.65,z*n.capture/3,3)}ctx.globalAlpha=1}
 for(const e of Object.values(state.memory[observation.side]))if(!wrathActive()&&!vis[idx(e.x,e.y)])drawEntity(e,.25);for(const e of state.entities)if(state.spectator?vis[idx(e.x,e.y)]:(e.side===0&&!wrathActive())||vis[idx(e.x,e.y)])drawEntity(e,1);
 const appearance=window.FrontierAppearance||{};
 if(appearance.grid||mode){ctx.strokeStyle=appearance.style==='parchment'?'#d8c69c45':'#b8d5c632';ctx.lineWidth=1;ctx.beginPath();for(let x=x0;x<=x1;x++){const a=screen(x,y0),b=screen(x,y1);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)}for(let y=y0;y<=y1;y++){const a=screen(x0,y),b=screen(x1,y);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)}ctx.stroke()}
 if(mode){const key=[mode,sniperBuildRange,state.money[0].map(n=>Math.floor(n/10)).join(','),state.entities.length].join(':');if(!draw.placement||draw.placement.owner!==state.owner||draw.placement.key!==key){const cells=[];for(let i=0;i<SIZE;i++)if(vis[i]&&state.owner[i]===0&&!state.terrain[i]&&!placementError(0,mode,i%N+.5,(i/N|0)+.5,sniperBuildRange))cells.push(i);draw.placement={owner:state.owner,key,cells}}ctx.fillStyle='#b4e97f25';for(const i of draw.placement.cells){const p=screen(i%N,i/N|0);ctx.fillRect(p.x+2,p.y+2,z-4,z-4)}}
 if(mode&&pointer){const w=world(pointer.x,pointer.y),x=Math.floor(w.x)+.5,y=Math.floor(w.y)+.5,t=TYPES[mode],p=screen(x-.5,y-.5),c=screen(x,y),reason=placementError(0,mode,x,y,sniperBuildRange);ctx.strokeStyle=reason?'#ff8b85':'#d9ffa6';ctx.fillStyle=reason?'#f7726944':'#c9f79155';ctx.lineWidth=2;ctx.fillRect(p.x+1,p.y+1,z-2,z-2);ctx.strokeRect(p.x+1,p.y+1,z-2,z-2);ctx.beginPath();ctx.arc(c.x,c.y,(mode==='sniper'?sniperBuildRange:t.claim+(wrathActive()&&mode==='banner'?2:0))*z,0,Math.PI*2);ctx.stroke();ctx.font='12px sans-serif';ctx.textAlign='center';const terrain=state.features?.[idx(x,y)],price=purchaseCost(mode,sniperBuildRange,x,y);const label=reason||'Deploy '+t.name+(terrain===7&&!t.speed?' · High ground +50% cost, +1 range':'')+' · '+price.map((n,k)=>n?n+' '+RES[k]:'').filter(Boolean).join(', ');ctx.fillStyle='#101d19';const textWidth=Math.min(width-16,Math.max(180,ctx.measureText(label).width+20)),labelX=Math.max(textWidth/2+8,Math.min(width-textWidth/2-8,c.x));ctx.fillRect(labelX-textWidth/2,c.y-z-22,textWidth,23);ctx.fillStyle=reason?'#ffb9b3':'#dbf6bb';ctx.fillText(label,labelX,c.y-z-6,textWidth-16)}

 for(const id of selected){let e=state.entities.find(e=>e.id===id);if(e&&e.goal&&!wrathActive()){let p=screen(e.x,e.y),g=screen(e.goal.x,e.goal.y);ctx.strokeStyle='#c9dc8c77';ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(p.x,p.y);for(const node of e.path){let q=screen(node.x,node.y);ctx.lineTo(q.x,q.y)}ctx.stroke();ctx.setLineDash([]);ctx.strokeRect(g.x-4,g.y-4,8,8)}}if(wrathActive()){const phase=Math.floor(state.time*7);ctx.fillStyle='#dccbff';for(let n=0;n<28;n++){const random=rng(state.seed+phase*1237+n*31),x=Math.floor(random()*N),y=Math.floor(random()*N);if(!vis[idx(x,y)]){const p=screen(x+.5,y+.5);ctx.globalAlpha=.15+random()*.55;ctx.fillRect(p.x-1,p.y-3,2,6);ctx.fillRect(p.x-3,p.y-1,6,2)}}ctx.globalAlpha=1}emberDraw();stormDraw();waterDraw();melancholyDraw();revolutionDraw();revolutionaryDraw();window.FrontierCommandUI?.draw();window.FrontierArmyUI?.draw();drawMini();}
function drawTerrainFeature(feature,p,z){
 if(feature===5){ctx.fillStyle='#b5a07b66';ctx.fillRect(p.x,p.y,z,z);ctx.strokeStyle='#d4c5a077';ctx.lineWidth=Math.max(1,z*.055);ctx.beginPath();ctx.moveTo(p.x+z*.2,p.y+z*.4);ctx.lineTo(p.x+z*.65,p.y+z*.4);ctx.moveTo(p.x+z*.45,p.y+z*.75);ctx.lineTo(p.x+z*.85,p.y+z*.75);ctx.stroke();return}
 if(feature===6){ctx.fillStyle='#42675bd9';ctx.fillRect(p.x,p.y,z,z);ctx.strokeStyle='#9abf8899';ctx.lineWidth=Math.max(1,z*.04);ctx.beginPath();ctx.moveTo(p.x+z*.15,p.y+z*.7);ctx.lineTo(p.x+z*.75,p.y+z*.7);ctx.moveTo(p.x+z*.4,p.y+z*.55);ctx.lineTo(p.x+z*.35,p.y+z*.2);ctx.moveTo(p.x+z*.65,p.y+z*.5);ctx.lineTo(p.x+z*.72,p.y+z*.15);ctx.stroke();return}
 if(feature===7){ctx.fillStyle='#a49d6d66';ctx.fillRect(p.x,p.y,z,z);ctx.strokeStyle='#d0c790bb';ctx.lineWidth=Math.max(1,z*.05);ctx.beginPath();ctx.moveTo(p.x+z*.15,p.y+z*.7);ctx.lineTo(p.x+z*.5,p.y+z*.3);ctx.lineTo(p.x+z*.85,p.y+z*.7);ctx.moveTo(p.x+z*.2,p.y+z*.88);ctx.lineTo(p.x+z*.8,p.y+z*.88);ctx.stroke();return}
const style=window.FrontierAppearance?.style;if(feature===1&&z>=8&&style==='parchment'){ctx.fillStyle='#685034';ctx.fillRect(p.x+z*.46,p.y+z*.42,z*.1,z*.46);ctx.fillStyle='#547044';for(const [x,y,r]of [[.35,.4,.25],[.65,.4,.25],[.5,.23,.23]]){ctx.beginPath();ctx.arc(p.x+x*z,p.y+y*z,r*z,0,Math.PI*2);ctx.fill()}return}if(feature===1&&z>=8&&style==='slate'){ctx.fillStyle='#547982';for(const x of [.3,.7]){ctx.beginPath();ctx.moveTo(p.x+x*z,p.y+z*.1);ctx.lineTo(p.x+(x+.18)*z,p.y+z*.5);ctx.lineTo(p.x+x*z,p.y+z*.88);ctx.lineTo(p.x+(x-.18)*z,p.y+z*.5);ctx.fill()}return}
if(feature===1&&z>=8){ctx.fillStyle='#10241e66';ctx.beginPath();ctx.ellipse(p.x+z*.55,p.y+z*.83,z*.4,z*.14,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#26543a';for(const dx of [.28,.68]){ctx.beginPath();ctx.moveTo(p.x+z*(dx-.2),p.y+z*.8);ctx.lineTo(p.x+z*dx,p.y+z*.15);ctx.lineTo(p.x+z*(dx+.2),p.y+z*.8);ctx.fill()}}else if(feature===2){ctx.fillStyle='#88c5c960';ctx.fillRect(p.x+z*.15,p.y+z*.32,z*.55,Math.max(1,z*.045));ctx.fillRect(p.x+z*.38,p.y+z*.7,z*.5,Math.max(1,z*.035))}else if(feature===3){ctx.fillStyle='#a88e62';ctx.fillRect(p.x,p.y+z*.12,z,z*.76);ctx.strokeStyle='#534c38';ctx.lineWidth=1;for(let k=1;k<4;k++){ctx.beginPath();ctx.moveTo(p.x+z*k/4,p.y+z*.12);ctx.lineTo(p.x+z*k/4,p.y+z*.88);ctx.stroke()}}else if(feature===4&&z>9){ctx.fillStyle='#9b9b7944';ctx.fillRect(p.x+z*.2,p.y+z*.25,z*.25,z*.18);ctx.fillRect(p.x+z*.6,p.y+z*.65,z*.2,z*.15)}}
// Cosmetic silhouettes only: combat size, health, ranges and movement stay in TYPES.
function drawExclusiveDetails(e,p,z){
 if(e.type==='castle'&&stormActive()&&e.side===challengeEnemy()){drawStormCitadel(e,p,z);return}const t=TYPES[e.type],frost=frostyActive()&&e.side===challengeEnemy()&&t.speed&&!t.enemyOnly;
 if(!t.divine&&!['emberling','ashWarden','warden'].includes(e.type)&&!frost)return;
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(p.x+x*z,p.y+y*z,w*z,h*z)},line=(pts,color,w=.04)=>{ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,z*w);ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(p.x+x*z,p.y+y*z):ctx.moveTo(p.x+x*z,p.y+y*z));ctx.stroke()},poly=(pts,color)=>{ctx.fillStyle=color;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(p.x+x*z,p.y+y*z):ctx.moveTo(p.x+x*z,p.y+y*z));ctx.closePath();ctx.fill()};
 ctx.save();
 if(t.divine){
  ctx.strokeStyle='#d3bdff65';ctx.lineWidth=Math.max(1,z*.025);ctx.beginPath();ctx.ellipse(p.x,p.y+z*.35,z*.54,z*.2,0,0,Math.PI*2);ctx.stroke();
  if(e.type==='godEmissary'){
   poly([[-.33,.32],[-.2,-.3],[0,-.58],[.2,-.3],[.33,.32],[0,.16]],'#51436e');poly([[-.15,-.33],[0,-.58],[.15,-.33],[0,-.14]],'#f3edff');
   line([[-.24,.18],[0,-.02],[.24,.18]],'#dfc77b');line([[.4,.32],[.4,-.65]],'#e9d796');poly([[.4,-.82],[.52,-.66],[.4,-.5],[.28,-.66]],'#d4beff');
   for(const side of [-1,1])line([[side*.22,-.24],[side*.5,-.46],[side*.67,-.16],[side*.43,.02]],'#c9b7ec',.035);
  }else if(e.type==='godKnight'||e.type==='godGuard'){
   rect(-.25,-.22,.5,.43,'#443b61');poly([[-.37,-.22],[-.2,-.35],[-.08,-.18],[-.17,.03],[-.4,-.02]],'#9585bc');poly([[.1,-.18],[.24,-.35],[.4,-.2],[.39,.02],[.19,.02]],'#9585bc');
   rect(-.18,-.44,.36,.24,'#514969');rect(-.12,-.35,.24,.04,'#ffe4a7');line([[0,-.41],[0,-.13],[.17,.08]],'#d8c18b');
   poly([[-.43,-.06],[-.22,-.06],[-.22,.26],[-.33,.4],[-.46,.2]],'#65527d');line([[-.4,.01],[-.27,.01],[-.3,.22],[-.35,.27],[-.4,.01]],'#e4d397');
   line([[.38,.26],[.48,-.57]],'#fbefc3',.065);line([[.27,-.03],[.53,.01]],'#bea66d',.07);
  }else if(e.type==='godArcher'){
   poly([[-.23,.25],[-.2,-.38],[0,-.57],[.22,-.37],[.24,.25]],'#5b487c');rect(-.1,-.39,.2,.11,'#f0e4bd');rect(-.07,-.35,.14,.025,'#352c49');
   line([[.3,-.5],[.58,-.15],[.48,.24],[.26,.41]],'#eedc9d',.06);line([[.3,-.5],[.26,.41]],'#b7a0e3',.025);line([[.02,-.04],[.65,-.04]],'#e8dcff',.035);
  }else if(e.type==='godCannoneer'){
   rect(-.46,-.08,.92,.4,'#473b60');rect(-.31,-.15,.62,.1,'#c9b183');rect(-.12,-.52,.24,.55,'#9288aa');rect(-.16,-.6,.32,.13,'#44374e');rect(-.08,-.58,.16,.09,'#f0dca0');line([[-.34,.1],[-.19,.18],[0,.08],[.21,.18],[.35,.1]],'#bda0e9');
  }else{
   rect(-.2,-.19,.4,.4,'#75618f');rect(-.23,-.43,.46,.17,'#625574');rect(-.15,-.34,.3,.04,'#ffe6ac');rect(-.05,-.6,.1,.18,'#e3d5ad');line([[-.15,-.1],[.15,-.1]],'#e2c98a');line([[-.15,.03],[.15,.03]],'#baa2d7');
  }
 }else if(e.type==='emberling'){
  poly([[-.28,.3],[-.33,-.1],[-.12,-.29],[-.17,-.6],[.06,-.39],[.18,-.65],[.26,-.29],[.33,.11],[.19,.32]],'#5c3026');
  poly([[-.16,-.12],[-.03,-.45],[.08,-.21],[.2,-.4],[.17,-.04]],'#f79542');rect(-.16,-.04,.09,.055,'#ffe1a3');rect(.07,-.04,.09,.055,'#ffe1a3');line([[0,.02],[-.07,.14],[.03,.24]],'#ef8d3c');
 }else if(e.type==='ashWarden'){
  poly([[-.37,.31],[-.43,-.16],[-.2,-.36],[0,-.45],[.3,-.29],[.44,-.05],[.33,.34]],'#48403a');rect(-.17,-.43,.34,.18,'#5f5345');rect(-.13,-.34,.26,.04,'#ffc17c');
  line([[-.15,-.19],[-.04,-.04],[-.1,.11],[.06,.28]],'#e7944e');poly([[-.48,-.03],[-.23,-.13],[-.16,.19],[-.32,.43],[-.53,.18]],'#645346');line([[-.43,.02],[-.28,.01],[-.32,.22]],'#c17745');line([[.4,.3],[.45,-.47]],'#bfc1b1',.09);
 }else if(e.type==='warden'){
  rect(-.22,-.2,.44,.42,'#d8c687');rect(-.19,-.44,.38,.23,'#ab9967');rect(-.13,-.35,.26,.035,'#f4f3d0');poly([[-.44,-.12],[-.2,-.12],[-.2,.22],[-.33,.35],[-.48,.18]],'#dcca8a');line([[-.34,-.03],[-.34,.2]],'#fff2bf');line([[.31,.25],[.44,-.54]],'#fff5c9',.055);
 }
 if(frost){rect(-.21,-.19,.42,.16,'#7fa9bb');poly([[-.31,-.09],[-.3,-.38],[-.12,-.13]],'#b8e5f2');poly([[.15,-.11],[.3,-.43],[.36,-.07]],'#95cddd');rect(-.16,-.42,.32,.1,'#bfdce4');line([[-.11,-.1],[.02,.09],[.12,-.04]],'#d9f7ff',.025)}
 ctx.restore();
}

function drawStormSupport(e,p,z){
 const healer=e.type==='cloudweaver',rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(p.x+x*z,p.y+y*z,w*z,h*z)},line=(pts,c,w=.04)=>{ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,z*w);ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(p.x+x*z,p.y+y*z):ctx.moveTo(p.x+x*z,p.y+y*z));ctx.stroke()};ctx.save();
 ctx.fillStyle='#a1dbff15';ctx.beginPath();ctx.ellipse(p.x,p.y,z*.7,z*.48,0,0,Math.PI*2);ctx.fill();
 if(healer){ctx.fillStyle='#4f697f';ctx.beginPath();ctx.moveTo(p.x,p.y-z*.55);ctx.lineTo(p.x+z*.3,p.y+z*.29);ctx.lineTo(p.x,p.y+z*.17);ctx.lineTo(p.x-z*.3,p.y+z*.29);ctx.closePath();ctx.fill();rect(-.1,-.37,.2,.07,'#dff8ef');line([[-.35,-.16],[0,-.3],[.35,-.16]],'#b4dbe6');line([[0,-.06],[0,.16]],'#b4f0d6',.065);line([[-.1,.05],[.1,.05]],'#b4f0d6',.065);ctx.strokeStyle='#b4f0d6aa';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x,p.y-z*.52,z*.3,z*.1,0,0,Math.PI*2);ctx.stroke()}
 else{rect(-.49,-.18,.98,.52,'#344a5c');rect(-.54,.24,.23,.2,'#172a37');rect(.31,.24,.23,.2,'#172a37');rect(-.23,-.44,.46,.5,'#65869b');rect(-.14,-.69,.28,.36,'#b2d1d9');rect(-.18,-.74,.36,.12,'#253a4b');rect(-.09,-.72,.18,.08,'#f6edb0');line([[-.35,-.02],[-.15,.13],[.02,-.05],[.2,.13],[.36,-.02]],'#f3e7a3',.06)}
 ctx.fillStyle='#14201d';ctx.fillRect(p.x-z*.5,p.y+z*.57,z,3);ctx.fillStyle='#dd8376';ctx.fillRect(p.x-z*.5,p.y+z*.57,z*Math.max(0,e.hp/upgradeStats(e).hp),3);ctx.restore();
}
function drawStormCitadel(e,p,z){
 ctx.save();ctx.fillStyle='#293f51';ctx.fillRect(p.x-z*.75,p.y-z*.75,z*1.5,z*1.5);ctx.strokeStyle='#95bfd3';ctx.lineWidth=Math.max(1,z*.04);ctx.strokeRect(p.x-z*.75,p.y-z*.75,z*1.5,z*1.5);ctx.fillStyle='#172b38';ctx.fillRect(p.x-z*.15,p.y+z*.16,z*.3,z*.58);
 for(const dx of [-.48,0,.48]){ctx.fillStyle='#65879d';ctx.fillRect(p.x+z*(dx-.11),p.y-z*.93,z*.22,z*.5);ctx.fillStyle='#e9edb2';ctx.fillRect(p.x+z*(dx-.04),p.y-z*1.03,z*.08,z*.17)}
 ctx.strokeStyle='#d8edb2';ctx.lineWidth=Math.max(1,z*.05);ctx.beginPath();ctx.moveTo(p.x+z*.12,p.y-z*.6);ctx.lineTo(p.x-z*.12,p.y-z*.12);ctx.lineTo(p.x+z*.15,p.y-z*.12);ctx.lineTo(p.x-z*.08,p.y+z*.21);ctx.stroke();ctx.restore();
}

function drawStormTrooper(e,p,z){
 if(e.type==='cloudweaver'||e.type==='thunderRam'){drawStormSupport(e,p,z);return}
 const caster=e.type==='thunderAcolyte',rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(p.x+x*z,p.y+y*z,w*z,h*z)},line=(pts,c,w=.045)=>{ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,z*w);ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(p.x+x*z,p.y+y*z):ctx.moveTo(p.x+x*z,p.y+y*z));ctx.stroke()};
 ctx.save();ctx.fillStyle='#7fcbff12';ctx.beginPath();ctx.arc(p.x,p.y,z*.65,0,Math.PI*2);ctx.fill();ctx.fillStyle=caster?'#304d65':'#3c5366';ctx.beginPath();ctx.moveTo(p.x-z*.32,p.y+z*.4);ctx.lineTo(p.x-z*.22,p.y-z*.34);ctx.lineTo(p.x,p.y-z*.57);ctx.lineTo(p.x+z*.22,p.y-z*.34);ctx.lineTo(p.x+z*.32,p.y+z*.4);ctx.closePath();ctx.fill();
 rect(-.12,-.35,.24,.06,'#f3edb4');line([[0,-.15],[-.1,.05],[.1,.05],[0,.27]],'#e5e9ac');
 if(caster){line([[.4,.36],[.4,-.67]],'#a4cbdc',.06);line([[.4,-.85],[.3,-.64],[.49,-.64],[.38,-.4]],'#fff1a2',.06);line([[-.23,.15],[-.35,.3],[-.2,.36]],'#8dc5e1')}
 else{rect(-.4,-.2,.24,.21,'#92bbce');rect(.16,-.2,.24,.21,'#92bbce');rect(-.43,.02,.2,.33,'#2b4056');line([[-.39,.05],[-.29,.16],[-.38,.25]],'#e9e5a2');line([[.32,.28],[.46,-.47]],'#d4ecf0',.065);line([[.37,-.33],[.29,-.13],[.47,-.17]],'#fff1a2',.04)}
 const hp=upgradeStats(e).hp;ctx.fillStyle='#14201d';ctx.fillRect(p.x-z*.5,p.y+z*.56,z,3);ctx.fillStyle='#dd8376';ctx.fillRect(p.x-z*.5,p.y+z*.56,z*Math.max(0,e.hp/hp),3);ctx.restore();
}

function drawEntity(e,alpha){const blend=state.pvp&&e.renderFrom?Math.min(1,Math.max(0,(performance.now()-e.renderAt)/500)):1,drawX=e.renderFrom?e.renderFrom.x+(e.x-e.renderFrom.x)*blend:e.x,drawY=e.renderFrom?e.renderFrom.y+(e.y-e.renderFrom.y)*blend:e.y;let p=screen(drawX,drawY),t=upgradeStats(e),z=cam.z*entitySizeScale(e),margin=Math.max(50,z*1.5);if(p.x< -margin||p.y< -margin||p.x>width+margin||p.y>height+margin)return;const reforming=e.transformUntil>state.time||e.waterReformUntil>state.time||e.coldReformUntil>state.time||e.revolutionaryReformUntil>state.time;ctx.globalAlpha=alpha*(phased(e)&&!reforming?.3:1);const color=t.divine?'#d6b6ff':e.side===0?(window.FrontierShop?.color(window.FrontierAppearance?.friendlyColor||'#8cc5df')||window.FrontierAppearance?.friendlyColor||'#8cc5df'):(window.FrontierAppearance?.enemyColor||'#e69883');if(phased(e)&&e.side!==0&&!state.spectator&&!reforming)return;if(e.type==='lavaLord'){drawRevolutionary(e,p,cam.z*entitySizeScale(e));ctx.globalAlpha=1;return}if(t.revolution){drawRevolutionMob(e,p,cam.z);ctx.globalAlpha=1;return}if(t.frostArmy){drawFrostArmy(e,p,cam.z);ctx.globalAlpha=1;return}if(t.water){drawWaterEntity(e,p,cam.z);ctx.globalAlpha=1;return}if(t.storm){drawStormEntity(e,p,cam.z);ctx.globalAlpha=1;return}if(selected.has(e.id)&&e.type==='sniper'){ctx.strokeStyle='#8cc5df88';ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,sniperRange(e)*z,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#e6988388';ctx.beginPath();ctx.arc(p.x,p.y,3*z,0,Math.PI*2);ctx.stroke()}if(selected.has(e.id)){ctx.strokeStyle='#d6eaa0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,z*.65,0,Math.PI*2);ctx.stroke()}ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(p.x,p.y+z*.25,z*.45,z*.23,0,0,Math.PI*2);ctx.fill();const design=window.FrontierAppearance?.unitDesign||'classic';ctx.fillStyle=color;if(design!=='classic'){drawArmyToken(e,p,z,color,design)}else if(t.speed){ctx.fillRect(p.x-z*.22,p.y-z*.17,z*.44,z*.47);ctx.fillStyle='#e1d9b8';ctx.fillRect(p.x-z*.16,p.y-z*.43,z*.32,z*.26);if(e.type==='banner'){ctx.fillStyle='#c9dc8c';ctx.fillRect(p.x+z*.3,p.y-z*.8,z*.4,z*.3);ctx.fillRect(p.x+z*.27,p.y-z*.8,z*.06,z)}}else{let size=e.type==='castle'?1.5:.85;ctx.fillRect(p.x-z*size/2,p.y-z*size/2,z*size,z*size);ctx.fillStyle='#1c2c29';ctx.fillRect(p.x-z*.12,p.y,z*.24,z*.4);for(let k=-1;k<=1;k++){ctx.fillStyle=color;ctx.fillRect(p.x+k*z*.35-z*.12,p.y-z*size/2-z*.2,z*.24,z*.25)}}if(design==='classic')drawEquipment(t.divine?{...e,type:e.type==='godKnight'?'knight':e.type==='godEmissary'?'mage':e.type==='godArcher'?'archer':e.type==='godCannoneer'?'cannoneer':e.type==='godGuard'?'knight':'soldier'}:e,p,z,color);window.FrontierShop?.draw(ctx,e,p,z);if(window.FrontierAppearance?.style==='slate'){ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,z*.08);ctx.beginPath();const r=z*(t.speed?.5:.72);for(let k=0;k<6;k++){const angle=k*Math.PI/3,q={x:p.x+Math.cos(angle)*r,y:p.y+Math.sin(angle)*r};if(!k)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y)}ctx.closePath();ctx.stroke()}else if(window.FrontierAppearance?.style==='parchment'&&!t.speed){ctx.fillStyle=e.side===0?'#426c81':'#9c5d47';ctx.beginPath();ctx.moveTo(p.x-z*.6,p.y-z*.4);ctx.lineTo(p.x,p.y-z*.95);ctx.lineTo(p.x+z*.6,p.y-z*.4);ctx.fill()}if(e.type==='lavaLord'){
ctx.fillStyle='#ff642622';ctx.beginPath();ctx.arc(p.x,p.y,z*1.15,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#342a28';ctx.strokeStyle='#c76432';ctx.lineWidth=Math.max(1,z*.045);
ctx.beginPath();const rock=[[-.6,.55],[-.66,-.18],[-.48,-.68],[-.32,-.91],[-.15,-.65],[.06,-.84],[.23,-.64],[.45,-.94],[.54,-.57],[.67,-.16],[.58,.55]];
rock.forEach(([x,y],i)=>i?ctx.lineTo(p.x+x*z,p.y+y*z):ctx.moveTo(p.x+x*z,p.y+y*z));ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle='#ff9b40';ctx.lineWidth=Math.max(1,z*.035);
for(const crack of [[[-.37,-.5],[-.21,-.22],[-.29,.01],[-.1,.29],[-.13,.54]],[[.33,-.52],[.2,-.2],[.33,.05],[.2,.25],[.31,.54]],[[-.57,.1],[-.37,.18],[-.29,.01]]]){ctx.beginPath();crack.forEach(([x,y],i)=>i?ctx.lineTo(p.x+x*z,p.y+y*z):ctx.moveTo(p.x+x*z,p.y+y*z));ctx.stroke()}
ctx.fillStyle='#191c1b';ctx.fillRect(p.x-z*.28,p.y-z*.43,z*.56,z*.19);
ctx.fillStyle='#ffe5a0';ctx.fillRect(p.x-z*.22,p.y-z*.38,z*.14,z*.045);ctx.fillRect(p.x+z*.08,p.y-z*.38,z*.14,z*.045);
}drawExclusiveDetails(e,p,z);if(z>=12){ctx.fillStyle=e.side===0?'#d8eef2':'#ffe0cf';ctx.font=`bold ${Math.max(9,z*.4)}px monospace`;ctx.textAlign='center';ctx.fillText(e.type==='castle'?'♛':(t.mark||e.type[0].toUpperCase()),p.x,p.y-z*.65)}if(frostyActive()&&e.side===challengeSide()&&(e.frozen>0||e.cold||e.frostUnsupplied)){ctx.save();ctx.strokeStyle=e.frozen>0?'#b9ecff':'#70afd0bb';ctx.lineWidth=e.frozen>0?2:1.3;ctx.setLineDash(e.frostUnsupplied?[3,4]:[]);ctx.beginPath();ctx.arc(p.x,p.y,z*.62,0,Math.PI*2);if(e.frozen>0){ctx.fillStyle='#99dfff0c';ctx.fill()}ctx.stroke();ctx.restore()}if(waterActive()&&e.soakedUntil>state.time){ctx.strokeStyle='#75d6deaa';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x,p.y+z*.4,z*.48,z*.17,0,0,Math.PI*2);ctx.stroke()}if(e.hp<t.hp||selected.has(e.id)){ctx.fillStyle='#101814';ctx.fillRect(p.x-z*.5,p.y+z*.55,z,3);ctx.fillStyle=e.side===0?'#abd78d':'#dd8376';ctx.fillRect(p.x-z*.5,p.y+z*.55,z*Math.max(0,e.hp/t.hp),3)}if(!t.speed&&!e.supplied&&!e.frostUnsupplied){ctx.fillStyle='#f1bd64';ctx.fillText('!',p.x+z*.5,p.y)}ctx.globalAlpha=1}
function drawArmyToken(e,p,z,color,design){
 const t=upgradeStats(e),r=z*(t.speed?.48:e.type==='castle'?.9:.65);ctx.fillStyle=color;ctx.strokeStyle='#101e20';ctx.lineWidth=Math.max(1,z*.07);ctx.beginPath();
 if(design==='heraldic'){ctx.moveTo(p.x-r,p.y-r);ctx.lineTo(p.x+r,p.y-r);ctx.lineTo(p.x+r*.85,p.y+r*.25);ctx.lineTo(p.x,p.y+r);ctx.lineTo(p.x-r*.85,p.y+r*.25);ctx.closePath()}
 else if(t.speed)ctx.arc(p.x,p.y,r,0,Math.PI*2);else ctx.rect(p.x-r,p.y-r,r*2,r*2);
 ctx.fill();ctx.stroke();ctx.strokeStyle='#ffffff66';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x-r*.6,p.y-r*.55);ctx.lineTo(p.x+r*.6,p.y-r*.55);ctx.stroke();
 const label={soldier:'S',scout:'SC',banner:'B',archer:'A',knight:'K',siege:'SG',rider:'R',medic:'+',cannoneer:'C',thief:'T',mage:'M',spawner:'BC',woodcutter:'W',miner:'MN',tower:'TW',wall:'WL',cannon:'CN',guard:'G',charger:'Z',bank:'$',sniper:'SN',beacon:'+',castle:'HQ'}[e.type]||'?';
 const rgb=color.slice(1).match(/../g)?.map(v=>parseInt(v,16))||[140,197,223];ctx.fillStyle=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>145?'#142023':'#ffffff';ctx.font='bold '+Math.max(8,z*(label.length>1?.32:.5))+'px sans-serif';ctx.textAlign='center';ctx.fillText(label,p.x,p.y+z*.15);
}
function drawEquipment(e,p,z,color){
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(p.x+x*z,p.y+y*z,w*z,h*z)};
 const line=(x,y,a,b,c,w=.07)=>{ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,z*w);ctx.beginPath();ctx.moveTo(p.x+x*z,p.y+y*z);ctx.lineTo(p.x+a*z,p.y+b*z);ctx.stroke()};
 const t=upgradeStats(e);
 if(t.speed){
  rect(-.2,.2,.13,.18,'#182623');rect(.07,.2,.13,.18,'#182623');rect(-.15,-.41,.3,.08,'#e0dfcd');
  if(['soldier','knight'].includes(e.type)){rect(-.36,-.08,.2,.32,color);rect(-.32,-.03,.04,.21,'#e8d6a0');line(.27,.15,.42,-.48,'#e9e8d5');line(.25,-.05,.43,.02,'#b8a36b')}
  if(['rider','knight'].includes(e.type)){rect(-.38,.06,.76,.25,'#886346');rect(.2,-.12,.2,.37,'#a58358');rect(-.3,.3,.09,.22,'#443b2e');rect(.23,.3,.09,.22,'#443b2e')}
  if(e.type==='archer'||e.type==='scout'){line(.3,-.4,.48,-.05,'#d1b47b');line(.48,-.05,.3,.32,'#d1b47b');line(.3,-.4,.3,.32,'#eee4b8',.025)}
  if(e.type==='woodcutter'||e.type==='miner'){line(.28,.25,.45,-.5,'#bd9b70');rect(.3,-.5,.36,.14,e.type==='miner'?'#b9c8ce':'#ded8b5')}if(e.type==='medic'){rect(-.06,-.1,.12,.35,'#f0edcf');rect(-.17,.01,.34,.12,'#f0edcf')}
  if(e.type==='mage'){line(.35,.3,.35,-.65,'#b69b73');rect(.25,-.7,.2,.2,'#c6a4e4')}
  if(e.type==='thief'){rect(-.2,-.4,.4,.17,'#26333b');rect(-.12,-.28,.24,.07,'#f1d5a0')}
  if(['siege','cannoneer','spawner'].includes(e.type)){rect(-.46,-.1,.92,.45,e.type==='spawner'?'#58774a':'#77654c');rect(-.42,.25,.18,.18,'#252e2b');rect(.24,.25,.18,.18,'#252e2b');rect(-.09,-.5,.18,.55,e.type==='spawner'?'#b8cf89':'#b7bbaa')}
 }else{
  const size=e.type==='castle'?1.5:.85;
  rect(-size/2,-size/2,size,.09,'#e5d8ac');rect(size/2-.12,-size/2,.12,size,'#0003');
  if(e.type==='castle'){rect(-.56,-.88,.12,.55,'#b7b89a');rect(-.44,-.88,.36,.2,color);rect(.25,-.3,.14,.23,'#192c2b');rect(-.4,-.3,.14,.23,'#192c2b')}
  if(['cannon','sniper','tower','guard'].includes(e.type)){rect(-.08,-.65,.16,.5,'#d4d4bc');rect(-.19,-.7,.38,.13,'#839489')}
  if(e.type==='bank'){rect(-.3,-.2,.6,.15,'#d3b86e');rect(-.22,.04,.44,.12,'#d3b86e')}
  if(e.type==='beacon'){rect(-.06,-.35,.12,.5,'#dcebc2');rect(-.23,-.18,.46,.12,'#dcebc2')}
  if(e.type==='charger'){line(-.15,-.35,.12,-.1,'#e9ca77');line(.12,-.1,-.1,.1,'#e9ca77')}
 }
}
function drawMini(){const observation=spectatorObservation(),appearance=window.FrontierAppearance||{},style=appearance.style,background=/^#[0-9a-f]{6}$/i.test(appearance.background||'')?appearance.background:'#101a17',fog=[1,3,5].map(i=>parseInt(background.slice(i,i+2),16));const img=mc.createImageData(N,N);for(let i=0;i<SIZE;i++){let c=!observation.exp[i]?fog:!observation.vis[i]?[31,44,32]:state.features?.[i]===2?[48,102,119]:state.features?.[i]===3?[175,145,94]:state.features?.[i]===5?[150,131,94]:state.features?.[i]===6?[66,103,91]:state.features?.[i]===7?[139,135,93]:state.terrain[i]?[95,103,79]:state.owner[i]===0?(style==='slate'?[54,89,118]:style==='parchment'?[75,119,119]:[63,111,122]):state.owner[i]===1?(style==='slate'?[118,73,88]:style==='parchment'?[138,90,76]:[142,74,60]):(style==='slate'?[57,71,80]:style==='parchment'?[128,121,85]:[60,77,48]);if(frostyActive()&&observation.exp[i])c=state.terrain[i]?[83,105,136]:state.owner[i]===0?[83,156,183]:state.owner[i]===1?[170,114,137]:state.snow?.[i]?[193,213,225]:[124,152,166];if(frostyActive()&&!observation.vis[i]&&observation.exp[i])c=c.map(v=>Math.round(v*.45));img.data.set([...c,255],i*4)}if(!drawMini.tmp){drawMini.tmp=document.createElement('canvas');drawMini.tmp.width=N;drawMini.tmp.height=N}drawMini.tmp.getContext('2d').putImageData(img,0,0);mc.imageSmoothingEnabled=false;mc.drawImage(drawMini.tmp,0,0,224,224);for(const n of state.sites)if(observation.exp[idx(n.x,n.y)]){mc.fillStyle=['#e0c974','#88b96d','#c2c7b6','#a8cce1'][n.type];mc.fillRect(n.x*(224/N)-1,n.y*(224/N)-1,3,3)}for(const e of state.entities)if(e.type==='castle'&&((state.spectator?e.side===observation.side:e.side===0)||observation.vis[idx(e.x,e.y)])){mc.fillStyle=e.side?'#f3a18c':'#b0e4ff';mc.fillRect(e.x*(224/N)-3,e.y*(224/N)-3,6,6)}mc.strokeStyle='#dce8b5';mc.lineWidth=1;mc.strokeRect((cam.x-width/2/cam.z)*(224/N),(cam.y-height/2/cam.z)*(224/N),width/cam.z*(224/N),height/cam.z*(224/N))}
let sniperBuildRange=6,sniperUpgradeId=null;
function sniperControls(){
 $('sniperBuildControls').hidden=!!state.spectator||mode!=='sniper';const e=state.entities.find(e=>selected.size===1&&selected.has(e.id)&&e.side===0&&e.type==='sniper');$('sniperUpgradeControls').hidden=!!state.spectator||!e;if(!e)return;if(sniperUpgradeId!==e.id){sniperUpgradeId=e.id;$('sniperUpgradeRange').value=[6,8,10,12].find(n=>n>sniperRange(e))||12}const range=Number($('sniperUpgradeRange').value),reason=sniperUpgradeError(0,e,range),price=purchaseCost('sniper',range)?.map((n,k)=>Math.max(0,n-purchaseCost('sniper',sniperRange(e))[k]));$('sniperUpgradeInfo').textContent='Current range: '+sniperRange(e)+' tiles. '+(reason||'Upgrade costs '+price.map((n,k)=>n?n+' '+RES[k]:'').filter(Boolean).join(', '));$('upgradeSniper').disabled=!!reason;
}
$('sniperBuildRange').onchange=()=>{const n=Number($('sniperBuildRange').value);sniperBuildRange=Object.hasOwn(SNIPER_PRICES,n)?n:6;draw.placement=null;catalog();ui()};$('sniperUpgradeRange').onchange=()=>ui();$('upgradeSniper').onclick=()=>{const e=state.entities.find(e=>selected.has(e.id)&&e.side===0&&e.type==='sniper');if(e&&command(0,{kind:'upgradeSniper',id:e.id,range:Number($('sniperUpgradeRange').value)})){if(!state.pvp)recalculate();toast('Sniper range upgraded');ui()}else toast('Sniper upgrade needs resources and friendly territory')};
function ui(){if($('speedControl')){$('speedControl').hidden=!!state?.pvp;$('soloSpeed').disabled=!!state?.pvp;}if(!state)return;$('mapDimensions').textContent=N+' × '+N+' · '+(state.gameMode==='war'?'WAR':'CLASSIC')+' · '+MAP_LAYOUTS[state.mapLayout||'balanced'].name+(state.pvp?' · ONLINE':frostyActive()?' · FROSTY MOUNTAINS':'');let income=incomes(0);$('resources').innerHTML=RES.map((r,k)=>`<div class="resource" style="color:${['#ddc477','#92b977','#c4c8b6','#9abbd1'][k]}">${Math.floor(state.money[0][k])} <em>+${income[k].toFixed(1)}</em><small>${r.toUpperCase()}</small></div>`).join('');$('clock').textContent=formatTime(state.time);$('zoom').textContent=Math.round(cam.z/22*100)+'%';$('pause').textContent=paused?'▶ Resume':'Ⅱ Pause';$('log').innerHTML=state.events.join('<br>');$('status').textContent=`${state.entities.filter(e=>e.side===0&&TYPES[e.type].speed).length} units · ${state.sites.filter(n=>n.owner===0).length} sites secured`;
 $('autoOrder').disabled=$('holdOrder').disabled=!state.entities.some(e=>selected.has(e.id)&&TYPES[e.type].speed);for(const button of $('catalog').querySelectorAll('button')){const t=TYPES[button.dataset.type];if(t){button.disabled=false;const missing=purchaseCost(button.dataset.type,sniperBuildRange).map((v,k)=>({name:['Gold','Wood','Stone','Iron'][k],amount:Math.max(0,Math.ceil(v-state.money[0][k]))})).filter(r=>r.amount);button.title=missing.length?'Need '+missing.map(r=>r.amount+' more '+r.name).join(', '):'Select to preview deployment';button.style.opacity=missing.length?'.6':'1'}}if(mode)$('selection').innerHTML=`<b>Deploy ${TYPES[mode].name}</b><br><small>Click friendly land. Esc to cancel.</small>`;else if(selected.size){let units=state.entities.filter(e=>selected.has(e.id));$('selection').innerHTML=`<b>${units.length} selected</b> · ${units.map(e=>TYPES[e.type].name+(e.auto?' (Auto)':' (Manual)')+(e.type==='sniper'?' · '+sniperRange(e)+' tiles':e.type==='bank'?' · '+(e.supplied?(bankRates(e.side).get(e.id)||0):0)+' Gold/s':'')+(frostyActive()?(e.frozen>0?' · Frozen':e.cold?' · Cold':e.frostUnsupplied?' · No supply':''):'')).slice(0,3).join(', ')}<br><small>Click ground to advance; click an enemy to focus it.</small>`}else $('selection').innerHTML='Select a unit to issue an order.<br><small>Shift-click adds units to selection.</small>';spectatorUI();sniperControls();window.FrontierUpgradeUI?.refresh();window.FrontierCommandUI?.refresh();window.FrontierArmyUI?.refresh();window.FrontierEmberUI?.refresh()}
function catalog(){const types=Object.keys(TYPES).sort((a,b)=>Number(['woodcutter','miner'].includes(a))-Number(['woodcutter','miner'].includes(b))).filter(k=>!TYPES[k].enemyOnly&&(!TYPES[k].wrathOnly||wrathActive()&&challengeSide()===0)&&k!=='castle'&&(tab==='units'?TYPES[k].speed:!TYPES[k].speed));$('catalog').innerHTML=types.map((k,i)=>{let t=upgradeStats({type:k,side:0});return `<button class="card ${mode===k?'active':''}" data-type="${k}"><span class="icon">${t.icon}</span><span><b>${t.name}</b><small>${Math.round(t.hp)} HP · ${k==='sniper'?sniperBuildRange+' tiles · 55 damage · 3.5s reload':t.role?t.role:k==='banner'?'Extra territory':k==='scout'?'Extended vision':k==='siege'?'Structure breaker':t.speed?'Mobile claim':'Supply dependent'}</small></span><span class="cost">${purchaseCost(k,sniperBuildRange).map((n,j)=>n?n+RES[j][0].toUpperCase():'').filter(Boolean).join(' ')}<small>${i<10?'['+((i+1)%10)+']':''}</small></span></button>`}).join('');$('catalog').querySelectorAll('button').forEach(b=>b.onclick=()=>{mode=b.dataset.type;selected.clear();catalog();ui()})}
let deploymentCount=1;
$('deployCount').oninput=()=>{const n=Math.max(1,Math.min(100,Math.floor(Number($('deployCount').value)||1)));$('setDeployCount').textContent='Spawn '+n+' unit'+(n===1?'':'s')+' per click'};
$('setDeployCount').onclick=()=>{deploymentCount=Math.max(1,Math.min(100,Math.floor(Number($('deployCount').value)||1)));$('deployCount').value=deploymentCount;$('deployCount').oninput();toast('Choose a unit card, then click your territory to deploy up to '+deploymentCount+' units.')};

let pointer=null,down=null;canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);down={x:e.offsetX,y:e.offsetY,cx:cam.x,cy:cam.y,drag:false,button:e.button,box:window.FrontierArmyUI?.canBox(e)||false,additive:!!e.shiftKey}});canvas.addEventListener('pointermove',e=>{pointer={x:e.offsetX,y:e.offsetY};if(down&&Math.hypot(e.offsetX-down.x,e.offsetY-down.y)>5){down.drag=true;if(down.box){window.FrontierArmyUI?.setBox({x:Math.min(down.x,e.offsetX),y:Math.min(down.y,e.offsetY),w:Math.abs(e.offsetX-down.x),h:Math.abs(e.offsetY-down.y)});return}cam.x=Math.max(0,Math.min(N,down.cx-(e.offsetX-down.x)/cam.z));cam.y=Math.max(0,Math.min(N,down.cy-(e.offsetY-down.y)/cam.z))}});canvas.addEventListener('pointerup',e=>{if(!down)return;const gesture=down;let drag=down.drag;down=null;window.FrontierArmyUI?.setBox(null);if(drag&&gesture.box){const from=world(gesture.x,gesture.y),to=world(e.offsetX,e.offsetY);window.FrontierArmyUI?.selectBox({x1:from.x,y1:from.y,x2:to.x,y2:to.y},gesture.additive);return}if(drag||!started||state.ended||state.spectator)return;let p=world(e.offsetX,e.offsetY);if(!inside(p.x,p.y))return;if(window.FrontierCommandUI?.mapClick(p,e)){ui();return}if(e.button===2&&mode){mode=null;catalog();return}if(mode){p={x:Math.floor(p.x)+.5,y:Math.floor(p.y)+.5};const reason=placementError(0,mode,p.x,p.y,sniperBuildRange);if(reason){toast(reason);return}if(command(0,{kind:'buy',type:mode,count:TYPES[mode].speed?deploymentCount:1,range:mode==='sniper'?sniperBuildRange:undefined,x:p.x,y:p.y})){if(!window.FrontierNetwork?.active)recalculate();toast(window.FrontierNetwork?.active?'Deployment requested':TYPES[mode].name+(TYPES[mode].speed&&deploymentCount>1?' batch deployed':' deployed'))}else toast('Needs resources and valid friendly ground. Towers need their full claim area.');ui();return}const enemy=state.entities.filter(a=>a.side!==0&&a.hp>0&&!phased(a)&&state.visible[0][idx(a.x,a.y)]&&dist(a,p)<entityPickRadius(a)).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(enemy){if(selected.size){command(0,{kind:'focus',ids:[...selected],targetId:enemy.id})}else window.FrontierCommandUI?.inspect(enemy.id);ui();return}let hit=state.entities.filter(a=>a.side===0&&dist(a,p)<entityPickRadius(a)).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(hit&&e.button===0){if(!e.shiftKey)selected.clear();selected.add(hit.id)}else if(selected.size){command(0,{kind:'move',ids:[...selected],x:p.x,y:p.y})}else toast('Select a unit or choose a recruitment card');ui()});canvas.addEventListener('pointercancel',()=>{down=null;window.FrontierArmyUI?.setBox(null)});canvas.oncontextmenu=e=>e.preventDefault();canvas.addEventListener('wheel',e=>{e.preventDefault();let before=world(e.offsetX,e.offsetY);cam.z=Math.max(5,Math.min(42,cam.z*(e.deltaY>0?.9:1.1)));let after=world(e.offsetX,e.offsetY);cam.x+=before.x-after.x;cam.y+=before.y-after.y;ui()},{passive:false});mini.onclick=e=>{let r=mini.getBoundingClientRect();cam.x=(e.clientX-r.left)/r.width*N;cam.y=(e.clientY-r.top)/r.height*N};
function pause(){if(state.pvp){toast('Online matches run in real time');return}if(!started||state.ended)return;paused=!paused;ui()}function home(){const c=state.entities.find(e=>e.side===0&&e.type==='castle');if(c){cam.x=c.x;cam.y=c.y}}$('home').onclick=home;$('plus').onclick=()=>{cam.z=Math.min(42,cam.z*1.2);ui()};$('minus').onclick=()=>{cam.z=Math.max(5,cam.z/1.2);ui()};$('pause').onclick=pause;$('save').onclick=()=>save();$('select').onclick=()=>{mode=null;catalog();ui()};$('units').onclick=()=>{tab='units';mode=null;$('units').classList.add('active');$('buildings').classList.remove('active');catalog()};$('buildings').onclick=()=>{tab='buildings';mode=null;$('buildings').classList.add('active');$('units').classList.remove('active');catalog()};let guidePaused=true;$('help').onclick=()=>{guidePaused=paused;paused=true;$('guide').showModal()};$('closeGuide').onclick=()=>$('guide').close();$('guide').onclose=()=>{paused=guidePaused;ui()};
window.addEventListener('keydown',e=>{if(['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName)||(e.target.tagName==='BUTTON'&&[' ','Enter'].includes(e.key))||e.target.isContentEditable||document.querySelector?.('dialog[open]'))return;if(window.FrontierArmyUI?.keyDown(e))return;if(e.ctrlKey||e.metaKey||e.altKey)return;if(window.FrontierCommandUI?.keyDown(e))return;keys[e.key.toLowerCase()]=true;if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();if(e.repeat||!started||document.querySelector?.('dialog[open]'))return;if(e.key===' ')pause();if(e.key.toLowerCase()==='h')home();if(state.spectator)return;if(e.key==='Escape'||e.key.toLowerCase()==='s'){mode=null;selected.clear();catalog()}if(e.key.toLowerCase()==='t')$(tab==='units'?'buildings':'units').click();if(/^[0-9]$/.test(e.key))$('catalog').querySelectorAll('button')[e.key==='0'?9:Number(e.key)-1]?.click()});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);window.addEventListener('blur',()=>keys={});
function begin(restore){if(!restore&&$('gameMode')?.value==='war'&&!window.FrontierCrowns?.hasUnlock('war')){window.FrontierShop?.open();return}if(!restore)makeGame();else if(!load()){toast('No valid saved campaign');return}if(!restore||!state.matchStatistics)initSpectatorStatistics(true);else state.soloStatistics=true;window.FrontierCrowns?.startMatch(state,restore);started=true;paused=false;$('intro').close();home();catalog();ui();event('Expedition launched. Scout beyond the border.');toast('Recruit units on blue land, then select and send them into the fog.')}
$('autoOrder').onclick=()=>{command(0,{kind:'auto',ids:[...selected]});ui()};
$('holdOrder').onclick=()=>{command(0,{kind:'hold',ids:[...selected]});ui()};
$('titleScreen').onclick=()=>{if(state.pvp){$('lobby').showModal();toast('Leave the online match before returning to the title screen');return}if(!state.ended)save(false);paused=true;started=false;mode=null;selected.clear();try{$('continue').disabled=!localStorage.getItem('frontier-v6')}catch{$('continue').disabled=true}$('intro').showModal();ui()};$('start').onclick=()=>begin(false);$('continue').onclick=()=>begin(true);makeGame(731045);catalog();ui();$('intro').showModal();try{$('continue').disabled=!localStorage.getItem('frontier-v6')}catch{$('continue').disabled=true}
let soloSpeed=1;$('soloSpeed').oninput=()=>{const value=Number($('soloSpeed').value);soloSpeed=Number.isFinite(value)?Math.max(.25,Math.min(5,value)):1;$('speedValue').textContent=soloSpeed+'×'};let last=performance.now();function frame(now){let dt=Math.min(.15,(now-last)/1000);last=now;if(started&&!$('guide').open){let speed=400/cam.z*dt;if(keys.w||keys.arrowup)cam.y-=speed;if(keys.s||keys.arrowdown)cam.y+=speed;if(keys.a||keys.arrowleft)cam.x-=speed;if(keys.d||keys.arrowright)cam.x+=speed;cam.x=Math.max(0,Math.min(N,cam.x));cam.y=Math.max(0,Math.min(N,cam.y));if(!paused&&!window.FrontierNetwork?.active){acc+=dt*soloSpeed;while(acc>=.1){tick(.1);acc-=.1}}}if(now>toastUntil)$('toast').style.opacity=0;if(now-lastUI>300){ui();lastUI=now}draw();window.FrontierSound?.update({state,started,paused:paused||$('guide').open,cam,width,height,replay:!!window.FrontierReplays?.watching,view:state.spectator?$('spectatorView').value:'blue'});requestAnimationFrame(frame)}requestAnimationFrame(frame);
// Exposed for deterministic simulation verification, not required by the renderer.
window.Frontier={get selectedIds(){return [...selected]},upgradeStats,upgradeRecord,upgradeCost,upgradeError,attackRange,sightRange,purchaseCost,bankRates,makeGame,makeBotMatch,setSpectatorResources,restoreSpectatorResources,tick,command,recalculate,pathfind,get state(){return state},TYPES,
 receive(snapshot){const first=!state.pvp,previous=new Map(state.entities.map(e=>[e.id,e])),now=performance.now();for(const e of snapshot.entities){const old=previous.get(e.id);if(old&&!first){const blend=old.renderFrom?Math.min(1,Math.max(0,(now-old.renderAt)/500)):1;e.renderFrom={x:old.renderFrom?old.renderFrom.x+(old.x-old.renderFrom.x)*blend:old.x,y:old.renderFrom?old.renderFrom.y+(old.y-old.renderFrom.y)*blend:old.y};e.renderAt=now}}if(snapshot.unitStats)for(const [k,v]of Object.entries(snapshot.unitStats))if(TYPES[k])Object.assign(TYPES[k],v);state=snapshot;N=state.mapSize;SIZE=N*N;started=true;paused=false;$('intro').close();$('pause').disabled=true;$('save').disabled=true;$('mapDimensions').textContent=N+' × '+N+' · ONLINE MATCH';if(first){$('lobby')?.close();drawMini.tmp=null;selected.clear();home();catalog()}ui();if(state.ended&&!$('ending').open){$('result').textContent=state.winner===-1?'Draw.':state.winner===0?'Victory.':'Your crown has fallen.';$('resultText').textContent='Online match complete.';$('ending').showModal();window.FrontierCrowns?.awardPvPResult(state)}}
};
