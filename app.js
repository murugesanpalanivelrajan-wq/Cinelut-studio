const looks = [
 {name:'Golden Hour',cat:'Travel',desc:'Warm sun-kissed tones',filter:'saturate(1.18) contrast(1.08) sepia(.18)'},
 {name:'Teal Motion',cat:'Cinematic',desc:'Cool shadows, warm skin',filter:'saturate(1.2) contrast(1.15) hue-rotate(12deg)'},
 {name:'Vintage 35',cat:'Film',desc:'Soft nostalgic film feel',filter:'sepia(.28) saturate(.82) contrast(.92)'},
 {name:'Forest Mood',cat:'Moody',desc:'Deep greens and shadows',filter:'saturate(.82) contrast(1.2) hue-rotate(-12deg)'},
 {name:'Rose Cinema',cat:'Cinematic',desc:'Muted rose highlights',filter:'sepia(.16) saturate(.9) hue-rotate(-8deg) contrast(1.08)'},
 {name:'Midnight Blue',cat:'Moody',desc:'Cool dramatic night look',filter:'saturate(.8) contrast(1.22) hue-rotate(18deg) brightness(.92)'}
];
let activeLook = null, imageUrl = null;
const grid = document.getElementById('lookGrid');
const preview = document.getElementById('photoPreview');
const intensity = document.getElementById('intensity');
const intensityValue = document.getElementById('intensityValue');

function renderLooks(category='All'){
 grid.innerHTML='';
 looks.filter(l=>category==='All'||l.cat===category).forEach(look=>{
  const card=document.createElement('button'); card.className='look-card'+(activeLook===look?' selected':'');
  card.innerHTML=`<div class="swatch"><span>${look.cat.toUpperCase()}</span></div><div class="look-info"><b>${look.name}</b><small>${look.desc}</small></div>`;
  card.addEventListener('click',()=>{activeLook=look;renderLooks(category);applyLook();});
  grid.appendChild(card);
 });
}
function applyLook(){
 if(!preview.src||!activeLook)return;
 const amount=Number(intensity.value)/100;
 preview.style.filter=amount===0?'none':`${activeLook.filter} opacity(1)`;
 preview.style.opacity='1';
 preview.style.filter = amount===0 ? 'none' : `contrast(${1+(amount*.15)}) saturate(${1+(amount*.25)}) ${activeLook.filter}`;
}
document.getElementById('photoInput').addEventListener('change',e=>{
 const file=e.target.files[0]; if(!file)return;
 if(imageUrl)URL.revokeObjectURL(imageUrl);
 imageUrl=URL.createObjectURL(file);preview.src=imageUrl;preview.hidden=false;
 document.getElementById('emptyState').hidden=true;
 if(activeLook)applyLook();
});
intensity.addEventListener('input',()=>{intensityValue.value=intensity.value+'%';applyLook();});
document.getElementById('compareBtn').addEventListener('pointerdown',()=>{preview.style.filter='none';});
['pointerup','pointerleave','pointercancel'].forEach(ev=>document.getElementById('compareBtn').addEventListener(ev,applyLook));
document.getElementById('exportBtn').addEventListener('click',()=>{
 if(!preview.src){alert('Please import a photo first.');return;}
 alert('This starter version previews looks in the browser. Full-resolution filtered export and real .CUBE processing are planned for the next build.');
});
document.querySelectorAll('.chip').forEach(chip=>chip.addEventListener('click',()=>{
 document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));chip.classList.add('active');renderLooks(chip.dataset.category);
}));
renderLooks();
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
