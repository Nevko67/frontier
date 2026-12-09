'use strict';
// Shared v6 upgrade rules. The same source runs in solo, simulation and the server.
const UPGRADE_PATHS={
 soldier:[['Shield Infantry','Protection against ranged hits'],['Veteran','Stronger sustained melee combat'],['Pioneer','More claim and faster site capture']],
 scout:[['Pathfinder','Ignore forest slowdown'],['Lookout','Greater vision'],['Courier','Nearby allies move faster']],
 banner:[['Standard Bearer','Wider territory claim'],['Rally Banner','Nearby allies reload faster'],['Shelter Banner','Cold and freeze protection',true]],
 archer:[['Marksman','Stronger precise shots'],['Volley Archer','Shoot multiple separate targets'],['Skirmisher','Faster movement']],
 knight:[['Bulwark','More health and armor'],['Duelist','Bonus damage against tough enemies'],['Vanguard','A charged opening strike after moving']],
 siege:[['Battering Engine','Shorter reach, stronger building damage'],['Artillery','Longer reach and slower movement'],['Sapper','Hits expose structures to extra damage']],
 rider:[['Raider','Extra damage to workers and support'],['Lancer','A powerful charge against ranged troops'],['Outrider','Faster movement and site capture']],
 medic:[['Surgeon','Stronger single-target healing'],['Field Hospital','Heal several allies'],['Cleanser','Clear coldness and shorten freezes',true]],
 cannoneer:[['Shrapnel','Stronger splash against troops'],['Armor Breaker','Powerful direct hits'],['Mortar Crew','Long reach with slower reload']],
 thief:[['Silent Profit','Higher income from castle theft'],['Phantom','First hit triggers a one-time phase'],['Fleetfoot','Higher movement speed']],
 mage:[['Pyromancer','Hits burn enemies over time'],['Stormcaller','Shots jump to separate nearby enemies'],['Frostbinder','Hits slow enemies',true]],
 spawner:[['War Brood','More Soldiers and a ranged Carrier attack'],['Phantom Brood','Produces Archers with one-time phasing'],['Royal Brood','Produces Knights and heals its children']],
 woodcutter:[['Forester','Higher Wood production'],['Expedition Crew','More durable, faster workers'],['Carpenter','Repair nearby buildings']],
 miner:[['Quarry Specialist','More Stone production'],['Iron Specialist','More Iron production'],['Prospector','Faster travel and wider sight']],
 tower:[['Garrison','Durable frontline defense'],['Repeater','Faster but weaker shots'],['Watchtower','Greater sight and territory']],
 wall:[['Spiked Wall','Small retaliation against melee attackers'],['Bastion Wall','More health and armor'],['Regenerating Wall','Self-heal after avoiding damage']],
 cannon:[['Siege Battery','Stronger building damage'],['Bombardment','Larger splash radius'],['Quickloader','Faster but weaker shots']],
 guard:[['Sentinel','Better sight and anti-Thief damage'],['Jailer','Hits slow enemies'],['Bodyguard','Protect nearby workers and support']],
 charger:[['Siphon','Drain more Gold'],['Suppressor','Stronger movement slow'],['Disruptor','Slow attacks instead of movement']],
 bank:[['Vault','More durable and theft-resistant'],['Exchange','Trade some Gold income for Wood'],['Treasury','Improve yield without removing diminishing returns']],
 sniper:[['Deadeye','Stronger shots with slower reload'],['Overwatch','Prioritize support units'],['Suppressive Shot','Weaker shots slow their target']],
 beacon:[['Workshop','Stronger single-building repairs'],['Restoration Field','Repair several buildings'],['Winter Hearth','Wider shelter and freeze protection',true]]
};
function upgradeRecord(e){return TYPES[e.type].speed?(state.research?.[e.side]?.[e.type]||{level:1,branch:0}):{level:e.upgradeLevel||1,branch:e.upgradeBranch||0}}
function phased(e){return (e.phaseUntil||0)>state.time}
function upgradeStats(e,preview){
 const base=e.type==='lavaLord'?{...TYPES[e.type],hp:e.revolutionaryForm===2?8000:6000,speed:e.revolutionaryForm===2?.25:.35}:TYPES[e.type],u=preview||upgradeRecord(e),level=u.level||1,b=u.branch||0,advanced=level===5;
 if(level===1&&!e.broodVariant&&!e.rally&&!e.attackSlow)return base;
 const t={...base},general=1+.1*(Math.min(level,3)-1);t.hp*=general;if(t.dmg)t.dmg*=general;
 const choose=(a,b)=>advanced?b:a;let reload=1;
 if(level>=4){switch(e.type){
 case 'soldier':if(b===2){t.dmg*=choose(1.3,1.5);t.hp*=choose(1.1,1.2)}if(b===3){t.claim+=choose(1,2);t.capture=choose(1.25,1.5)}break;
 case 'scout':if(b===1)t.forestImmune=true;if(b===2)t.vision=(t.vision||9)+choose(3,5);break;
 case 'banner':if(b===1)t.claim+=choose(1.5,2.5);break;
 case 'archer':if(b===1){t.dmg*=choose(1.4,1.7);t.range+=choose(.5,1)}if(b===2){t.extraTargets=choose(1,2);t.dmg*=choose(.65,.55)}if(b===3)t.speed*=choose(1.25,1.45);break;
 case 'knight':if(b===1){t.hp*=choose(1.2,1.4);t.damageTaken=choose(.75,.6)}break;
 case 'siege':if(b===1){t.range=2.5;t.buildingBonus=choose(1.7,2.2)}if(b===2){t.range+=choose(2,3);t.speed*=.8;reload=1.3}break;
 case 'rider':if(b===3){t.speed*=choose(1.2,1.4);t.capture=choose(1.3,1.6)}break;
 case 'medic':if(b===1)t.healing=choose(9,12);if(b===2){t.healing=3;t.healTargets=choose(3,4)}break;
 case 'cannoneer':if(b===1){t.splash+=choose(.4,.7);t.splashScale=choose(.55,.7)}if(b===2)t.dmg*=choose(1.45,1.8);if(b===3){t.range+=choose(2,3);reload=choose(1.4,1.6)}break;
 case 'thief':if(b===1)t.theft=choose(9,12);if(b===3)t.speed*=choose(1.3,1.6);break;
 case 'spawner':if(b===1){t.dmg=choose(12,18);t.range=4;reload=1.5}break;
 case 'woodcutter':if(b===1)t.gatherWood=choose(1.05,1.4);if(b===2){t.speed*=choose(1.2,1.4);t.hp*=choose(1.3,1.6)}break;
 case 'miner':if(b===1)t.gatherStone=choose(.85,1.2);if(b===2)t.gatherIron=choose(.45,.65);if(b===3){t.speed*=choose(1.3,1.5);t.vision=choose(11,13)}break;
 case 'tower':if(b===1){t.hp*=choose(1.4,1.7);t.damageTaken=choose(.9,.8)}if(b===2){t.dmg*=choose(.8,.65);reload=choose(.7,.5)}if(b===3){t.vision=choose(13,16);t.claim+=choose(1,2)}break;
 case 'wall':if(b===2){t.hp*=choose(1.45,1.75);if(advanced)t.damageTaken=.85}break;
 case 'cannon':if(b===1)t.buildingBonus=choose(1.5,2);if(b===2)t.splash+=choose(.5,1);if(b===3){reload=choose(.75,.55);t.dmg*=choose(.8,.65)}break;
 case 'guard':if(b===1){t.vision=choose(13,15);t.thiefBonus=choose(1.4,1.8)}break;
 case 'charger':if(b===1)t.drain=choose(3.6,4.8);if(b===2)t.slow=choose(.65,.75);break;
 case 'bank':if(b===1){t.hp*=choose(1.5,2);t.damageTaken=choose(.8,.65)}break;
 case 'sniper':if(b===1){t.dmg*=choose(1.35,1.65);reload=choose(1.2,1.4)}if(b===3)t.dmg*=choose(.8,.85);break;
 case 'beacon':if(b===1)t.healing=choose(9,12);if(b===2){t.healing=3;t.healTargets=choose(3,4)}break;
 }}
 if(e.broodVariant==='guardian'){t.hp*=1.2;t.speed*=.9}
 if(e.rally)reload*=1-e.rally;if(e.attackSlow)reload*=1+e.attackSlow;
 if(reload!==1)t.attackInterval=(t.attackInterval||1)*reload;
 return t;
}
function upgradeCost(type,next,tower){if(!UPGRADE_PATHS[type]||next<2||next>5)return null;const multiplier=(tower?{2:.75,3:1.25,4:2.25,5:3.5}:{2:3,3:5,4:8,5:12})[next],base=tower&&tower.type==='sniper'?purchaseCost('sniper',sniperRange(tower)):TYPES[type].cost;return base.map((n,k)=>Math.ceil(n*multiplier)+(k===3?[0,0,10,20,35,60][next]:0))}
function upgradeError(side,type,tower,branch=0){
 if(!UPGRADE_PATHS[type]||tower&&(tower.side!==side||tower.hp<=0||TYPES[type].speed))return 'Choose your unit research or a living tower';
 const u=tower?upgradeRecord(tower):state.research?.[side]?.[type]||{level:1,branch:0},next=u.level+1;if(next>5)return 'Maximum level reached';
 if(next===4&&(!Number.isInteger(branch)||branch<1||branch>3))return 'Choose one branch';
 if(next>=4&&UPGRADE_PATHS[type][(next===4?branch:u.branch)-1]?.[2]&&!state.frostUpgradesUnlocked)return 'Locked — Frosty Mountains unavailable';
 const price=upgradeCost(type,next,tower);const missing=price.map((n,k)=>Math.max(0,Math.ceil(n-state.money[side][k])));return missing.some(Boolean)?'Need '+missing.map((n,k)=>n?n+' '+RES[k]:'').filter(Boolean).join(', '):'';
}
function upgradeCommand(side,c){
 const tower=c.kind==='upgradeTower'?state.entities.find(e=>e.id===c.id):null,type=tower?.type||c.type;
 if(c.kind==='upgradeTower'&&(!tower||!Number.isInteger(c.id)))return false;
 if(c.kind==='research'&&(!TYPES[type]?.speed||!UPGRADE_PATHS[type]))return false;
 if(upgradeError(side,type,tower,c.branch))return false;
 const current=tower?upgradeRecord(tower):state.research?.[side]?.[type]||{level:1,branch:0},next=current.level+1,price=upgradeCost(type,next,tower),affected=tower?[tower]:state.entities.filter(e=>e.side===side&&e.type===type),ratios=affected.map(e=>e.hp/upgradeStats(e).hp);
 price.forEach((n,k)=>state.money[side][k]-=n);const record={level:next,branch:next===4?c.branch:current.branch||0};
 if(tower){tower.upgradeLevel=record.level;tower.upgradeBranch=record.branch}else{state.research||=[{},{}];state.research[side][type]=record}
 affected.forEach((e,k)=>e.hp=upgradeStats(e).hp*ratios[k]);return true;
}
function broodConfig(e,preview){const u=preview||upgradeRecord(e);if(u.level<4)return {cap:[0,2,4,6][u.level],type:'soldier',interval:8};if(u.branch===2)return {cap:u.level===5?8:6,type:'archer',interval:8,variant:'phantom'};if(u.branch===3)return {cap:u.level===5?6:4,type:'knight',interval:u.level===5?10:12,variant:'guardian'};return {cap:u.level===5?10:8,type:'soldier',interval:8}}
function damageModifier(attacker,target,damage){
 if(target.type==='iceSentinel'&&attackRange(attacker)>1.5)damage*=.65;
 const u=upgradeRecord(attacker),v=upgradeRecord(target),high=u.level===5;
 if(attacker.type==='warden')return TYPES[target.type].divine?6/(upgradeStats(target).damageTaken||1):damage;
 if(u.level>=4){if(attacker.type==='knight'&&u.branch===2&&upgradeStats(target).hp>=100)damage*=high?1.7:1.4;if(attacker.type==='rider'&&u.branch===1&&['woodcutter','miner','medic','banner','thief'].includes(target.type))damage*=high?1.8:1.5;
 if((attacker.type==='knight'&&u.branch===3||attacker.type==='rider'&&u.branch===2)&&(attacker.travel||0)>=3&&state.time>=(attacker.chargeAt||0)){damage*=high?2.5:2;attacker.chargeAt=state.time+(high?6:8);attacker.travel=0}
 if(attacker.type==='guard'&&u.branch===1&&target.type==='thief')damage*=upgradeStats(attacker).thiefBonus||1;
 }
 if(v.level>=4&&target.type==='soldier'&&v.branch===1&&attackRange(attacker)>=2.5)damage*=v.level===5?.65:.8;
 if(target.protection)damage*=1-target.protection;
 if(!TYPES[target.type].speed)damage*=upgradeStats(attacker).buildingBonus||1;
 return damage;
}
function afterUpgradeHit(attacker,target,hits){
 const u=upgradeRecord(attacker),v=upgradeRecord(target),high=u.level===5;
 if(u.level>=4){
 if(attacker.type==='siege'&&u.branch===3&&!TYPES[target.type].speed||attacker.type==='spawner'&&u.branch===1&&high)target.exposedUntil=state.time+3;
 if(attacker.type==='mage'&&u.branch===1){igniteTarget(target,attacker.side)}
 if(attacker.type==='mage'&&u.branch===3||attacker.type==='guard'&&u.branch===2||attacker.type==='sniper'&&u.branch===3){target.slowUntil=state.time+3;target.upgradeSlow=high?.5:.7}
 }
 if(v.level>=4&&target.type==='wall'&&v.branch===1&&attackRange(attacker)<2.5)hits.set(attacker.id,(hits.get(attacker.id)||0)+(v.level===5?4:2));
}
function applyUpgradeDamage(e,damage,sourceSide){
 if(!damage||phased(e))return;const u=upgradeRecord(e),phantom=e.broodVariant==='phantom'||u.level>=4&&(e.type==='thief'&&u.branch===2||e.type==='spawner'&&u.branch===2);
 if(phantom&&!e.phaseUsed){e.phaseUsed=true;e.phaseUntil=state.time+(e.broodVariant==='phantom'?1:u.level===5?3:2);return}
 const before=e.hp;e.lastHit=state.time;e.hp-=damage*(upgradeStats(e).damageTaken||1)*(e.exposedUntil>state.time?1.15:1);if(typeof recordSpectatorDamage==='function')recordSpectatorDamage(e,before,sourceSide);stormDamageThreshold(e);waterDamageThreshold(e);coldDamageThreshold(e);revolutionaryThreshold(e);
}
function repairStructure(target,amount,dt){
 if(target.hp<=0||amount<=0)return;
 if(target.type==='castle'){
  if(target.castleRepairAt!==state.time){target.castleRepairAt=state.time;target.castleRepairUsed=0}
  amount=Math.min(amount,Math.max(0,dt-(target.castleRepairUsed||0)));
 }
 const restored=Math.max(0,Math.min(amount,upgradeStats(target).hp-target.hp));
 target.hp+=restored;if(target.type==='castle')target.castleRepairUsed=(target.castleRepairUsed||0)+restored;
}function upgradeAbilityTick(dt){
 for(const e of state.entities){e.rally=0;e.moveAura=0;e.protection=0;e.attackSlow=0;e.freezeShield=0;e.coldShield=0;if(e.previousPosition)e.travel=(e.travel||0)+dist(e,e.previousPosition);e.previousPosition={x:e.x,y:e.y}}
 const alive=state.entities.filter(e=>e.hp>0);
 for(const e of alive){const u=upgradeRecord(e),high=u.level===5,t=upgradeStats(e);
  if(e.burnUntil>state.time-dt&&!phased(e)){const burnTime=Math.max(0,Math.min(state.time,e.burnUntil)-Math.max(state.time-dt,e.burnSince??state.time-dt));applyUpgradeDamage(e,(e.burnDps||0)*burnTime)}
  if(phased(e))continue;
  if(u.level>=4){
   if(e.type==='wall'&&u.branch===3&&state.time-(e.lastHit||0)>=(high?3:5))e.hp=Math.min(t.hp,e.hp+(high?14:8)*dt);
   if(e.type==='woodcutter'&&u.branch===3){const target=alive.filter(a=>a.side===e.side&&!TYPES[a.type].speed&&a.hp<upgradeStats(a).hp&&dist(e,a)<=2).sort((a,b)=>a.hp/upgradeStats(a).hp-b.hp/upgradeStats(b).hp)[0];if(target)repairStructure(target,(high?4:2)*dt,dt)}
   if(e.type==='spawner'&&u.branch===3){e.broodHeal=(e.broodHeal||0)+dt;if(e.broodHeal>=3){e.broodHeal=0;for(const child of alive.filter(a=>a.spawnedBy===e.id&&dist(e,a)<=(high?5:4)))child.hp=Math.min(upgradeStats(child).hp,child.hp+(high?10:6))}}
   for(const ally of alive){const d=dist(e,ally);if(ally.side===e.side){if(e.type==='scout'&&u.branch===3&&d<=4)ally.moveAura=Math.max(ally.moveAura,high?.15:.1);if(e.type==='banner'&&u.branch===2&&d<=4)ally.rally=Math.max(ally.rally,high?.25:.15);if(e.type==='banner'&&u.branch===3&&d<=4||e.type==='beacon'&&u.branch===3&&d<=(high?8:6)){ally.freezeShield=Math.max(ally.freezeShield,high?.6:.3);ally.coldShield=Math.max(ally.coldShield,high?.75:.5)}if(e.type==='guard'&&u.branch===3&&d<=4&&['woodcutter','miner','medic','banner','spawner'].includes(ally.type))ally.protection=Math.max(ally.protection,high?.3:.15)}else if(e.type==='charger'&&u.branch===3&&d<=t.range)ally.attackSlow=Math.max(ally.attackSlow,high?.5:.25)}
  }
 }
}
function upgradeBotPurchases(side){
 const brain=state.spectator?(state.botStates[side]||(state.botStates[side]={})):state;if(state.time<(brain.nextResearch||25))return;brain.nextResearch=state.time+20;
 const type=state.entities.filter(e=>e.side===side&&TYPES[e.type].speed&&UPGRADE_PATHS[e.type]).reduce((counts,e)=>(counts[e.type]=(counts[e.type]||0)+1,counts),{}),choice=Object.keys(type).sort((a,b)=>type[b]-type[a])[0];if(!choice)return;
 const u=state.research?.[side]?.[choice]||{level:1},branch=state.frostUpgradesUnlocked?1+(state.seed+side+choice.length)%3:1+(state.seed+side)%2,cost=upgradeCost(choice,u.level+1,null);
 if(cost&&cost.every((n,k)=>state.money[side][k]>=n+(k===0?150:0)))upgradeCommand(side,{kind:'research',type:choice,branch});
}
