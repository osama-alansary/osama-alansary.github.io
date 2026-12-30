async function loadData(){
  try{const r=await fetch('data.json?t='+Date.now());if(r.ok)return await r.json();}catch(e){}
  return {course:{title:'خطة الكورس',subtitle:'',lessons:[]},ranking:[],exams:[]};
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initial=n=>esc(String(n||'؟').trim().charAt(0));
function fmtDate(iso){const d=new Date(iso);return isNaN(d)?'':d.toLocaleString('ar-EG',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});}
function countdown(ms){
  if(ms<=0)return '';
  const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sec=s%60,parts=[];
  if(d)parts.push(d+' يوم'); if(h||d)parts.push(h+' ساعة'); parts.push(m+' دقيقة');
  if(!d&&!h)parts.push(sec+' ثانية');
  return parts.join(' و');
}
function toggleBtn(btn,key){
  const on=localStorage.getItem(key)==='1';
  localStorage.setItem(key,on?'0':'1');
  btn.classList.toggle('on',!on);
}
async function renderCourse(){
  const el=document.getElementById('lessons');if(!el)return;
  const data=await loadData(),c=data.course||{},lessons=c.lessons||[];
  const t=document.getElementById('course-title');if(t)t.textContent=c.title||'خطة الكورس';
  const s=document.getElementById('course-sub');if(s)s.textContent=c.subtitle||'';
  const done=lessons.filter(l=>/متاح|تم|خلص/.test(l.status||'')).length;
  const pct=lessons.length?Math.round(done/lessons.length*100):0;
  const bar=document.getElementById('progress-bar');if(bar)bar.style.width=pct+'%';
  const pt=document.getElementById('progress-text');if(pt)pt.textContent=lessons.length?`اتنشر ${done} من ${lessons.length} دروس (${pct}٪)`:'';
  el.innerHTML=lessons.length?lessons.map((l,i)=>`
  <article class="card fade" data-search="${esc((l.title+' '+l.desc).toLowerCase())}">
    <div class="post-head"><div class="post-ava">🌿</div><div>
      <h3>الدرس ${i+1}: ${esc(l.title)}</h3><small>أسامة عمرو · ${esc(l.duration||'')}</small>
    </div></div>
    <p class="post-body">${esc(l.desc)}</p>
    <div class="meta">${l.duration?`<span class="tag">🗓 ${esc(l.duration)}</span>`:''}${l.status?`<span class="tag gold">${esc(l.status)}</span>`:''}</div>
    <div class="post-actions">
      <button class="${localStorage.getItem('like'+i)==='1'?'on':''}" onclick="toggleBtn(this,'like${i}')">👍 أعجبني</button>
      <button class="${localStorage.getItem('save'+i)==='1'?'on':''}" onclick="toggleBtn(this,'save${i}')">🔖 حفظ</button>
      <button onclick="navigator.share?navigator.share({title:document.title,url:location.href}):navigator.clipboard.writeText(location.href)">↗ مشاركة</button>
    </div>
  </article>`).join(''):'<div class="card empty">لسه مفيش خطة منشورة.</div>';
}
async function renderRanking(){
  const pod=document.getElementById('podium'),list=document.getElementById('ranking-list');
  if(!pod&&!list)return;
  const data=await loadData();
  const rows=[...(data.ranking||[])].sort((a,b)=>(b.points||0)-(a.points||0));
  if(pod){
    const top=rows.slice(0,3),order=[top[1],top[0],top[2]].filter(Boolean),medals={0:'🥇',1:'🥈',2:'🥉'};
    pod.innerHTML=order.map(s=>{const i=rows.indexOf(s);return `<div class="pod fade ${i===0?'first':''}">
      <div class="medal">${medals[i]}</div><div class="ava">${initial(s.name)}</div>
      <h3>${esc(s.name)}</h3><div class="pts">${esc(s.points)} نقطة</div></div>`;}).join('');
  }
  if(list){
    list.innerHTML=rows.length?rows.map((s,i)=>`
    <div class="row-item" data-search="${esc(String(s.name).toLowerCase())}">
      <strong style="font-size:19px;min-width:34px">${i+1}</strong>
      <div class="row-ava">${initial(s.name)}</div>
      <div class="row-main"><h3>${esc(s.name)}</h3>
        <div>${(s.badges||[]).map(b=>`<span class="badge">${esc(b)}</span>`).join('')}${(s.certificates||[]).map(c=>`<span class="cert">🎓 ${esc(c)}</span>`).join('')}</div>
      </div><span class="pts">${esc(s.points)} نقطة</span>
    </div>`).join(''):'<div class="empty">لسه مفيش ترتيب منشور.</div>';
  }
}
let examsCache=[];
async function renderExams(){
  const el=document.getElementById('exams');if(!el)return;
  const data=await loadData();
  examsCache=(data.exams||[]).slice().sort((a,b)=>new Date(a.showAt)-new Date(b.showAt));
  drawExams();setInterval(drawExams,1000);
}
function drawExams(){
  const el=document.getElementById('exams');if(!el)return;
  const now=Date.now();
  if(!examsCache.length){el.innerHTML='<div class="card empty">📭<br>مفيش امتحانات قادمة معلنة دلوقتي.<br>تابع الصفحة دي، وأي امتحان جديد هيظهر هنا.</div>';return;}
  el.innerHTML=examsCache.map(x=>{
    const showAt=new Date(x.showAt).getTime(),open=isNaN(showAt)||now>=showAt;
    return `<article class="card exam fade"><div>
      <div class="post-head"><div class="post-ava">📝</div><div><h3>${esc(x.title)}</h3>
      <small>${x.examAt?'ميعاد الامتحان: '+fmtDate(x.examAt):'امتحان قادم'}</small></div></div>
      ${open?'<p class="count">✅ الرابط متاح دلوقتي، بالتوفيق!</p>':`<p>🔒 الرابط هيظهر: ${fmtDate(x.showAt)}</p><p class="count">⏳ باقي: ${countdown(showAt-now)}</p>`}
    </div>
    ${open&&x.url?`<a class="btn green" href="${esc(x.url)}" target="_blank" rel="noopener">ادخل الامتحان ←</a>`:'<span class="btn locked">🔒 لسه مقفول</span>'}
    </article>`;
  }).join('');
}
document.addEventListener('input',e=>{
  if(e.target.id!=='site-search')return;
  const q=e.target.value.trim().toLowerCase();
  document.querySelectorAll('[data-search]').forEach(el=>{
    el.style.display=!q||el.dataset.search.includes(q)?'':'none';
  });
});
renderCourse();renderRanking();renderExams();
