const style=document.createElement("style");
style.textContent=":root{color-scheme:dark;font-family:Arial,sans-serif;background:#000;color:#eee}*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#000;color:#eee}body{padding:18px 14px}#fan-app{max-width:760px;margin:0 auto}.topline{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 16px}.topline h1{font-size:19px;font-weight:600;margin:0}.connection{font-size:12px;color:#999;white-space:nowrap}.connection.online{color:#27c878}.connection.offline{color:#e0a34d}.fan-card{border:1px solid #292929;border-radius:12px;padding:16px 14px;margin:0 0 16px;background:#050505}.fan-title{font-size:15px;font-weight:600;margin:0 0 16px}.fan-name{font:inherit;color:inherit;background:transparent;border:0;border-bottom:1px solid #444;outline:none;width:min(260px,65%);padding:2px 0}.metrics{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}.metric-label{display:block;color:#aaa;font-size:12px;margin-bottom:6px}.metric-value{display:block;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;text-align:right}.metric-line{display:flex;justify-content:space-between;align-items:center;padding:2px 0}.section{border-top:1px solid #242424;padding-top:16px;margin-top:14px}.section-title{font-size:13px;font-weight:600;margin:0 0 8px}.section-help{font-size:11px;color:#888;margin:0 0 10px}.sources{display:grid;gap:7px}.source{display:flex;align-items:center;gap:8px;font-size:13px;color:#ddd;min-height:20px}.source input{width:15px;height:15px;margin:0;accent-color:#eee}.source-temp{margin-left:auto;color:#aaa;font-variant-numeric:tabular-nums}.average{display:flex;justify-content:space-between;align-items:center;margin-top:16px;font-size:13px;font-weight:600}.average-value{font-size:15px;color:#20c878;font-variant-numeric:tabular-nums}.average-value.invalid{color:#999}.curve-section{margin-top:16px}.curve-chart{display:block;width:100%;height:auto;overflow:visible;margin:6px 0 8px}.curve-chart text{font-family:Arial,sans-serif;fill:#777;font-size:10px}.curve-chart .axis{stroke:#333;stroke-width:1}.curve-chart .curve{fill:none;stroke:#3978c6;stroke-width:2}.curve-chart .point{fill:#3978c6;stroke:#6e9bd7;stroke-width:1}.curve-editor{width:100%;border-collapse:collapse;margin-top:8px}.curve-editor th,.curve-editor td{border-bottom:1px solid #222;padding:7px 4px;font-size:12px;text-align:left}.curve-editor th{color:#999;font-weight:500}.curve-editor input{width:78px;max-width:100%;background:#101010;color:#eee;border:1px solid #393939;border-radius:5px;padding:6px}.actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}button{background:#171717;color:#eee;border:1px solid #444;border-radius:6px;padding:7px 10px;font-size:12px;cursor:pointer}button:disabled{opacity:.35;cursor:default}.save-row{display:flex;align-items:center;gap:12px;margin:8px 0 18px}.save{background:#1d382b;border-color:#276442}.save-status{font-size:12px;color:#999}.empty{font-size:13px;color:#888;padding:12px 0}.fan-enabled{display:flex;align-items:center;gap:7px;color:#aaa;font-size:12px;margin-top:12px}.fan-enabled input{accent-color:#eee}@media(max-width:520px){body{padding:12px 9px}.fan-card{padding:14px 11px}.curve-editor input{width:68px}}";
document.head.appendChild(style);
document.body.innerHTML='<main id="fan-app"><header class="topline"><h1>Управление вентиляторами</h1><span id="connection" class="connection">Подключение…</span></header><div id="fans"><div class="empty">Загрузка настроек…</div></div><div class="save-row"><button id="save-all" class="save">Сохранить настройки</button><span id="save-status" class="save-status"></span></div></main>';
const API=location.protocol+'//'+location.hostname+':8788/api';
let config=null,state=null,settingsDirty=false,diskSignature="";
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,options={}){const headers={...(options.headers||{})};if(options.method==='POST')headers['Content-Type']='application/json';const response=await fetch(API+path,{...options,headers});if(!response.ok)throw new Error(await response.text()||response.statusText);return response.json();}
function averageFor(fan){const selected=fan.sources||[];if(!selected.length)return null;const disks=state?.disks||[],values=[];for(const id of selected){const disk=disks.find(d=>d.id===id);if(!disk||!Number.isFinite(Number(disk.temp)))return null;values.push(Number(disk.temp));}return values.reduce((a,b)=>a+b,0)/values.length;}
function chartFor(fan){
 const points=fan.curve||[],minT=Math.min(20,...points.map(p=>Number(p.temp))),maxT=Math.max(80,...points.map(p=>Number(p.temp))),left=42,right=548,top=16,bottom=178;
 const x=t=>left+(Number(t)-minT)/(maxT-minT||1)*(right-left),y=p=>bottom-Number(p)/100*(bottom-top);
 let svg='<svg class="curve-chart" viewBox="0 0 560 205" role="img" aria-label="Кривая температуры и скорости вентилятора">';
 [0,30,60,90,100].forEach(v=>{svg+='<line class="axis" x1="'+left+'" y1="'+y(v)+'" x2="'+right+'" y2="'+y(v)+'"/><text x="5" y="'+(y(v)+3)+'">'+v+'%</text>';});
 [minT,Math.round((minT+maxT)/2),maxT].forEach(v=>{svg+='<line class="axis" x1="'+x(v)+'" y1="'+top+'" x2="'+x(v)+'" y2="'+bottom+'"/><text text-anchor="middle" x="'+x(v)+'" y="195">'+v+'°C</text>';});
 if(points.length){svg+='<polyline class="curve" points="'+points.map(p=>x(p.temp)+','+y(p.pwm)).join(' ')+'"/>';points.forEach(p=>{svg+='<circle class="point" cx="'+x(p.temp)+'" cy="'+y(p.pwm)+'" r="3.5"/>';});}
 return svg+'</svg>';
}
function renderFanCards(){
 if(!config)return;
 const disks=state?.disks||[];
 $('#fans').innerHTML=config.fans.map((fan,index)=>{
  const average=averageFor(fan);
  const sources=disks.length?disks.map(d=>'<label class="source"><input type="checkbox" data-source="'+esc(d.id)+'" '+((fan.sources||[]).includes(d.id)?'checked':'')+'> <span>'+esc(d.id)+'</span><span class="source-temp">'+Number(d.temp).toFixed(1)+' °C</span></label>').join(''):'<div class="empty">Ожидание температур от USB</div>';
  const rows=(fan.curve||[]).map((point,j)=>'<tr><td><input type="number" step="0.5" min="-20" max="150" data-point="'+j+'" data-key="temp" value="'+Number(point.temp)+'"></td><td><input type="number" min="0" max="100" data-point="'+j+'" data-key="pwm" value="'+Number(point.pwm)+'"></td><td><button type="button" data-delete-point="'+j+'" '+(fan.curve.length<=2?'disabled':'')+'>Удалить</button></td></tr>').join('');
  return '<article class="fan-card" data-fan="'+index+'"><h2 class="fan-title">Вентилятор '+(index+1)+' — <input class="fan-name" type="text" data-field="name" aria-label="Название вентилятора" value="'+esc(fan.name||('Вентилятор '+(index+1)))+'"></h2><div class="metrics"><div><div class="metric-line"><span class="metric-label">PWM</span><strong class="metric-value" data-live="pwm">—</strong></div><div class="metric-line"><span class="metric-label">Обороты</span><strong class="metric-value" data-live="rpm">—</strong></div></div><div><div class="metric-line"><span class="metric-label">Состояние</span><strong class="metric-value" data-live="status">—</strong></div><div class="metric-line"><span class="metric-label">Температура</span><strong class="metric-value" data-live="temp">—</strong></div></div></div><section class="section"><h3 class="section-title">Источники температуры</h3><p class="section-help">Выбрать датчики, участвующие в расчёте средней температуры</p><div class="sources">'+sources+'</div><div class="average"><span>Средняя температура</span><span class="average-value '+(average===null?'invalid':'')+'" data-average>'+(average===null?'—':average.toFixed(1)+' °C')+'</span></div></section><section class="section curve-section"><h3 class="section-title">Кривая охлаждения</h3><p class="section-help">Зависимость температуры от скорости вентилятора</p>'+chartFor(fan)+'<table class="curve-editor"><thead><tr><th>Температура, °C</th><th>PWM, %</th><th></th></tr></thead><tbody>'+rows+'</tbody></table><div class="actions"><button type="button" data-add-point '+(fan.curve.length>=12?'disabled':'')+'>Добавить точку</button></div></section><label class="fan-enabled"><input type="checkbox" data-field="enabled" '+(fan.enabled?'checked':'')+'> Вентилятор включён</label></article>';
 }).join('');
 bindFanEvents();updateLiveValues();
}
function bindFanEvents(){
 $('#fans').querySelectorAll('[data-fan]').forEach(card=>{
  const index=Number(card.dataset.fan),fan=config.fans[index];
  card.querySelectorAll('[data-field]').forEach(el=>el.addEventListener('change',()=>{settingsDirty=true;fan[el.dataset.field]=el.type==='checkbox'?el.checked:el.value;}));
  card.querySelectorAll('[data-source]').forEach(el=>el.addEventListener('change',()=>{settingsDirty=true;const id=el.dataset.source,src=fan.sources||[];fan.sources=el.checked?[...new Set([...src,id])]:src.filter(x=>x!==id);updateLiveValues();}));
  card.querySelectorAll('[data-point]').forEach(el=>el.addEventListener('change',()=>{settingsDirty=true;fan.curve[Number(el.dataset.point)][el.dataset.key]=Number(el.value);renderFanCards();}));
  card.querySelectorAll('[data-delete-point]').forEach(el=>el.addEventListener('click',()=>{settingsDirty=true;fan.curve.splice(Number(el.dataset.deletePoint),1);renderFanCards();}));
  card.querySelector('[data-add-point]').addEventListener('click',()=>{if(fan.curve.length>=12)return;settingsDirty=true;const last=fan.curve[fan.curve.length-1]||{temp:30,pwm:25};fan.curve.push({temp:Number(last.temp)+10,pwm:Math.min(100,Number(last.pwm)+10)});renderFanCards();});
 });
}
function updateLiveValues(){
 if(!state||!config)return;
 state.fans?.forEach((live,index)=>{
  const card=$('[data-fan="'+index+'"]');if(!card)return;
  $('[data-live="pwm"]',card).textContent=live.pwm+'%';
  $('[data-live="rpm"]',card).textContent=live.rpm+' RPM';
  $('[data-live="status"]',card).textContent=live.failsafe?'Аварийный':'Работа';
  $('[data-live="temp"]',card).textContent=live.temperature>=0?Number(live.temperature).toFixed(1)+' °C':'—';
  const avg=averageFor(config.fans[index]),el=$('[data-average]',card);
  if(el){el.textContent=avg===null?'—':avg.toFixed(1)+' °C';el.classList.toggle('invalid',avg===null);}
 });
}
async function saveConfig(){
 const status=$('#save-status');status.textContent='Сохранение…';
 try{
  for(const fan of config.fans){
   if(!Array.isArray(fan.curve)||fan.curve.length<2||fan.curve.length>12)throw new Error('Для каждого вентилятора нужно 2–12 точек');
   fan.curve.sort((a,b)=>Number(a.temp)-Number(b.temp));
   for(let i=0;i<fan.curve.length;i++){const p=fan.curve[i];if(!Number.isFinite(Number(p.temp))||Number(p.temp)<-20||Number(p.temp)>150||!Number.isFinite(Number(p.pwm))||Number(p.pwm)<0||Number(p.pwm)>100)throw new Error('Проверь значения кривой');if(i&&Number(p.temp)<=Number(fan.curve[i-1].temp))throw new Error('Температуры точек должны возрастать');}
  }
  await api('/config',{method:'POST',body:JSON.stringify(config)});settingsDirty=false;status.textContent='Сохранено';renderFanCards();
 }catch(error){status.textContent='Ошибка: '+error.message;}
}
$('#save-all').addEventListener('click',saveConfig);
async function refresh(){
 try{
  state=await api('/state');
  const connection=$('#connection');connection.textContent=state.usb_online?'USB подключён':'Нет данных USB';connection.className='connection '+(state.usb_online?'online':'offline');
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
      sourceBox.innerHTML=state.disks?.length?state.disks.map(d=>'<label class="source"><input type="checkbox" data-source="'+esc(d.id)+'" '+(selected.includes(d.id)?'checked':'')+'> <span>'+esc(d.id)+'</span><span class="source-temp">'+Number(d.temp).toFixed(1)+' °C</span></label>').join(''):'<div class="empty">Ожидание температур от USB</div>';
      sourceBox.querySelectorAll('[data-source]').forEach(el=>el.addEventListener('change',()=>{const id=el.dataset.source,src=config.fans[index].sources||[];config.fans[index].sources=el.checked?[...new Set([...src,id])]:src.filter(x=>x!==id);settingsDirty=true;updateLiveValues();}));
     }else if(sourceBox){sourceBox.querySelectorAll('.source').forEach(label=>{const id=$('[data-source]',label)?.dataset.source,disk=state.disks?.find(d=>d.id===id),temp=$('.source-temp',label);if(temp&&disk)temp.textContent=Number(disk.temp).toFixed(1)+' °C';});}
    });
   }
  }
 }catch(error){const connection=$('#connection');connection.textContent='Нет связи с ESP32';connection.className='connection offline';}
}
refresh();setInterval(refresh,1000);
