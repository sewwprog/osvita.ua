'use strict';
const studySubjects=['Українська мова','Математика','Історія України','Англійська мова','Фізика','Інший предмет'];
function studyDate(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function studyShift(n){const t=new Date();return studyDate(new Date(t.getFullYear(),t.getMonth(),t.getDate()+n))}
function normalizeStudyEntries(x){return Array.isArray(x)?x.slice(-600).filter(e=>e&&typeof e==='object'&&/^\d{4}-\d{2}-\d{2}$/.test(e.day)&&!Number.isNaN(new Date(e.day+'T12:00:00').getTime())&&studySubjects.includes(e.subject)&&Number.isInteger(e.minutes)&&e.minutes>0&&e.minutes<=240).map((e,i)=>({id:String(e.id||i).slice(0,60),day:e.day,subject:e.subject,minutes:e.minutes})):[]}
state.sessions=normalizeStudyEntries(state.sessions);
state.weeklyGoal=Number.isInteger(state.weeklyGoal)&&state.weeklyGoal>=1&&state.weeklyGoal<=28?state.weeklyGoal:5;
function renderDashboard(){
 const now=new Date(),today=studyDate(now),wstart=new Date(now.getFullYear(),now.getMonth(),now.getDate()-((now.getDay()+6)%7));const week=studyDate(wstart),old=studyShift(-29);
 const entries=normalizeStudyEntries(state.sessions).filter(e=>e.day<=today);
 const weekly=entries.filter(e=>e.day>=week);
 const monthly=entries.filter(e=>e.day>=old);
 const minutes=monthly.reduce((a,e)=>a+e.minutes,0);
 $('studyWeekCount').textContent=weekly.length;
 $('studyWeekTarget').textContent='Ціль: '+state.weeklyGoal+' занять';
 $('studyMonthTime').textContent=minutes>=60?Math.floor(minutes/60)+' год '+minutes%60+' хв':minutes+' хв';
 const days=new Set(entries.map(e=>e.day));let offset=days.has(today)?0:-1,streak=0;
 while(streak<600&&days.has(studyShift(offset))){streak++;offset--}
 $('studyStreak').textContent=streak;
 $('studyPlanPercent').textContent=Math.round(state.done.length/taskNames.length*100)+'%';
 $('studyPlanDone').textContent=state.done.length+' із '+taskNames.length+' кроків';
 $('studyWeeklyGoal').value=state.weeklyGoal;
 $('studyWeeklyProgress').style.width=Math.min(100,weekly.length/state.weeklyGoal*100)+'%';
 $('studyGoalText').textContent=weekly.length+' із '+state.weeklyGoal+' занять цього тижня';
 const plot=Array.from({length:7},(_,i)=>{const day=studyShift(i-6);return {day,value:entries.filter(e=>e.day===day).reduce((a,e)=>a+e.minutes,0)}});
 const max=Math.max(30,...plot.map(e=>e.value)),names=['Нд','Пн','Вт','Ср','Чт','Пт','Сб'];
 $('studyChart').innerHTML=plot.map(e=>{const day=new Date(e.day+'T12:00:00');return '<div class="study-chart-col" title="'+safe(e.day+': '+e.value+' хв')+'"><span>'+e.value+'</span><div class="study-chart-track"><div class="study-chart-fill" style="height:'+Math.max(2,e.value/max*100)+'%"></div></div><b>'+names[day.getDay()]+'</b></div>'}).join('');
 $('studyRecent').innerHTML=entries.length?entries.slice().sort((a,b)=>b.day.localeCompare(a.day)).slice(0,5).map(e=>'<div class="study-recent-row"><span><b>'+safe(e.subject)+'</b><small>'+safe(e.day)+' · '+e.minutes+' хв</small></span><button type="button" class="study-delete" data-remove-study="'+safe(e.id)+'" aria-label="Видалити заняття">'+iconSvg('trash',18)+'</button></div>').join(''):'<p>Тут з’являться твої заняття після першого запису.</p>';
}
$('addStudySession').addEventListener('click',()=>{
 const subject=$('studySubject').value,minutes=Number($('studyDuration').value);
 if(!studySubjects.includes(subject)||!Number.isInteger(minutes)||minutes<1||minutes>240)return;
 state.sessions.push({id:String(Date.now())+'-'+Math.random().toString(36).slice(2,8),day:studyDate(new Date()),subject,minutes});
 state.sessions=state.sessions.slice(-600);
 if(save()){renderDashboard();toast('Заняття додано')}
});
$('studyWeeklyGoal').addEventListener('change',()=>{
 const n=Number($('studyWeeklyGoal').value);
 if(!Number.isInteger(n)||n<1||n>28){$('studyWeeklyGoal').value=state.weeklyGoal;toast('Ціль: від 1 до 28 занять');return}
 state.weeklyGoal=n;if(save())renderDashboard();
});
$('studyRecent').addEventListener('click',e=>{
 const b=e.target.closest('[data-remove-study]');if(!b)return;
 state.sessions=state.sessions.filter(x=>x.id!==b.dataset.removeStudy);
 if(save()){renderDashboard();toast('Заняття видалено')}
});
renderDashboard();