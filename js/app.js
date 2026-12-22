import { D, params } from './data.js';
const themeButton=document.getElementById('themeBtn');
function applyTheme(theme){
  const selected=theme==='light'?'light':'dark';
  document.documentElement.dataset.theme=selected;
  document.documentElement.style.colorScheme=selected;
  themeButton.textContent=selected==='dark'?'Светлая тема':'Тёмная тема';
  themeButton.setAttribute('aria-label',selected==='dark'?'Включить светлую тему':'Включить тёмную тему');
  try{localStorage.setItem('cnc-book-theme',selected)}catch(e){}
}
let savedTheme='dark';
try{savedTheme=localStorage.getItem('cnc-book-theme')||'dark'}catch(e){}
applyTheme(savedTheme);
themeButton.addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));

let cycleGroup='all';
const cards=document.getElementById('cards'),search=document.getElementById('search'),machine=document.getElementById('machine'),control=document.getElementById('control');let kind='all',view='codes';
function matchesMachine(x){return machine.value==='all'||x.type==='Все'||x.type.split(', ').includes(machine.value)}
function matchesControl(x){return control.value==='all'||x.controls==='Все'||x.controls.includes(control.value)||x.controls.includes('совместимые')||x.controls.includes('Зависит')}
function resetCycleGroup(){
  cycleGroup='all';
  document.querySelectorAll('[data-cycle-group]').forEach(z=>z.classList.toggle('active',z.dataset.cycleGroup==='all'));
}
function render(){
  const q=search.value.trim().toLowerCase();
  const isCycleView=kind==='CYCLE'&&view==='codes';
  document.getElementById('cyclePanel').classList.toggle('hide',!isCycleView);
  let arr=D.filter(x=>{
    const isCycle=x.code.startsWith('CYCLE');
    const kindMatch=kind==='all'||(kind==='CYCLE'?isCycle:x.code.startsWith(kind));
    const groupMatch=!isCycle||!isCycleView||cycleGroup==='all'||x.group===cycleGroup;
    return kindMatch&&groupMatch&&matchesMachine(x)&&matchesControl(x)&&(!q||[x.code,x.name,x.params,x.example,x.type,x.controls,x.warning,x.group||''].join(' ').toLowerCase().includes(q));
  });
  document.getElementById('count').textContent=arr.length+(isCycleView?' циклов':' команд');
  document.getElementById('listTitle').textContent=isCycleView?'Циклы SINUMERIK 840D':kind==='G'?'G-коды':kind==='M'?'M-коды':'Справочник команд';
  if(!arr.length){cards.innerHTML='<div class="empty">Ничего не найдено. Попробуй изменить запрос или фильтры.</div>';return;}
  const cardMarkup=arr.map(x=>{
    const isCycle=x.code.startsWith('CYCLE');
    const details=isCycle
      ? `<div class="cycle-label">${x.group}</div><div class="kv"><span class="k">Назначение</span><span class="v">${x.name}</span></div><div class="kv"><span class="k">Вызов</span><span class="v"><div class="cycle-call">${x.example}</div></span></div><div class="kv"><span class="k">Параметры</span><span class="v">${x.params}</span></div><div class="kv"><span class="k">Стойка</span><span class="v">SINUMERIK 840D</span></div><div class="warn">⚠ ${x.warning}</div>`
      : `<div class="kv"><span class="k">Параметры</span><span class="v">${x.params}</span></div><div class="kv"><span class="k">Пример</span><span class="v"><div class="example">${x.example}</div></span></div><div class="kv"><span class="k">Совместимость</span><span class="v">${x.controls}</span></div><div class="warn">⚠ ${x.warning}</div>`;
    return `<details class="item"><summary><span class="code${isCycle?' cycle-code':''}">${x.code}</span><span><span class="itemtitle">${x.name}</span><span class="sub">${isCycle?x.group+' · SINUMERIK 840D':x.type+' · '+x.controls}</span></span><span class="chev">⌄</span></summary><div class="detail">${details}</div></details>`;
  });
  const columnCount=window.matchMedia('(min-width:1280px)').matches?3:window.matchMedia('(min-width:760px)').matches?2:1;
  const columns=Array.from({length:columnCount},()=>[]);
  cardMarkup.forEach((html,index)=>columns[index%columnCount].push(html));
  cards.innerHTML=columns.map(items=>`<div class="card-column">${items.join('')}</div>`).join('');
}
function renderParams(){document.getElementById('paramRows').innerHTML=params.filter(p=>!search.value||p.join(' ').toLowerCase().includes(search.value.toLowerCase())).map(p=>`<tr><td>${p[0]}</td><td>${p[1]}</td><td><code>${p[2]}</code></td><td>${p[3]}</td></tr>`).join('')}
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{
  const nextKind=b.dataset.kind;
  if(nextKind!=='CYCLE')resetCycleGroup();
  kind=nextKind;
  document.querySelectorAll('[data-kind]').forEach(z=>z.classList.toggle('active',z===b));
  if(kind==='CYCLE'){control.value='all';resetCycleGroup();}
  if(kind==='P'){
    view='params';
    document.querySelectorAll('[data-view]').forEach(z=>z.classList.toggle('active',z.dataset.view==='params'));
    ['codes','params','notes'].forEach(v=>document.getElementById(v+'View').classList.toggle('hide',v!=='params'));
    document.getElementById('cyclePanel').classList.add('hide');
    renderParams();
  }else{
    if(view!=='codes'){
      view='codes';
      document.querySelectorAll('[data-view]').forEach(z=>z.classList.toggle('active',z.dataset.view==='codes'));
      ['codes','params','notes'].forEach(v=>document.getElementById(v+'View').classList.toggle('hide',v!=='codes'));
    }
    render();
  }
});
document.querySelectorAll('[data-cycle-group]').forEach(b=>b.onclick=()=>{
  cycleGroup=b.dataset.cycleGroup;
  document.querySelectorAll('[data-cycle-group]').forEach(z=>z.classList.toggle('active',z===b));
  render();
});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
  const nextView=b.dataset.view;
  if(nextView!=='codes'&&kind==='CYCLE')resetCycleGroup();
  view=nextView;
  if(view==='codes'&&kind==='P'){
    kind='all';
    document.querySelectorAll('[data-kind]').forEach(z=>z.classList.toggle('active',z.dataset.kind==='all'));
  }
  document.querySelectorAll('[data-view]').forEach(z=>z.classList.toggle('active',z===b));
  ['codes','params','notes'].forEach(v=>document.getElementById(v+'View').classList.toggle('hide',v!==view));
  document.getElementById('cyclePanel').classList.add('hide');
  if(view==='params')renderParams();else if(view==='codes')render();
});
search.oninput=()=>{render();renderParams()};machine.onchange=render;control.onchange=render;
document.getElementById('hideHelp').onclick=()=>document.getElementById('iosHelp').classList.add('hide');
let deferredPrompt;
const desktopQuery=window.matchMedia('(min-width:760px)');
const installHelpDismissKey='cnc-book-install-help-dismissed';
function isInstallHelpDismissed(){
  try{return localStorage.getItem(installHelpDismissKey)==='1'}catch(e){return false}
}
function applyDeviceLayout(){
  const desktop=desktopQuery.matches;
  document.documentElement.dataset.layout=desktop?'desktop':'mobile';
  const help=document.getElementById('iosHelp');
  const install=document.getElementById('installBtn');
  if(desktop){
    install.textContent='Установить';
    help.innerHTML='<b>Установка на компьютер:</b> в Chrome или Edge открой меню браузера и выбери «Установить ЧПУ — карманный справочник» или «Установить приложение». Если команда недоступна, сайт можно сохранить в закладки. <button class="smallbtn" id="hideHelp">Понятно</button>';
    help.classList.add('hide');
  }else{
    install.textContent='На экран +';
    help.innerHTML='<b>Добавить на экран iPhone:</b> открой сайт в Safari → нажми «Поделиться» → «На экран Домой» → «Добавить». После размещения справочник открывается как отдельное приложение. <button class="smallbtn" id="hideHelp">Понятно</button> <button class="smallbtn" id="hideHelpForever" type="button">Больше не показывать</button>';
    help.classList.toggle('hide',isInstallHelpDismissed());
  }
  document.getElementById('hideHelp').onclick=()=>help.classList.add('hide');
  const hideForever=document.getElementById('hideHelpForever');
  if(hideForever)hideForever.onclick=()=>{
    try{localStorage.setItem(installHelpDismissKey,'1')}catch(e){}
    help.classList.add('hide');
  };
}
applyDeviceLayout();
if(desktopQuery.addEventListener)desktopQuery.addEventListener('change',()=>{applyDeviceLayout();render()});
else desktopQuery.addListener(()=>{applyDeviceLayout();render()});
const wideQuery=window.matchMedia('(min-width:1280px)');
if(wideQuery.addEventListener)wideQuery.addEventListener('change',render);else wideQuery.addListener(render);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e});
document.getElementById('installBtn').onclick=async()=>{
  if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;}
  else{const help=document.getElementById('iosHelp');help.classList.remove('hide');help.scrollIntoView({behavior:'smooth'});}
};
render();renderParams();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
