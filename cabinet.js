'use strict';
const studySubjects=['Українська мова','Математика','Історія України','Англійська мова','Фізика','Інший предмет'];
function studyDate(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function studyShift(n){const t=new Date();return studyDate(new Date(t.getFullYear(),t.getMonth(),t.getDate()+n))}
function normalizeStudyEntries(x){
 if(!Array.isArray(x))return [];
 const ids=new Set(),today=studyDate(new Date());
 return x.slice(-600).filter(e=>{if(!e||typeof e!=='object'||typeof e.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(e.day)||e.day>today||!studySubjects.includes(e.subject)||!Number.isInteger(e.minutes)||e.minutes<1||e.minutes>240)return false;const date=new Date(e.day+'T12:00:00');return !Number.isNaN(date.getTime())&&studyDate(date)===e.day}).map((e,i)=>{let id=typeof e.id==='string'&&e.id?e.id.slice(0,60):'entry-'+i;let suffix=0;while(ids.has(id))id='entry-'+i+'-'+(++suffix);ids.add(id);return {id,day:e.day,subject:e.subject,minutes:e.minutes}});
}
state.sessions=normalizeStudyEntries(state.sessions);
state.weeklyGoal=Number.isInteger(state.weeklyGoal)&&state.weeklyGoal>=1&&state.weeklyGoal<=28?state.weeklyGoal:5;
function renderDashboard(){
 renderProfileHeader();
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
 $('studyChart').innerHTML=plot.map(e=>{const day=new Date(e.day+'T12:00:00');return '<div class="study-chart-col" title="'+safe(e.day+': '+e.value+' хв')+'"><span>'+e.value+'</span><div class="study-chart-track"><div class="study-chart-fill" style="height:'+(e.value?Math.max(2,e.value/max*100):0)+'%"></div></div><b>'+names[day.getDay()]+'</b></div>'}).join('');
 $('studyRecent').innerHTML=entries.length?entries.slice().reverse().sort((a,b)=>b.day.localeCompare(a.day)).slice(0,5).map(e=>'<div class="study-recent-row"><span><b>'+safe(e.subject)+'</b><small>'+safe(e.day)+' · '+e.minutes+' хв</small></span><button type="button" class="study-delete" data-remove-study="'+safe(e.id)+'" aria-label="Видалити заняття">'+iconSvg('trash',18)+'</button></div>').join(''):'<p>Тут з’являться твої заняття після першого запису.</p>';
}
$('addStudySession').addEventListener('click',()=>{
 const subject=$('studySubject').value,minutes=Number($('studyDuration').value);
 if(!studySubjects.includes(subject)||!Number.isInteger(minutes)||minutes<1||minutes>240)return;
 const sessions=[...state.sessions,{id:String(Date.now())+'-'+Math.random().toString(36).slice(2,8),day:studyDate(new Date()),subject,minutes}].slice(-600);
 if(save({...state,sessions})){renderDashboard();toast('Заняття додано')}
});
$('studyWeeklyGoal').addEventListener('change',()=>{
 const n=Number($('studyWeeklyGoal').value);
 if(!Number.isInteger(n)||n<1||n>28){$('studyWeeklyGoal').value=state.weeklyGoal;toast('Ціль: від 1 до 28 занять');return}
 if(save({...state,weeklyGoal:n}))renderDashboard();else $('studyWeeklyGoal').value=state.weeklyGoal;
});
$('studyRecent').addEventListener('click',e=>{
 const b=e.target.closest('[data-remove-study]');if(!b)return;
 const sessions=state.sessions.filter(x=>x.id!==b.dataset.removeStudy);
 if(save({...state,sessions})){renderDashboard();toast('Заняття видалено')}
});
renderDashboard();
function renderProfileHeader(){
 const name=typeof state.name==='string'?state.name.trim():'';
 const initials=name.split(/\s+/u).filter(Boolean).slice(0,2).map(part=>Array.from(part)[0]).join('').toLocaleUpperCase('uk')||'В';
 $('profileAvatar').textContent=initials;
 $('profileName').textContent=name||'Майбутній студент';
 $('profileGrade').textContent=state.grade||'Клас не вказано';
 $('profileGoal').textContent=state.goal||'Напрям не обрано';
 $('profileSavedCount').textContent=state.favorites.length;
 $('avatar').textContent=initials;
}
function showProfileTab(name,focus=false){
 const tabs=Array.from(document.querySelectorAll('[data-profile-tab]'));
 if(!tabs.some(tab=>tab.dataset.profileTab===name))return;
 tabs.forEach(tab=>{
  const active=tab.dataset.profileTab===name;
  tab.setAttribute('aria-selected',String(active));
  tab.tabIndex=active?0:-1;
  $(tab.getAttribute('aria-controls')).hidden=!active;
  if(active&&focus)tab.focus();
 });
}
const profileTabs=Array.from(document.querySelectorAll('[data-profile-tab]'));
profileTabs.forEach((tab,index)=>{
 tab.addEventListener('click',()=>showProfileTab(tab.dataset.profileTab));
 tab.addEventListener('keydown',e=>{
  let next=index;
  if(e.key==='ArrowRight')next=(index+1)%profileTabs.length;
  else if(e.key==='ArrowLeft')next=(index+profileTabs.length-1)%profileTabs.length;
  else if(e.key==='Home')next=0;
  else if(e.key==='End')next=profileTabs.length-1;
  else return;
  e.preventDefault();showProfileTab(profileTabs[next].dataset.profileTab,true);
 });
});
$('editProfile').addEventListener('click',()=>{fillInputs();showProfileTab('settings');$('myName').focus()});
document.querySelectorAll('[data-profile-open]').forEach(btn=>btn.addEventListener('click',()=>showProfileTab(btn.dataset.profileOpen,true)));
