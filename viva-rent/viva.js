'use strict';
const q=(s)=>document.querySelector(s), form=q('#rezervacija'), od=q('#od'), end=q('#do'), dialog=q('#preview'), buttons=[...document.querySelectorAll('.model')];
const bikes={tweet:['Peugeot Tweet RS','50 cm³'],kymco:['Kymco Agility 16+','125 cm³'],beverly:['Beverly Tourer','300 cm³']};
let shown='tweet', chosen=null;
const dateOnly=(d)=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
od.min=end.min=dateOnly(new Date());
od.addEventListener('change',()=>{end.min=od.value||od.min;if(end.value&&end.value<end.min)end.value='';});
buttons.forEach(b=>b.addEventListener('click',()=>{shown=b.dataset.id;buttons.forEach(o=>{const a=o===b;o.classList.toggle('active',a);o.setAttribute('aria-pressed',String(a));});const [name,cc]=bikes[shown];q('#bike').src='assets/'+shown+'.webp';q('#bike').alt=name;q('#bikeMeta').textContent=name+' · '+cc;}));
q('#choose').addEventListener('click',()=>{chosen=shown;q('#picked').textContent='Izabrani model: '+bikes[chosen].join(' · ')+'.';form.scrollIntoView({block:'center'});q('#grad').focus({preventScroll:true});});
const format=(s)=>s.split('-').reverse().join('.');
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;q('#outGrad').textContent=q('#grad').value;q('#outDatumi').textContent=format(od.value)+' – '+format(end.value);q('#outBike').textContent=chosen?bikes[chosen].join(' · '):'Preporuka po dostupnosti';dialog.showModal();q('#closePreview').focus();});
q('.close').addEventListener('click',()=>dialog.close());
q('#closePreview').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
const dateInputs=[od,end];
function refreshDateFaces(){
 dateInputs.forEach(input=>{
  const shell=input.closest('.dateControl');
  shell.toggleAttribute('data-filled',Boolean(input.value));
  shell.querySelector('.dateFace span').textContent=input.value?format(input.value):'Izaberite datum';
 });
}
dateInputs.forEach(input=>{
 input.addEventListener('input',refreshDateFaces);
 input.addEventListener('change',refreshDateFaces);
 input.addEventListener('click',()=>{
  if(matchMedia('(max-width:620px)').matches&&typeof input.showPicker==='function'){
   try{input.showPicker();}catch{} 
  }
 });
});
window.addEventListener('pageshow',refreshDateFaces);
refreshDateFaces();
const route=q('.route'), ticker=q('.ticker'), tickerToggle=q('.tickerToggle');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=false;
const sizeTicker=()=>{
 if(motion.matches)return;
 ticker.style.setProperty('--ticker-width',ticker.clientWidth+'px');
 const first=route.querySelector('.tickerSet');
 const sizing=first.getBoundingClientRect().width;
 ticker.style.setProperty('--route-seconds',Math.max(14,sizing/(matchMedia('(max-width:620px)').matches?24:33)).toFixed(2)+'s');
};
function applyRouteMotion(){
 route.toggleAttribute('data-motion',!motion.matches);
 tickerToggle.hidden=motion.matches;
 if(!motion.matches)sizeTicker();
}
tickerToggle.addEventListener('click',()=>{
 paused=!paused;route.toggleAttribute('data-paused',paused);
 const label=paused?'Pokreni animaciju gradova':'Pauziraj animaciju gradova';
 tickerToggle.setAttribute('aria-label',label);tickerToggle.title=label;
});
applyRouteMotion();
if(typeof motion.addEventListener==='function')motion.addEventListener('change',applyRouteMotion);
else if(typeof motion.addListener==='function')motion.addListener(applyRouteMotion);
if('ResizeObserver' in window)new ResizeObserver(sizeTicker).observe(ticker);
else window.addEventListener('resize',sizeTicker);
if(document.fonts)document.fonts.ready.then(sizeTicker);
if('IntersectionObserver' in window){
 const watch=new IntersectionObserver((entries,observer)=>{
  entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('revealed');observer.unobserve(target);}});
 },{threshold:.12});
 document.querySelectorAll('.fleet,.last').forEach(section=>watch.observe(section));
}
const bikePhoto=q('#bike');
bikePhoto.addEventListener('load',()=>{
 if(!bikePhoto.closest('.product').querySelector('.light'))return;
 bikePhoto.classList.remove('newPhoto');
 requestAnimationFrame(()=>requestAnimationFrame(()=>bikePhoto.classList.add('newPhoto')));
});
