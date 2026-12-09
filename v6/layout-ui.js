'use strict';
(()=>{
 const el=id=>document.getElementById(id);
 function tabs(container,items,onSelect){container.setAttribute('role','tablist');container.classList.add('workspace-tabs');items.forEach(([button,panel],index)=>{button.setAttribute('role','tab');button.setAttribute('aria-controls',panel.id);panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);button.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?items.length-1:(index+(e.key==='ArrowRight'?1:-1)+items.length)%items.length;items[next][0].click();items[next][0].focus()})});return index=>{items.forEach(([button,panel],i)=>{button.classList.toggle('active',i===index);button.setAttribute('aria-selected',String(i===index));button.tabIndex=i===index?0:-1;panel.hidden=i!==index});onSelect?.(index)}}
 function section(id){const node=document.createElement('section');node.id=id;return node}
 // Keep existing controls and listeners; only move them into focused workspaces.
 const top=document.querySelector('header .top'),gameMenu=document.createElement('details'),menuLabel=document.createElement('summary'),menuActions=document.createElement('div');gameMenu.className='game-menu';menuLabel.textContent='Menu';gameMenu.append(menuLabel,menuActions);for(const id of ['save','titleScreen','settingsButton','help','online'])menuActions.append(el(id));for(const b of [...top.querySelectorAll('button')])if(b.textContent==='Crown Shop')menuActions.append(b);top.append(gameMenu);menuActions.addEventListener('click',e=>{if(e.target.closest('button'))gameMenu.open=false});
 const aside=document.querySelector('main > aside'),nav=el('units').parentElement;
 aside.classList.add('command-sidebar');nav.classList.add('shop-navigation');nav.setAttribute('aria-label','Shop and army controls');
 const recruit=section('recruitWorkspace'),build=section('buildWorkspace'),upgrades=section('upgradesWorkspace'),orders=section('ordersWorkspace');
 const upgradeButton=el('openUpgrades');upgradeButton.textContent='Upgrades';nav.append(upgradeButton);
 const orderButton=document.createElement('button');orderButton.id='ordersTab';orderButton.textContent='Orders';nav.append(orderButton);
 const batch=document.querySelector('.batch-deploy'),sniper=el('sniperBuildControls'),catalogElement=el('catalog');
 const catalogHost=section('catalogWorkspace');catalogHost.append(batch,sniper,catalogElement);recruit.append(catalogHost);
 const orderHeading=el('select').parentElement;orders.append(orderHeading,el('armyControls'),el('inspectionPanel'),el('manualOrders'),document.querySelector('.orderbar'));
 upgrades.append(el('upgradeMenu'),el('sniperUpgradeControls'));nav.after(recruit,build,upgrades,orders);
 const hint=document.createElement('p');hint.className='workspace-hint';hint.textContent='Select troops on the map to inspect them and issue orders.';orders.prepend(hint);
 const wallet=document.querySelector('aside .crown-wallet'),details=document.createElement('details'),summary=document.createElement('summary');details.className='sidebar-wallet';summary.textContent='Crown balances';details.append(summary,wallet);aside.append(details);
 const choose=tabs(nav,[[el('units'),recruit],[el('buildings'),build],[upgradeButton,upgrades],[orderButton,orders]],index=>{if(index<2)(index?build:recruit).append(catalogHost);else {mode=null;catalog();ui()}if(index===2)window.FrontierUpgradeUI?.open();});
 for(const [index,id]of ['units','buildings'].entries()){const button=el(id),original=button.onclick;button.onclick=e=>{original?.call(button,e);choose(index)}}
 upgradeButton.onclick=()=>choose(2);orderButton.onclick=()=>choose(3);choose(0);
 // A small title menu: match setup, saved progress/cosmetics, and utilities.
 const intro=el('intro'),children=[...intro.children],titleNav=document.createElement('div');titleNav.className='title-tabs';titleNav.setAttribute('aria-label','Title menu');
 const panels=['titlePlay','titleCollection','titleMore'].map(section),buttons=['Play','Collection','More'].map((label,index)=>{const b=document.createElement('button');b.id='titleTab'+index;b.textContent=label;titleNav.append(b);return b});
 intro.querySelector('h2').innerHTML='The frontier awaits.';
 const lede=children.find(n=>n.tagName==='P');lede.textContent='Build your kingdom. Defend your crown.';
 for(const n of children){if(n.id==='versionLabel'||n.classList.contains('eyebrow')||n.tagName==='H2'||n===lede)continue;if(n.classList.contains('featureline')){n.hidden=true;continue}const id=n.id,collection=n.classList.contains('crown-wallet')||n.classList.contains('crown-rewards')||id==='crownStorageNotice'||n.textContent==='Crown Shop';const more=['watchBots','introSettings','replayLibrary','introOnline'].includes(id)||n.tagName==='A'||n.textContent.includes('V6 development build');(collection?panels[1]:more?panels[2]:panels[0]).append(n)}
 intro.append(titleNav,...panels);const selectTitle=tabs(titleNav,buttons.map((b,i)=>[b,panels[i]]));buttons.forEach((b,i)=>b.onclick=()=>selectTitle(i));selectTitle(0);
 const rules=[...panels[0].querySelectorAll(':scope > .hint')].filter(n=>n.id!=='frostyHint'&&n.id!=='emberHint');if(rules.length){const d=document.createElement('details'),s=document.createElement('summary');d.className='match-notes';s.textContent='Map and difficulty details';d.append(s,...rules);panels[0].append(d)}
 el('start').textContent='Start expedition';el('continue').classList.add('secondary');
 const emberHint=el('emberHint');el('difficulty').addEventListener('change',()=>{emberHint.hidden=el('difficulty').value!=='Ember'});
const emberStatus=document.createElement('p');emberStatus.className='ember-status';aside.prepend(emberStatus);
window.FrontierEmberUI={refresh(){emberStatus.hidden=!emberActive();if(emberActive()){const s=state.ember;const f=s?.final;emberStatus.textContent=f?(f.phase==='warning'?'FINAL WAVE · Prepare: '+Math.max(0,Math.ceil(f.startsAt-state.time))+'s':f.completed?'FINAL WAVE CLEARED':'FINAL WAVE · '+(f.pending.length+state.entities.filter(e=>e.emberFinal&&e.hp>0).length)+' enemies remaining'):'THE LAST EMBER · Wave '+(s?.wave||0)+' · Next ash wave '+Math.max(0,Math.ceil((s?.nextWave||55)-state.time))+'s';const lord=state.entities.find(e=>e.type==='lavaLord'&&e.hp>0);if(lord)emberStatus.textContent+=' · LORD '+Math.round(lord.hp)+' HP'}}};window.FrontierEmberUI.refresh();
const privacyLink=document.querySelector('a[href="privacy.html"]');if(privacyLink){privacyLink.style.cssText='font-size:12px;flex-shrink:0;margin-left:12px';document.querySelector('footer').append(privacyLink)}
 window.FrontierLayout={showShopTab:index=>choose(index)};
})();
