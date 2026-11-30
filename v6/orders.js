'use strict';
// Shared v6 manual orders; decisions use only the commanding side's current vision.
const MANUAL_COMMANDS=['focus','route','saveRoute','deleteRoute','ignore','stance','follow'];
function clearManualOrder(e){delete e.followTarget;delete e.focusTarget;delete e.lastTargetPosition;delete e.routePoints;delete e.routeIndex;delete e.routeKey;delete e.orderBlocked;e.attackMove=true;delete e.orderRepathAt}
function validRoutePoints(points){return Array.isArray(points)&&points.length>0&&points.length<=32&&points.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&inside(p.x,p.y))}
function visibleOrderTarget(side,id){return state.entities.find(e=>e.id===id&&e.hp>0&&e.side!==side&&!phased(e)&&state.visible[side][idx(e.x,e.y)])}
function manualOrderCommand(side,c){
 if(![0,1].includes(side)||!MANUAL_COMMANDS.includes(c.kind))return false;
 if(c.kind==='saveRoute'||c.kind==='deleteRoute'){
  if(typeof c.key!=='string'||!/^[0-9a-z]$/.test(c.key))return false;
  state.routePresets||=[{},{}];
  if(c.kind==='deleteRoute'){if(!state.routePresets[side][c.key])return false;delete state.routePresets[side][c.key];return true}
  if(!validRoutePoints(c.points)||typeof c.attackMove!=='boolean')return false;
  state.routePresets[side][c.key]={points:c.points.map(p=>({x:Math.floor(p.x)+.5,y:Math.floor(p.y)+.5})),attackMove:c.attackMove};return true;
 }
 if(!Array.isArray(c.ids)||!c.ids.length||c.ids.length>160||!c.ids.every(Number.isInteger))return false;
 if(c.ids.some(id=>!state.entities.some(e=>e.id===id&&e.side===side&&e.hp>0&&(!['route','follow'].includes(c.kind)||TYPES[e.type].speed))))return false;
 const units=state.entities.filter(e=>c.ids.includes(e.id)&&e.side===side);
 if(c.kind==='follow'){
  const leader=state.entities.find(e=>e.id===c.targetId&&e.side===side&&e.hp>0&&TYPES[e.type].speed);if(!leader||units.some(e=>e.id===leader.id))return false;
  for(const unit of units){const seen=new Set([unit.id]);let next=leader;while(next){if(seen.has(next.id))return false;seen.add(next.id);next=next.order==='follow'?state.entities.find(e=>e.id===next.followTarget):null}}
  for(const unit of units){clearManualOrder(unit);unit.auto=false;unit.order='follow';unit.followTarget=leader.id;unit.goal={x:leader.x,y:leader.y};unit.path=dist(unit,leader)>2?pathfind(unit,unit.goal):[]}return true;
 }
 if(c.kind==='stance'){if(typeof c.attackMove!=='boolean')return false;for(const e of units)e.attackMove=c.attackMove;return true}
 if(c.kind==='ignore'){
  if(c.clear===true){for(const e of units)e.ignoredTargets=[];return true}
  const target=visibleOrderTarget(side,c.targetId);if(!target)return false;
  for(const e of units){e.ignoredTargets=[...new Set([...(e.ignoredTargets||[]),target.id])].slice(-32);if(e.focusTarget===target.id){clearManualOrder(e);e.path=[];e.goal=null;e.order='hold';e.auto=false}}return true;
 }
 if(c.kind==='focus'){
  const target=visibleOrderTarget(side,c.targetId);if(!target)return false;
  for(const e of units){clearManualOrder(e);e.ignoredTargets=(e.ignoredTargets||[]).filter(id=>id!==target.id);e.auto=false;e.order='focus';e.focusTarget=target.id;e.lastTargetPosition={x:target.x,y:target.y};e.goal={...e.lastTargetPosition};e.path=TYPES[e.type].speed?pathfind(e,e.goal):[]}return true;
 }
 const preset=c.key&&state.routePresets?.[side]?.[c.key],points=preset?.points||c.points,attackMove=preset?preset.attackMove:c.attackMove;
 if(!validRoutePoints(points)||typeof attackMove!=='boolean')return false;
 for(const e of units){clearManualOrder(e);e.auto=false;e.order='route';e.routePoints=points.map(p=>({x:Math.floor(p.x)+.5,y:Math.floor(p.y)+.5}));e.routeIndex=0;e.routeKey=preset?c.key:undefined;e.attackMove=attackMove;e.goal={...e.routePoints[0]};e.path=pathfind(e,e.goal)}return true;
}
function manualOrdersTick(){
 for(const e of state.entities){if(e.hp<=0)continue;if(e.order==='move'&&!e.path.length&&e.goal&&dist(e,e.goal)<.45){clearManualOrder(e);e.order='hold';e.goal=null}
  if(e.ignoredTargets?.length)e.ignoredTargets=e.ignoredTargets.filter(id=>state.entities.some(a=>a.id===id&&a.hp>0));
  if(e.order==='follow'){
   const leader=state.entities.find(a=>a.id===e.followTarget&&a.side===e.side&&a.hp>0);
   if(!leader){clearManualOrder(e);e.order='hold';e.path=[];e.goal=null;continue}
   e.goal={x:leader.x,y:leader.y};if(dist(e,leader)<=2){e.path=[];continue}
   if(state.time>=(e.orderRepathAt||0)){e.path=pathfind(e,e.goal,e.orderBlocked||{});e.orderRepathAt=state.time+.5}
  }
  if(e.order==='focus'){
   const target=visibleOrderTarget(e.side,e.focusTarget);
   if(target){e.lastTargetPosition={x:target.x,y:target.y};e.goal={...e.lastTargetPosition};if(targetDistance(e,target)<=attackRange(e)){e.path=[];continue}}
   else if(!TYPES[e.type].speed||!e.lastTargetPosition||dist(e,e.lastTargetPosition)<.45||state.visible[e.side][idx(e.lastTargetPosition.x,e.lastTargetPosition.y)]&&dist(e,e.lastTargetPosition)<=attackRange(e)){clearManualOrder(e);e.order='hold';e.path=[];e.goal=null;continue}
   if(TYPES[e.type].speed&&state.time>=(e.orderRepathAt||0)){e.path=pathfind(e,e.goal,e.orderBlocked||{});e.orderRepathAt=state.time+.5}
  }
  if(e.order==='route'){
   const points=e.routePoints||[];while(points[e.routeIndex]&&dist(e,points[e.routeIndex])<.45)e.routeIndex++;
   if(!points[e.routeIndex]){clearManualOrder(e);e.order='hold';e.goal=null;e.path=[];continue}
   const goal=points[e.routeIndex];if(!e.goal||dist(e.goal,goal)>.1){e.goal={...goal};e.path=[]}
   if(!e.path.length&&state.time>=(e.orderRepathAt||0)){e.path=pathfind(e,e.goal,e.orderBlocked||{});e.orderRepathAt=state.time+1}
  }
 }
}
function acceptsManualTarget(e,target){if(e.ignoredTargets?.includes(target.id))return false;if(e.order==='focus')return e.focusTarget===target.id;if((e.order==='move'||e.order==='route'||e.order==='follow')&&e.attackMove===false)return false;return true}
