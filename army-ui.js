'use strict';
(()=>{
 const el=id=>document.getElementById(id),escape=spectatorEscape,num=spectatorNumber;
 let groups={},lastState=null,lastTime=-1,boxMode=false,box=null,summaryState=null;
 const friendly=()=>state.entities.filter(e=>e.side===0&&e.hp>0),mobile=()=>friendly().filter(e=>TYPES[e.type]?.speed);
 const active=()=>started&&!state.spectator&&!state.ended&&!window.FrontierReplays?.watching;
 function synchronize(){
  const changed=state!==lastState&&!(state.pvp&&lastState?.pvp),rewound=state.time+.01<lastTime;
  if(changed||rewound){groups={};if(!state.pvp)for(const [key,ids]of Object.entries(state.armyControlGroups||{}))if(/^\d$/.test(key)&&Array.isArray(ids))groups[key]=[...new Set(ids.filter(Number.isInteger))].slice(0,160);boxMode=false;box=null;summaryState=null}
  const alive=new Set(mobile().map(e=>e.id));for(const key of Object.keys(groups))groups[key]=groups[key].filter(id=>alive.has(id));
  if(!state.pvp&&Object.keys(groups).length)state.armyControlGroups=groups;
  lastState=state;lastTime=state.time;
 }
 function showOrders(){window.FrontierLayout?.showShopTab(3)}
 function applySelection(units,add=false){if(!active())return 0;if(!add)selected.clear();else{const alive=new Set(friendly().map(e=>e.id));for(const id of selected)if(!alive.has(id))selected.delete(id)}for(const e of units)selected.add(e.id);mode=null;catalog();showOrders();ui();return units.length}
 function saveGroup(key){synchronize();if(!active()||!/^\d$/.test(String(key)))return false;const ids=mobile().filter(e=>selected.has(e.id)).map(e=>e.id);if(!ids.length){toast('Select troops before saving a group.');return false}groups[key]=ids;if(!state.pvp)state.armyControlGroups=groups;toast('Group '+key+' saved · '+ids.length+' troops');refresh();return true}
 function recallGroup(key,add=false){synchronize();if(!active()||!/^\d$/.test(String(key)))return false;const ids=new Set(groups[key]||[]),units=mobile().filter(e=>ids.has(e.id));if(!units.length){toast('Group '+key+' has no living troops.');return false}applySelection(units,add);toast('Selected group '+key+' · '+units.length+' troops');return true}
 function onScreen(e){const p=screen(e.x,e.y);return p.x>=0&&p.y>=0&&p.x<=width&&p.y<=height}
 function selectType(type,visibleOnly=false,add=false){if(!TYPES[type]?.speed)return 0;return applySelection(mobile().filter(e=>e.type===type&&(!visibleOnly||onScreen(e))),add)}
 function selectBox(bounds,add=false){if(!bounds||!['x1','y1','x2','y2'].every(k=>Number.isFinite(bounds[k])))return 0;const left=Math.min(bounds.x1,bounds.x2),right=Math.max(bounds.x1,bounds.x2),top=Math.min(bounds.y1,bounds.y2),bottom=Math.max(bounds.y1,bounds.y2);return applySelection(mobile().filter(e=>e.x>=left&&e.x<=right&&e.y>=top&&e.y<=bottom),add)}
 function keyDown(e){const key=/^(Digit|Numpad)\d$/.test(e.code||'')?e.code.slice(-1):/^\d$/.test(e.key)?e.key:null;if(!active()||e.ctrlKey||e.metaKey||!e.altKey||key===null)return false;e.preventDefault();if(!e.repeat){if(e.shiftKey)saveGroup(key);else recallGroup(key)}return true}
 function indicator(e){
  if(e.auto)return {label:'Auto',mark:'A',color:'#a8d5a2'};
  if(e.order==='follow'){const target=state.entities.find(a=>a.side===0&&a.hp>0&&a.id===e.followTarget);return {label:'Follow',mark:'F',color:'#d0b4f0',target}}
  if(e.order==='focus'){const target=state.entities.find(a=>a.id===e.focusTarget&&a.hp>0&&a.side!==0&&state.visible[0]?.[idx(a.x,a.y)]&&!phased(a));return {label:'Focus',mark:'◎',color:'#f0ac99',target:target||e.lastTargetPosition}}
  if(e.order==='route')return {label:'Route',mark:e.routeKey?.toUpperCase()||'R',color:'#f0d38c',target:e.routePoints?.[e.routeIndex||0]};
  if(e.order==='move')return {label:e.attackMove===false?'Move, ignore':'Move and fight',mark:e.attackMove===false?'⇢':'→',color:e.attackMove===false?'#92d9df':'#d7e6a3',target:e.goal};
  return {label:'Hold',mark:'H',color:'#bdc4bb'};
 }
 function draw(){
  if(box){ctx.save();ctx.fillStyle='#b2d4a51f';ctx.strokeStyle='#cdddac';ctx.lineWidth=1.5;ctx.setLineDash([5,3]);ctx.fillRect(box.x,box.y,box.w,box.h);ctx.strokeRect(box.x,box.y,box.w,box.h);ctx.restore()}
  if(!active()||!el('showOrderIndicators').checked)return;
  const units=friendly().filter(e=>selected.has(e.id));ctx.save();let paths=0;
  for(const e of units){const p=screen(e.x,e.y);if(p.x<0||p.x>width||p.y<0||p.y>height)continue;const order=indicator(e);ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillStyle='#0c1718dd';ctx.fillRect(p.x-9,p.y-cam.z*.7-12,18,14);ctx.fillStyle=order.color;ctx.fillText(order.mark,p.x,p.y-cam.z*.7-1);
   if(order.target&&Number.isFinite(order.target.x)&&Number.isFinite(order.target.y)&&paths++<8){const t=screen(order.target.x,order.target.y);ctx.strokeStyle=order.color+'99';ctx.lineWidth=1.2;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(t.x,t.y);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(t.x,t.y,4,0,Math.PI*2);ctx.stroke()}
  }ctx.restore();
 }
 function renderSummary(){
  const visible=state.ended&&!state.pvp&&!state.spectator&&!window.FrontierReplays?.watching;el('soloMatchSummary').hidden=!visible;if(!visible||summaryState===state)return;summaryState=state;
  const stats=state.matchStatistics,rows=stats?.sides;
  el('soloSummaryNote').textContent=!rows?'Statistics were not recorded for this older match.':(state.usedTestMode?'Test match · ':'')+(stats.startedAt>0?'Recorded since '+formatTime(stats.startedAt)+' of this restored campaign.':'Full campaign · '+formatTime(state.time))+ ' Damage totals cover ordinary attacks, splash and retaliation; unattributed special attacks and environmental hazards are excluded from damage dealt.';
  el('exportSoloStats').disabled=!rows;if(!rows){el('soloSummaryTotals').innerHTML=el('soloSummaryEconomy').innerHTML=el('soloSummaryArmy').innerHTML='';return}
  const sum=obj=>Object.values(obj||{}).reduce((a,b)=>a+b,0),items=[['Combat damage dealt',r=>r.damageDealt],['Castle damage dealt',r=>r.castleDamageDealt],['Entities lost',r=>sum(r.lost)],['Paid deployments',r=>sum(r.purchased)],['Paid upgrades',r=>r.upgrades||0],['Carrier offspring',r=>sum(r.brood)],['Peak entities',r=>r.peakEntities]];
  el('soloSummaryTotals').innerHTML='<thead><tr><th>Battle report</th><th>You</th><th>Opponent</th></tr></thead><tbody>'+items.map(([label,value])=>'<tr><th scope="row">'+label+'</th>'+rows.map(r=>'<td>'+num(value(r))+'</td>').join('')+'</tr>').join('')+'</tbody>';
  el('soloSummaryEconomy').innerHTML='<thead><tr><th>Resources</th><th>You</th><th>Opponent</th></tr></thead><tbody>'+RES.map((name,k)=>'<tr><th scope="row">'+name+'</th>'+rows.map(r=>'<td>'+num(r.earned[k])+' earned<br>'+num(r.spent[k])+' spent</td>').join('')+'</tr>').join('')+'<tr><th scope="row">Gold stolen</th>'+rows.map(r=>'<td>'+num(r.stolen)+'</td>').join('')+'</tr></tbody>';
  const types=Object.keys(TYPES).filter(type=>rows.some(r=>r.purchased[type]||r.brood[type]||r.lost[type]));
  el('soloSummaryArmy').innerHTML='<thead><tr><th>Army record</th><th>You</th><th>Opponent</th></tr></thead><tbody>'+types.map(type=>'<tr><th scope="row">'+escape(TYPES[type].name)+'</th>'+rows.map(r=>'<td>'+num(r.purchased[type])+' bought<br>'+num(r.brood[type])+' brood<br>'+num(r.lost[type])+' lost</td>').join('')+'</tr>').join('')+'</tbody>';
 }
 function refresh(){
  if(!state)return;synchronize();renderSummary();el('armyControls').hidden=!active();el('boxSelect').setAttribute('aria-pressed',String(boxMode));
  const troops=mobile().filter(e=>selected.has(e.id)),orders={};for(const e of troops){const label=indicator(e).label;orders[label]=(orders[label]||0)+1}el('armySelectionStatus').textContent=troops.length+' selected troops'+(troops.length?' · '+Object.entries(orders).map(([k,n])=>n+' '+k).join(' · '):'');
  for(let i=0;i<10;i++){const b=el('armyGroup'+i),ids=groups[i]||[];b.textContent=i+' · '+ids.length;b.title='Group '+i+' · click to select; Shift-click to save';b.setAttribute('aria-label','Group '+i+', '+ids.length+' living troops');b.setAttribute('aria-pressed',String(ids.length>0&&ids.every(id=>selected.has(id))))}
  const chosen=el('armyType').value;el('selectTypeAll').disabled=el('selectTypeScreen').disabled=!mobile().some(e=>e.type===chosen);
 }
 const types=Object.keys(TYPES).filter(type=>TYPES[type].speed&&!TYPES[type].enemyOnly).sort((a,b)=>TYPES[a].name.localeCompare(TYPES[b].name));el('armyType').innerHTML=types.map(type=>'<option value="'+type+'">'+escape(TYPES[type].name)+'</option>').join('');el('armyType').value='soldier';el('armyType').onchange=refresh;
 el('boxSelect').onclick=()=>{if(!active())return;mode=null;window.FrontierCommandUI?.cancelTool();boxMode=!boxMode;catalog();toast(boxMode?'Drag to select troops. Shift-drag adds to selection.':'Drag pans the map. Shift-drag selects troops.');refresh()};
 el('selectTypeAll').onclick=e=>selectType(el('armyType').value,false,!!e?.shiftKey);el('selectTypeScreen').onclick=e=>selectType(el('armyType').value,true,!!e?.shiftKey);el('selectArmyScreen').onclick=e=>applySelection(mobile().filter(a=>!['woodcutter','miner'].includes(a.type)&&onScreen(a)),!!e?.shiftKey);
 for(let i=0;i<10;i++)el('armyGroup'+i).onclick=e=>e?.shiftKey?saveGroup(String(i)):recallGroup(String(i));el('clearArmyGroups').onclick=()=>{groups={};if(!state.pvp)state.armyControlGroups={};refresh();toast('Control groups cleared. Troop orders are unchanged.')};
 el('showOrderIndicators').onchange=()=>draw();el('exportSoloStats').onclick=()=>downloadMatchStatistics();
 canvas.addEventListener('dblclick',e=>{if(!active()||mode||window.FrontierCommandUI?.capturesMapInput())return;const p=world(e.offsetX,e.offsetY),hit=mobile().filter(a=>dist(a,p)<entityPickRadius(a)).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(hit)selectType(hit.type,true,e.shiftKey)});
 window.FrontierArmyUI={refresh,draw,keyDown,saveGroup,recallGroup,selectType,selectBox,indicator,canBox(e){return active()&&!mode&&e.button===0&&(boxMode||e.shiftKey)&&!window.FrontierCommandUI?.capturesMapInput()},setBox(value){box=value},get groups(){synchronize();return groups}};refresh();
})();
