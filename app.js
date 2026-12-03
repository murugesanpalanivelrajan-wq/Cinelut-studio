const photoInput=document.getElementById('photoInput');
const lutInput=document.getElementById('lutInput');
const canvas=document.getElementById('canvas');
const ctx=canvas.getContext('2d',{willReadFrequently:true});
const empty=document.querySelector('.empty');
const strength=document.getElementById('strength');
const strengthValue=document.getElementById('strengthValue');
const compareBtn=document.getElementById('compareBtn');
const exportBtn=document.getElementById('exportBtn');
const imageStatus=document.getElementById('imageStatus');
const lutStatus=document.getElementById('lutStatus');
let original=null, lut=null, photoName='cinelut-photo';

function parseCube(text){
  let size=0, min=[0,0,0], max=[1,1,1], values=[];
  for(const raw of text.split(/\r?\n/)){
    const line=raw.trim();
    if(!line||line.startsWith('#')) continue;
    const parts=line.split(/\s+/), key=parts[0].toUpperCase();
    if(key==='TITLE'||key==='DOMAIN_MIN'||key==='DOMAIN_MAX') {
      if(key==='DOMAIN_MIN') min=parts.slice(1,4).map(Number);
      if(key==='DOMAIN_MAX') max=parts.slice(1,4).map(Number);
      continue;
    }
    if(key==='LUT_3D_SIZE'){size=Number(parts[1]);continue}
    if(key==='LUT_1D_SIZE') throw new Error('1D LUT files are not supported. Please use a 3D .cube LUT.');
    if(parts.length>=3 && parts.slice(0,3).every(v=>Number.isFinite(Number(v)))) values.push(parts.slice(0,3).map(Number));
  }
  if(!size||size<2||size>128) throw new Error('Could not read LUT_3D_SIZE. Check that this is a valid 3D .cube file.');
  if(values.length!==size*size*size) throw new Error(`LUT data count mismatch: expected ${size**3}, found ${values.length}.`);
  return {size,min,max,values};
}
function clamp(v){return Math.max(0,Math.min(1,v))}
function sampleLut(r,g,b){
  const L=lut.size, coords=[r,g,b].map((v,i)=>clamp((v-lut.min[i])/(lut.max[i]-lut.min[i]))*(L-1));
  const [x,y,z]=coords, x0=Math.floor(x),y0=Math.floor(y),z0=Math.floor(z);
  const x1=Math.min(x0+1,L-1),y1=Math.min(y0+1,L-1),z1=Math.min(z0+1,L-1);
  const fx=x-x0,fy=y-y0,fz=z-z0;
  // .cube ordering: red changes fastest, then green, then blue.
  const at=(ri,gi,bi)=>lut.values[bi*L*L+gi*L+ri];
  const out=[0,0,0];
  for(let c=0;c<3;c++){
    const c00=at(x0,y0,z0)[c]*(1-fx)+at(x1,y0,z0)[c]*fx;
    const c10=at(x0,y1,z0)[c]*(1-fx)+at(x1,y1,z0)[c]*fx;
    const c01=at(x0,y0,z1)[c]*(1-fx)+at(x1,y0,z1)[c]*fx;
    const c11=at(x0,y1,z1)[c]*(1-fx)+at(x1,y1,z1)[c]*fx;
    const c0=c00*(1-fy)+c10*fy, c1=c01*(1-fy)+c11*fy;
    out[c]=c0*(1-fz)+c1*fz;
  }
  return out;
}
function render(){
  if(!original)return;
  const image=new ImageData(new Uint8ClampedArray(original.data),original.width,original.height);
  const data=image.data, amount=Number(strength.value)/100;
  if(lut && amount>0){
    for(let i=0;i<data.length;i+=4){
      const r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255;
      const graded=sampleLut(r,g,b);
      data[i]=Math.round((r+(graded[0]-r)*amount)*255);
      data[i+1]=Math.round((g+(graded[1]-g)*amount)*255);
      data[i+2]=Math.round((b+(graded[2]-b)*amount)*255);
    }
  }
  ctx.putImageData(image,0,0);
}
photoInput.addEventListener('change',e=>{
  const file=e.target.files[0]; if(!file)return;
  if(!file.type.startsWith('image/')){alert('Please choose an image file.');return}
  const url=URL.createObjectURL(file), img=new Image();
  img.onload=()=>{
    const max=2600, scale=Math.min(1,max/Math.max(img.width,img.height));
    canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    original=ctx.getImageData(0,0,canvas.width,canvas.height);
    photoName=file.name.replace(/\.[^.]+$/,'')||'cinelut-photo';
    canvas.hidden=false;empty.hidden=true;
    imageStatus.textContent=`${canvas.width} × ${canvas.height}`;
    strength.disabled=!lut;exportBtn.disabled=false;compareBtn.disabled=false;
    render();URL.revokeObjectURL(url);
  };
  img.onerror=()=>alert('Could not open this image. Try a JPG or PNG photo.');
  img.src=url;
});
lutInput.addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    const parsed=parseCube(await file.text());lut=parsed;
    lutStatus.textContent=`Loaded: ${file.name} · ${lut.size}³ 3D LUT`;
    strength.disabled=!original;render();
  }catch(err){lut=null;strength.disabled=true;lutStatus.textContent=err.message;alert(err.message)}
});
strength.addEventListener('input',()=>{strengthValue.textContent=`${strength.value}%`;render()});
function showOriginal(){if(original)ctx.putImageData(new ImageData(new Uint8ClampedArray(original.data),original.width,original.height),0,0)}
compareBtn.addEventListener('pointerdown',e=>{if(!original)return;e.preventDefault();showOriginal()});
['pointerup','pointercancel','pointerleave'].forEach(ev=>compareBtn.addEventListener(ev,render));
compareBtn.addEventListener('contextmenu',e=>e.preventDefault());
exportBtn.addEventListener('click',()=>{
  if(!original)return;
  render();
  canvas.toBlob(blob=>{
    if(!blob){alert('Export failed.');return}
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=`${photoName}-CINELUT.png`;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  },'image/png');
});
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
