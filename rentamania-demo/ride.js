'use strict';
const q=(s)=>document.querySelector(s), form=q('#request'), vehicle=q('#vehicle'), place=q('#place'), from=q('#from'), until=q('#until'), modal=q('#preview');
const dateKey=(d)=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const pretty=(s)=>s.split('-').reverse().join('.');
from.min=until.min=dateKey(new Date());
function syncDates(){
 until.min=from.value||from.min;
 if(until.value && until.value<until.min)until.value='';
 for(const field of [from,until])field.parentElement.querySelector('.dateFace span').textContent=field.value?pretty(field.value):'Выбрать дату';
}
for(const field of [from,until]){
 field.addEventListener('input',syncDates);
 field.addEventListener('change',syncDates);
 field.addEventListener('click',()=>{if(matchMedia('(max-width:650px)').matches&&typeof field.showPicker==='function'){try{field.showPicker();}catch{}}});
}
window.addEventListener('pageshow',syncDates);
syncDates();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:650px)');
const chooseButtons=[...document.querySelectorAll('.choose')];
const selectedLabel=q('#selection');
const dock=q('#mobileDock'), fleet=q('#fleet'), booking=q('#booking'), foot=q('footer');
let ticketTimer, scrollTask=0;
function reflectChoice(){
 q('#buggyHint').hidden=vehicle.value!=='buggy';
 selectedLabel.toggleAttribute('data-current',Boolean(vehicle.value));
 selectedLabel.textContent=vehicle.value?vehicle.options[vehicle.selectedIndex].text:'ПРЕДПРОСМОТР';
 for(const button of chooseButtons){
  const picked=vehicle.value===button.dataset.choice;
  button.closest('.card').classList.toggle('selected',picked);
  button.setAttribute('aria-pressed',String(picked));
 }
}
vehicle.addEventListener('change',reflectChoice);
window.addEventListener('pageshow',reflectChoice);
reflectChoice();
for(const button of chooseButtons)button.addEventListener('click',()=>{
 vehicle.value=button.dataset.choice;
 reflectChoice();
 booking.scrollIntoView({behavior:reduced.matches?'auto':'smooth'});
 vehicle.focus({preventScroll:true});
 if(!reduced.matches){
  const ticket=q('.ticket');
  ticket.classList.remove('nod');
  clearTimeout(ticketTimer);
  ticketTimer=setTimeout(()=>ticket.classList.add('nod'),200);
 }
});
function updateDock(){
 scrollTask=0;
 const height=window.innerHeight;
 dock.hidden=!mobile.matches||fleet.getBoundingClientRect().top>height*.55||booking.getBoundingClientRect().top<height*.92||foot.getBoundingClientRect().top<height;
}
function requestDock(){
 if(!scrollTask)scrollTask=requestAnimationFrame(updateDock);
}
window.addEventListener('scroll',requestDock,{passive:true});
window.addEventListener('resize',requestDock,{passive:true});
requestDock();
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;q('#outVehicle').textContent=vehicle.options[vehicle.selectedIndex].textContent;q('#outPlace').textContent=place.value;q('#outDates').textContent=pretty(from.value)+' – '+pretty(until.value);modal.showModal();q('#done').focus();});
q('#done').addEventListener('click',()=>modal.close());
q('.close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const io=new IntersectionObserver((items)=>{for(const it of items)if(it.isIntersecting){it.target.classList.add('visible');io.unobserve(it.target);}},{threshold:.17});
 document.querySelectorAll('.fleet,.terms,.booking').forEach(el=>io.observe(el));
}

const motionButton=q('#motionControl'), routeSvg=q('.coastRoute svg'), runner=q('#runnerMotion'), root=document.documentElement;
let allowMotion=!reduced.matches, routeStarted=false;
try{if(sessionStorage.getItem('rentamania-motion')==='paused')allowMotion=false;}catch{}
function refreshMotion(){
 motionButton.hidden=reduced.matches;
 const playing=allowMotion&&!reduced.matches;
 root.toggleAttribute('data-motion-paused',!playing);
 const title=playing?'Приостановить анимацию':'Включить анимацию';
 motionButton.setAttribute('aria-label',title);
 motionButton.title=title;
 if(playing){
  if(typeof routeSvg.unpauseAnimations==='function')routeSvg.unpauseAnimations();
  if(!routeStarted&&typeof runner.beginElement==='function'){
   runner.beginElement();
   routeStarted=true;
  }
 }else if(typeof routeSvg.pauseAnimations==='function')routeSvg.pauseAnimations();
 routeSvg.toggleAttribute('data-runner',playing&&routeStarted);
}
motionButton.addEventListener('click',()=>{
 allowMotion=!allowMotion;
 try{sessionStorage.setItem('rentamania-motion',allowMotion?'playing':'paused');}catch{}
 refreshMotion();
});
if(typeof reduced.addEventListener==='function')reduced.addEventListener('change',()=>{
 if(!reduced.matches){
  try{allowMotion=sessionStorage.getItem('rentamania-motion')!=='paused';}catch{allowMotion=true;}
 }
 refreshMotion();
});
refreshMotion();
