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
function showHint(){q('#buggyHint').hidden=vehicle.value!=='buggy';}
vehicle.addEventListener('change',showHint);
document.querySelectorAll('.choose').forEach(button=>button.addEventListener('click',()=>{vehicle.value=button.dataset.choice;showHint();q('#booking').scrollIntoView();vehicle.focus({preventScroll:true});}));
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;q('#outVehicle').textContent=vehicle.options[vehicle.selectedIndex].textContent;q('#outPlace').textContent=place.value;q('#outDates').textContent=pretty(from.value)+' – '+pretty(until.value);modal.showModal();q('#done').focus();});
q('#done').addEventListener('click',()=>modal.close());
q('.close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const io=new IntersectionObserver((items)=>{for(const it of items)if(it.isIntersecting){it.target.classList.add('visible');io.unobserve(it.target);}},{threshold:.17});
 document.querySelectorAll('.fleet,.terms,.booking').forEach(el=>io.observe(el));
}
