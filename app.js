async function loadData(){
  try{
    const r=await fetch('data.json?t='+Date.now());
    if(r.ok) return await r.json();
  }catch(e){}
  return {course:{title:'خطة الكورس',subtitle:'',lessons:[]},ranking:[],exams:[]};
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fmtDate(iso){
  const d=new Date(iso);
  return isNaN(d)?'':d.toLocaleString('ar-EG',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
}
function countdown(ms){
  if(ms<=0)return '';
  const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sec=s%60;
  const parts=[];
  if(d)parts.push(d+' يوم');
  if(h||d)parts.push(h+' ساعة');
  parts.push(m+' دقيقة');
  if(!d&&!h)parts.push(sec+' ثانية');
  return parts.join(' و');
}
async function renderCourse(){
  const el=document.getElementById('lessons'); if(!el)return;
  const data=await loadData(),c=data.course||{};
  document.getElementById('course-title').textContent=c.title||'خطة الكورس';
  document.getElementById('course-sub').textContent=c.subtitle||'';
  const lessons=c.lessons||[];
  el.innerHTML=lessons.length?lessons.map((l,i)=>`
    <div class="card lesson"><div class="num">${i+1}</div><div>
      <h3>${esc(l.title)}</h3><p>${esc(l.desc)}</p>
      <div class="meta">${l.duration?`<span class="tag">🗓 ${esc(l.duration)}</span>`:''}${l.status?`<span class="tag gold">${esc(l.status)}</span>`:''}</div>
    </div></div>`).join('')
    :'<div class="card empty">لسه مفيش خطة منشورة.</div>';
}
async function renderRanking(){
  const el=document.getElementById('ranking-body'); if(!el)return;
  const data=await loadData();
  const rows=[...(data.ranking||[])].sort((a,b)=>(b.points||0)-(a.points||0));
  const medals=['🥇','🥈','🥉'];
  el.innerHTML=rows.length?rows.map((s,i)=>`<tr>
      <td class="rank">${medals[i]||''} ${i+1}</td>
      <td><strong>${esc(s.name)}</strong></td>
      <td class="pts">${esc(s.points)} نقطة</td>
      <td>${(s.badges||[]).map(b=>`<span class="badge">${esc(b)}</span>`).join('')||'—'}</td>
      <td>${(s.certificates||[]).map(c=>`<span class="cert">🎓 ${esc(c)}</span>`).join('')||'—'}</td>
    </tr>`).join('')
    :'<tr><td colspan="5" class="empty">لسه مفيش ترتيب منشور.</td></tr>';
}
let examsCache=[];
async function renderExams(){
  const el=document.getElementById('exams'); if(!el)return;
  const data=await loadData();
  examsCache=(data.exams||[]).slice().sort((a,b)=>new Date(a.showAt)-new Date(b.showAt));
  drawExams();
  setInterval(drawExams,1000);
}
function drawExams(){
  const el=document.getElementById('exams'); if(!el)return;
  const now=Date.now();
  if(!examsCache.length){el.innerHTML='<div class="card empty">مفيش امتحانات قادمة معلنة دلوقتي.<br>تابع الصفحة دي، وأي امتحان جديد هيظهر هنا.</div>';return;}
  el.innerHTML=examsCache.map(x=>{
    const showAt=new Date(x.showAt).getTime();
    const open=isNaN(showAt)||now>=showAt;
    return `<div class="card exam"><div>
        <h3>📝 ${esc(x.title)}</h3>
        ${x.examAt?`<p>ميعاد الامتحان: ${fmtDate(x.examAt)}</p>`:''}
        ${open?'<p class="count">الرابط متاح دلوقتي ✅</p>':`<p>الرابط هيظهر: ${fmtDate(x.showAt)}<br><span class="count">باقي: ${countdown(showAt-now)}</span></p>`}
      </div>
      ${open&&x.url?`<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">ادخل الامتحان</a>`:'<span class="btn locked">🔒 لسه مقفول</span>'}
    </div>`;
  }).join('');
}
renderCourse();renderRanking();renderExams();
