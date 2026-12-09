const style=document.createElement("style");
style.textContent=":root{color-scheme:dark;font-family:Arial,sans-serif;background:#000;color:#eee}*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#000;color:#eee}body{padding:18px 14px}#fan-app{max-width:1180px;margin:0 auto}.topline{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 16px}.topline h1{font-size:19px;font-weight:600;margin:0}.connection{display:inline-block;width:22px;height:22px;flex:0 0 22px;border-radius:50%;background:#666;box-shadow:0 0 0 1px #8886;vertical-align:middle}.connection.neutral{background:#666;box-shadow:0 0 0 1px #8886}.connection.pulse{background:#24d36b;box-shadow:0 0 12px #24d36b;animation:temp-received .8s linear both}.connection.timeout{background:#e53935;box-shadow:0 0 8px #e5393580}@keyframes temp-received{0%,75%{background:#24d36b;box-shadow:0 0 12px #24d36b}100%{background:#666;box-shadow:0 0 0 1px #8886}}.fan-card{border:1px solid #292929;border-radius:12px;padding:16px 14px;margin:0 0 16px;background:#050505}.global-settings{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:stretch}.global-settings .fan-card{margin:0 0 16px;min-width:0}.fan-title{font-size:15px;font-weight:600;margin:0 0 16px}.fan-name{font:inherit;color:inherit;background:transparent;border:0;border-bottom:1px solid #444;outline:none;width:min(260px,65%);padding:2px 0}.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px;padding:10px 12px;border:1px solid #222;border-radius:8px}.metrics .metric-line{padding:3px 0}.metric-label{display:block;color:#aaa;font-size:12px;margin-bottom:6px}.metric-value{display:block;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;text-align:right}.metric-line{display:flex;justify-content:space-between;align-items:center;padding:5px 0}.metric-line .metric-label{margin:0}.section{border-top:1px solid #242424;padding-top:16px;margin-top:14px}.section-title{font-size:13px;font-weight:600;margin:0 0 8px}.section-help{font-size:11px;color:#888;margin:0 0 10px}.sources{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:7px 10px}.source{display:flex;align-items:center;gap:5px;font-size:12px;color:#ddd;min-height:20px;min-width:0}.source input{width:15px;height:15px;flex:0 0 15px;margin:0;accent-color:#eee}.source>span:not(.source-temp){min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.source-temp{margin-left:auto;flex:0 0 auto;color:#aaa;font-variant-numeric:tabular-nums;white-space:nowrap}.average{display:flex;justify-content:space-between;align-items:center;margin-top:16px;font-size:13px;font-weight:600}.average-value{font-size:15px;color:#20c878;font-variant-numeric:tabular-nums}.average-value.invalid{color:#999}.curve-section{margin-top:0}.fan-layout{display:grid;grid-template-columns:minmax(220px,270px) minmax(0,1fr);gap:22px;align-items:stretch}.fan-side{min-width:0}.fan-side .metrics{grid-template-columns:1fr;gap:4px;margin:0 0 14px;padding:8px 10px}.fan-side .metrics .metric-line{padding:3px 0}.fan-side .metrics .metric-value{font-size:14px}.fan-graph{min-width:0;display:flex;flex-direction:column;align-self:stretch}.fan-side .section:first-child{border-top:0;padding-top:0;margin-top:0}.fan-side .section{margin-top:14px}.fan-graph .curve-section{margin-top:0;display:flex;flex:1;flex-direction:column;min-height:0}.fan-graph .curve-chart{flex:1 1 auto;min-height:320px;height:auto;max-height:none;min-width:0}.curve-chart{display:block;width:100%;height:auto;overflow:visible;margin:6px 0 8px}.curve-chart text{font-family:Arial,sans-serif;fill:#777;font-size:10px}.curve-chart .axis{stroke:#333;stroke-width:1}.curve-chart .curve{fill:none;stroke:#3978c6;stroke-width:2}.curve-chart .point{fill:#3978c6;stroke:#6e9bd7;stroke-width:1}.curve-editor{width:100%;border-collapse:collapse;margin-top:8px}.curve-editor th,.curve-editor td{border-bottom:1px solid #222;padding:7px 4px;font-size:12px;text-align:left}.curve-editor th{color:#999;font-weight:500}.curve-editor input{width:78px;max-width:100%;background:#101010;color:#eee;border:1px solid #393939;border-radius:5px;padding:6px}.actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}button{background:#171717;color:#eee;border:1px solid #444;border-radius:6px;padding:7px 10px;font-size:12px;cursor:pointer}button:disabled{opacity:.35;cursor:default}.save-row{display:flex;align-items:center;gap:12px;margin:8px 0 18px}.save{background:#1d382b;border-color:#276442}.save-status{font-size:12px;color:#999}.empty{font-size:13px;color:#888;padding:12px 0}.fan-enabled{display:flex;align-items:center;gap:7px;color:#aaa;font-size:12px;margin-top:12px}.setting-row{display:flex;align-items:center;justify-content:space-between;gap:14px;margin:10px 0;font-size:13px;color:#ddd}.setting-help{font-size:11px;color:#888;margin:4px 0 0}.setting-control{width:100px;max-width:40%;background:#101010;color:#eee;border:1px solid #393939;border-radius:6px;padding:7px;font:inherit;font-variant-numeric:tabular-nums}.fan-enabled input{accent-color:#eee}@media(max-width:760px){.global-settings{grid-template-columns:1fr;gap:0}.fan-layout{grid-template-columns:1fr;gap:16px}.fan-graph .curve-section{flex:none}.fan-graph .curve-chart{flex:none;height:260px;min-height:260px}}@media(max-width:520px){body{padding:12px 9px}.fan-card{padding:14px 11px}.curve-editor input{width:68px}.metrics{gap:6px;padding:8px}.metric-value{font-size:13px}}.curve-chart{display:block;width:100%;height:auto;overflow:visible;margin:12px 0 4px;touch-action:none;cursor:crosshair}.curve-chart .grid-line{stroke:#252525;stroke-width:1;stroke-dasharray:3 4}.curve-chart .axis-line{stroke:#777;stroke-width:1}.curve-chart .axis-label{fill:#858585;font-size:11px}.curve-line{fill:none;stroke:#3984e8;stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round;pointer-events:none}.curve-point{fill:#101010;stroke:#6ca4f5;stroke-width:2.5;cursor:grab}.curve-point.selected{fill:#3984e8;stroke:#c6ddff;stroke-width:3}.curve-point:active{cursor:grabbing}.curve-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:2px 0 12px}.curve-hint{font-size:11px;color:#888;flex:1 1 220px}.curve-actions{display:flex;gap:7px}.point-editor{display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-top:1px solid #222;padding-top:12px}.point-editor-title{font-size:12px;color:#aaa;margin-right:auto}.point-editor label{display:flex;align-items:center;gap:6px;color:#aaa;font-size:11px}.point-editor input{width:76px;background:#101010;color:#eee;border:1px solid #393939;border-radius:5px;padding:7px;font-size:13px}.point-editor.empty-selection{opacity:.45}.curve-editor{display:none}";
document.head.appendChild(style);
document.body.innerHTML='<main id="fan-app"><header class="topline"><h1>Управление каналами</h1><span id="connection" class="connection neutral" role="status" aria-label="Ожидание данных" title="Ожидание данных"></span></header><div class="global-settings"><section class="fan-card"><h2 class="fan-title">Общие настройки</h2><label class="setting-row"><span>Время ожидания температур, сек.<p class="setting-help">Через сколько секунд без новых данных включать аварийную скорость</p></span><input class="setting-control" type="number" min="5" max="300" step="1" data-global-setting="usb_timeout_s"></label></section><section class="fan-card"><h2 class="fan-title">Виртуальный канал температуры</h2><p class="section-help">Выберите источник «Тест» у канала, чтобы проверить его кривую без реального датчика. В тестовом режиме канал будет управляться по заданной температуре.</p><div class="setting-row"><label for="test-temperature">Температура теста</label><strong id="test-temperature-value">40.0 °C</strong></div><input id="test-temperature" type="range" min="20" max="100" step="0.5" value="40" style="width:100%;accent-color:#24d36b"></section></div><div id="fans"><div class="empty">Загрузка настроек…</div></div><div class="save-row"><span id="save-status" class="save-status">Автосохранение включено</span></div></main>';
const API=location.protocol+'//'+location.hostname+':8788/api';
let config=null,state=null,settingsDirty=false,diskSignature="",saveTimer=null,saveRevision=0,saveInProgress=false,lastUsbUpdateCount=null;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,options={}){const headers={...(options.headers||{})};if(options.method==='POST')headers['Content-Type']='application/json';const response=await fetch(API+path,{...options,headers});if(!response.ok)throw new Error(await response.text()||response.statusText);return response.json();}
let testTempTimer=null;
function setupTestTemperature(){
 const slider=$('#test-temperature'),label=$('#test-temperature-value');
 slider.addEventListener('input',()=>{
  const value=Number(slider.value);
  label.textContent=value.toFixed(1)+' °C';
  clearTimeout(testTempTimer);
  testTempTimer=setTimeout(()=>api('/test-temperature',{method:'POST',body:JSON.stringify({temperature:value})}).catch(error=>{const status=$('#save-status');if(status)status.textContent='Ошибка тестовой температуры: '+error.message;}),100);
 });
}
setupTestTemperature();
function averageFor(fan){const selected=fan.sources||[];if(!selected.length)return null;const disks=state?.disks||[],values=[];for(const id of selected){const disk=disks.find(d=>d.id===id);if(!disk||!Number.isFinite(Number(disk.temp)))return null;values.push(Number(disk.temp));}return values.reduce((a,b)=>a+b,0)/values.length;}
const selectedPoints={};
function chartFor(fan,index){
 const points=fan.curve||[];
 if(selectedPoints[index]===undefined)selectedPoints[index]=0;
 const minT=20,maxT=100;
 const left=48,right=548,top=22,bottom=258;
 const x=t=>left+(Number(t)-minT)/(maxT-minT||1)*(right-left);
 const y=p=>bottom-Number(p)/100*(bottom-top);
 let svg='<svg class="curve-chart" data-curve-chart="'+index+'" viewBox="0 0 570 302" preserveAspectRatio="none" role="application" aria-label="Редактор кривой охлаждения. Перетаскивайте точки мышью или пальцем">';
 [0,20,40,60,80,100].forEach(v=>{svg+='<line class="grid-line" x1="'+left+'" y1="'+y(v)+'" x2="'+right+'" y2="'+y(v)+'"/><text class="axis-label" x="5" y="'+(y(v)+4)+'">'+v+'%</text>';});
 for(let t=minT;t<=maxT;t+=10){svg+='<line class="grid-line vertical" x1="'+x(t)+'" y1="'+top+'" x2="'+x(t)+'" y2="'+bottom+'"/><text class="axis-label" text-anchor="middle" x="'+x(t)+'" y="280">'+t+'°</text>';}
 svg+='<line class="axis-line" x1="'+left+'" y1="'+bottom+'" x2="'+right+'" y2="'+bottom+'"/><line class="axis-line" x1="'+left+'" y1="'+top+'" x2="'+left+'" y2="'+bottom+'"/>';
 if(points.length){
  svg+='<polyline class="curve-line" data-curve-line points="'+points.map(p=>x(p.temp)+','+y(p.pwm)).join(' ')+'"/>';
  points.forEach((p,i)=>{svg+='<circle class="curve-point '+(selectedPoints[index]===i?'selected':'')+'" data-curve-point="'+i+'" cx="'+x(p.temp)+'" cy="'+y(p.pwm)+'" r="7"/>';});
 }
 return svg+'</svg><div class="curve-toolbar"><span class="curve-hint">Перетащите точку, чтобы изменить температуру и PWM. Нажмите на линию, чтобы добавить точку.</span><div class="curve-actions"><button type="button" data-add-point '+(points.length>=12?'disabled':'')+'>＋ Точка</button><button type="button" data-remove-point '+(points.length<=2?'disabled':'')+'>Удалить точку</button></div></div><div class="point-editor" data-point-editor><span class="point-editor-title">Выбранная точка</span><label>Температура <input type="number" step="0.5" min="20" max="100" data-selected-temp></label><label>Скорость PWM <input type="number" step="1" min="0" max="100" data-selected-pwm></label></div>';
}
function sourceOptionsFor(fan){
 const disks=state?.disks||[],ids=[...new Set([...disks.map(d=>d.id),...(fan.sources||[])])];
 if(!ids.length)return '<div class="empty">Ожидание температур от USB</div>';
 return ids.map(id=>{const disk=disks.find(d=>d.id===id),checked=(fan.sources||[]).includes(id),name=id==='__virtual_test__'?'Тест':id;return '<label class="source"><input type="checkbox" data-source="'+esc(id)+'" '+(checked?'checked':'')+'> <span>'+esc(name)+'</span><span class="source-temp">'+(disk?Number(disk.temp).toFixed(1)+' °C':'нет данных')+'</span></label>';}).join('');
}
function renderFanCards(){
 if(!config)return;
 const timeoutInput=$('[data-global-setting="usb_timeout_s"]');
 if(timeoutInput){timeoutInput.value=Number(config.usb_timeout_s??15);timeoutInput.onchange=()=>{const value=Number(timeoutInput.value);if(!Number.isInteger(value)||value<5||value>300){timeoutInput.value=Number(config.usb_timeout_s??15);return;}config.usb_timeout_s=value;markSettingsChanged();};}
 $('#fans').innerHTML=config.fans.map((fan,index)=>{
  const average=averageFor(fan);
  const sources=sourceOptionsFor(fan);
  return `<article class="fan-card" data-fan="${index}">
   <h2 class="fan-title">Канал ${index+1} — <input class="fan-name" type="text" data-field="name" aria-label="Название канала" value="${esc(fan.name||('Канал '+(index+1)))}"></h2>
   <div class="fan-layout"><div class="fan-side">
   <div class="metrics">
    <div class="metric-line"><span class="metric-label">PWM</span><strong class="metric-value" data-live="pwm">—</strong></div>
    <div class="metric-line"><span class="metric-label">Обороты</span><strong class="metric-value" data-live="rpm">—</strong></div>
    <div class="metric-line"><span class="metric-label">Режим</span><strong class="metric-value" data-live="mode">—</strong></div>
   </div>
   <section class="section">
    <h3 class="section-title">Температуры дисков</h3>
    <p class="section-help">Выбрать датчики, участвующие в расчёте средней температуры</p>
    <div class="sources">${sources}</div>
    <div class="average"><span>Средняя температура</span><span class="average-value ${average===null?'invalid':''}" data-average>${average===null?'—':average.toFixed(1)+' °C'}</span></div>
   </section>
   <section class="section"><h3 class="section-title">При отсутствии температур</h3><label class="setting-row"><span>Аварийная скорость, PWM %<p class="setting-help">Используется после истечения общего времени ожидания</p></span><input class="setting-control" type="number" min="0" max="100" step="1" data-field="failsafe_pwm" value="${Number(fan.failsafe_pwm??100)}"></label></section>
   <label class="fan-enabled"><input type="checkbox" data-field="enabled" ${fan.enabled?'checked':''}> Канал включён</label>
   <label class="fan-enabled"><input type="checkbox" data-field="invert_pwm" ${fan.invert_pwm?'checked':''}> Инвертировать PWM</label>
   <p class="section-help">Меняет полярность управляющего сигнала PWM. Включайте только если этого требует схема подключения вентилятора.</p>
   </div><div class="fan-graph"><section class="section curve-section">
    <h3 class="section-title">Кривая охлаждения</h3>
    <p class="section-help">Зависимость скорости от температуры</p>
    ${chartFor(fan,index)}
   </section></div></div>
  </article>`;
 }).join('');
 bindFanEvents();updateLiveValues();
}
function markSettingsChanged(delay=600){
 settingsDirty=true;
 saveRevision++;
 const status=$('#save-status');
 if(status)status.textContent='Есть несохранённые изменения…';
 clearTimeout(saveTimer);
 saveTimer=setTimeout(saveConfig,delay);
}
function bindFanEvents(){
 $('#fans').querySelectorAll('[data-fan]').forEach(card=>{
  const index=Number(card.dataset.fan),fan=config.fans[index];
  card.querySelectorAll('[data-field]').forEach(el=>el.addEventListener(el.type==='checkbox'?'change':(el.type==='number'?'change':'input'),()=>{const value=el.type==='checkbox'?el.checked:(el.type==='number'?Number(el.value):el.value);if(el.type==='number'&&(!Number.isInteger(value)||value<0||value>100)){el.value=Number(fan[el.dataset.field]??100);return;}fan[el.dataset.field]=value;markSettingsChanged();}));
  card.querySelectorAll('[data-source]').forEach(el=>el.addEventListener('change',()=>{markSettingsChanged();const id=el.dataset.source,src=fan.sources||[];fan.sources=el.checked?[...new Set([...src,id])]:src.filter(x=>x!==id);updateLiveValues();}));
  const svg=card.querySelector('[data-curve-chart]');
  const editor=card.querySelector('[data-point-editor]');
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const redraw=()=>{
   const pts=fan.curve,chart=card.querySelector('[data-curve-chart]');
   if(!chart)return;
   const circles=chart.querySelectorAll('[data-curve-point]');
   const vb=chart.viewBox.baseVal,left=48,right=548,top=22,bottom=258;
   const minT=20,maxT=100;
   const x=t=>left+(Number(t)-minT)/(maxT-minT||1)*(right-left),y=p=>bottom-Number(p)/100*(bottom-top);
   circles.forEach((c,i)=>{c.setAttribute('cx',x(pts[i].temp));c.setAttribute('cy',y(pts[i].pwm));c.classList.toggle('selected',selectedPoints[index]===i);});
   const line=chart.querySelector('[data-curve-line]');if(line)line.setAttribute('points',pts.map(p=>x(p.temp)+','+y(p.pwm)).join(' '));
   const chosen=selectedPoints[index];
   const tempInput=card.querySelector('[data-selected-temp]'),pwmInput=card.querySelector('[data-selected-pwm]');
   if(chosen!==undefined&&pts[chosen]){tempInput.value=pts[chosen].temp;pwmInput.value=pts[chosen].pwm;editor.classList.remove('empty-selection');}
   else{tempInput.value='';pwmInput.value='';editor.classList.add('empty-selection');}
   card.querySelector('[data-remove-point]').disabled=pts.length<=2||chosen===undefined;
   card.querySelector('[data-add-point]').disabled=pts.length>=12;
  };
  const selectPoint=i=>{selectedPoints[index]=i;redraw();};
  const setPoint=(key,value)=>{
   const i=selectedPoints[index];if(i===undefined||!Number.isFinite(value))return;
   const pts=fan.curve;
   if(key==='temp'){
    const low=i===0?20:Number(pts[i-1].temp)+0.5,high=i===pts.length-1?100:Number(pts[i+1].temp)-0.5;
    pts[i].temp=Number(clamp(value,low,high).toFixed(1));
   }else pts[i].pwm=Math.round(clamp(value,0,100));
   markSettingsChanged();redraw();
  };
  editor.querySelector('[data-selected-temp]').addEventListener('change',e=>setPoint('temp',Number(e.target.value)));
  editor.querySelector('[data-selected-pwm]').addEventListener('change',e=>setPoint('pwm',Number(e.target.value)));
  card.querySelector('[data-add-point]').addEventListener('click',()=>{
   if(fan.curve.length>=12)return;
   const pts=fan.curve;let best=0,bestGap=-1;
   for(let i=1;i<pts.length;i++){const gap=Number(pts[i].temp)-Number(pts[i-1].temp);if(gap>bestGap){bestGap=gap;best=i;}}
   const a=pts[Math.max(0,best-1)],b=pts[Math.min(pts.length-1,best)];
   if(bestGap>1){pts.push({temp:Number(((Number(a.temp)+Number(b.temp))/2).toFixed(1)),pwm:Math.round((Number(a.pwm)+Number(b.pwm))/2)});pts.sort((a,b)=>a.temp-b.temp);selectedPoints[index]=pts.findIndex(p=>p.temp===Number(((Number(a.temp)+Number(b.temp))/2).toFixed(1)));}
   else{const last=pts[pts.length-1];if(Number(last.temp)>=99.5)return;pts.push({temp:Math.min(100,Number(last.temp)+5),pwm:Math.min(100,Number(last.pwm)+5)});selectedPoints[index]=pts.length-1;}
   markSettingsChanged();renderFanCards();
  });
  card.querySelector('[data-remove-point]').addEventListener('click',()=>{const i=selectedPoints[index];if(i===undefined||fan.curve.length<=2)return;fan.curve.splice(i,1);selectedPoints[index]=Math.min(i,fan.curve.length-1);markSettingsChanged();renderFanCards();});
  if(svg){
   let dragIndex=null;
   const coords=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return {x:q.x,y:q.y};};
   const applyDrag=e=>{
    if(dragIndex===null)return;
    const q=coords(e),pts=fan.curve,left=48,right=548,top=22,bottom=258;
    const minT=20,maxT=100;
    let temp=minT+(q.x-left)/(right-left)*(maxT-minT),pwm=(bottom-q.y)/(bottom-top)*100;
    const i=dragIndex,low=i===0?20:Number(pts[i-1].temp)+0.5,high=i===pts.length-1?100:Number(pts[i+1].temp)-0.5;
    pts[i].temp=Number(clamp(temp,low,high).toFixed(1));pts[i].pwm=Math.round(clamp(pwm,0,100));
    markSettingsChanged();redraw();
   };
   svg.addEventListener('pointerdown',e=>{
    const point=e.target.closest('[data-curve-point]');
    if(point){dragIndex=Number(point.dataset.curvePoint);selectPoint(dragIndex);svg.setPointerCapture(e.pointerId);e.preventDefault();}
    else if(e.target.closest('[data-curve-chart]')&&fan.curve.length<12){
     const q=coords(e),pts=fan.curve,left=48,right=548,top=22,bottom=258;
     const minT=20,maxT=100;
     const temp=clamp(minT+(q.x-left)/(right-left)*(maxT-minT),20,100),pwm=clamp((bottom-q.y)/(bottom-top)*100,0,100);
     const nearest=pts.reduce((best,p,i)=>Math.abs(Number(p.temp)-temp)<Math.abs(Number(pts[best].temp)-temp)?i:best,0);
     if(pts.length<12&&Math.abs(Number(pts[nearest].temp)-temp)>1){pts.push({temp:Number(temp.toFixed(1)),pwm:Math.round(pwm)});pts.sort((a,b)=>a.temp-b.temp);selectedPoints[index]=pts.findIndex(p=>p.temp===Number(temp.toFixed(1)));markSettingsChanged();renderFanCards();}
    }
   });
   svg.addEventListener('pointermove',applyDrag);
   const finish=()=>{if(dragIndex!==null){dragIndex=null;renderFanCards();}};
   svg.addEventListener('pointerup',finish);svg.addEventListener('pointercancel',finish);
  }
  redraw();
 });
}
function updateLiveValues(){
 if(!state||!config)return;
 state.fans?.forEach((live,index)=>{
  const card=$('[data-fan="'+index+'"]');if(!card)return;
  $('[data-live="pwm"]',card).textContent=live.pwm+'%';
  $('[data-live="rpm"]',card).textContent=live.rpm+' RPM';
  const mode=$('[data-live="mode"]',card);if(mode){mode.textContent=live.failsafe?'Нет температур — PWM '+live.pwm+'%':'По кривой';mode.classList.toggle('invalid',!!live.failsafe);}
  const avg=averageFor(config.fans[index]),el=$('[data-average]',card);
  if(el){el.textContent=avg===null?'—':avg.toFixed(1)+' °C';el.classList.toggle('invalid',avg===null);}
 });
}
async function saveConfig(){
 clearTimeout(saveTimer);
 if(saveInProgress){saveTimer=setTimeout(saveConfig,150);return;}
 const status=$('#save-status');
 const revision=saveRevision;
 status.textContent='Сохранение…';
 saveInProgress=true;
 try{
  for(const fan of config.fans){
   if(!Array.isArray(fan.curve)||fan.curve.length<2||fan.curve.length>12)throw new Error('Для каждого канала нужно 2–12 точек');
   fan.curve.sort((a,b)=>Number(a.temp)-Number(b.temp));
   for(let i=0;i<fan.curve.length;i++){const p=fan.curve[i];if(!Number.isFinite(Number(p.temp))||Number(p.temp)<20||Number(p.temp)>100||!Number.isFinite(Number(p.pwm))||Number(p.pwm)<0||Number(p.pwm)>100)throw new Error('Температура должна быть 20–100 °C, PWM — 0–100 %');if(i&&Number(p.temp)<=Number(fan.curve[i-1].temp))throw new Error('Температуры точек должны возрастать');}
  }
  await api('/config',{method:'POST',body:JSON.stringify(config)});
  if(revision===saveRevision){
   settingsDirty=false;
   status.textContent='Сохранено';
  }else{
   settingsDirty=true;
   status.textContent='Сохранение новых изменений…';
  }
 }catch(error){
  status.textContent='Ошибка сохранения: '+error.message;
 }finally{
  saveInProgress=false;
  if(revision!==saveRevision){
   clearTimeout(saveTimer);
   saveTimer=setTimeout(saveConfig,150);
  }
 }
}
async function refresh(){
 try{
  state=await api('/state');
  const testSlider=$('#test-temperature');
  if(testSlider&&document.activeElement!==testSlider){testSlider.value=Number(state.test_temperature??40);$('#test-temperature-value').textContent=Number(testSlider.value).toFixed(1)+' °C';}
  const connection=$('#connection');
  const timedOut=!state.usb_online;
  const updateCount=Number(state.usb_update_count??0);
  if(timedOut){connection.className='connection timeout';connection.title='Время ожидания температур истекло';connection.setAttribute('aria-label','Время ожидания температур истекло');}
  else if(lastUsbUpdateCount!==null&&updateCount!==lastUsbUpdateCount){connection.classList.remove('pulse');void connection.offsetWidth;connection.className='connection pulse';connection.title='Получены новые температуры';connection.setAttribute('aria-label','Получены новые температуры');}
  else if(!connection.classList.contains('pulse')){connection.className='connection neutral';connection.title='Ожидание новых температур';connection.setAttribute('aria-label','Ожидание новых температур');}
  lastUsbUpdateCount=updateCount;
  const signature=(state.disks||[]).map(d=>d.id).sort().join('|');
  if(!config){config=await api('/config');diskSignature=signature;renderFanCards();}
  else if(signature!==diskSignature&&!settingsDirty){diskSignature=signature;renderFanCards();}
  else{
   updateLiveValues();
   if(!settingsDirty){
    $$('#fans [data-fan]').forEach((card,index)=>{
     const sourceBox=$('.sources',card),ids=(state.disks||[]).map(d=>d.id).join('|');
     if(sourceBox&&sourceBox.dataset.signature!==ids){
      sourceBox.dataset.signature=ids;
      const selected=config.fans[index].sources||[];
      sourceBox.innerHTML=sourceOptionsFor(config.fans[index]);
      sourceBox.querySelectorAll('[data-source]').forEach(el=>el.addEventListener('change',()=>{const id=el.dataset.source,src=config.fans[index].sources||[];config.fans[index].sources=el.checked?[...new Set([...src,id])]:src.filter(x=>x!==id);markSettingsChanged();updateLiveValues();}));
     }else if(sourceBox){sourceBox.querySelectorAll('.source').forEach(label=>{const id=$('[data-source]',label)?.dataset.source,disk=state.disks?.find(d=>d.id===id),temp=$('.source-temp',label);if(temp&&disk)temp.textContent=Number(disk.temp).toFixed(1)+' °C';});}
    });
   }
  }
 }catch(error){const connection=$('#connection');connection.textContent='Нет связи с ESP32';connection.className='connection offline';}
}
refresh();setInterval(refresh,1000);
