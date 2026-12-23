'use strict';
const $ = s => document.querySelector(s);
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const categories = {
 single: 'FastSpeech 2 · Single-speaker', multi: 'FastSpeech 2 · Multi-speaker',
 ns2: 'NaturalSpeech 2', ella: 'ELLA-V', zh: 'Mandarin', baseline: 'Baselines'
};
const tabs = $('.tabs'), panel = $('#comparison');
const audio = new Audio();
let active, chain, frame;
const clock = n => n.toFixed(2)+' s';
function indicator(p,playing) {
 p.btn.innerHTML=icon(playing?'pause':'play');
 p.btn.setAttribute('aria-label',(playing?'Pause ':'Play ')+p.title);
 p.box.classList.toggle('playing',playing);
}
function paint(p,t){
 const ratio = Math.min(1,t/p.duration);
 p.wave.style.setProperty('--pos',(100*ratio)+'%');
 p.slider.value=Math.round(ratio*1000);
 p.slider.setAttribute('aria-valuetext',t.toFixed(1)+' of '+p.duration.toFixed(1)+' seconds');
}
function tick(){
 if (!active) return;
 paint(active,audio.currentTime);
 if (!audio.paused) frame=requestAnimationFrame(tick);
}
function endChain(){
 if(!chain)return;
 chain.btn.innerHTML=icon('sequence')+chain.text;
 chain.btn.classList.remove('running');
 chain=null;
}
function clear(){
 cancelAnimationFrame(frame);
 audio.pause();
 if(active){indicator(active,false);paint(active,0)}
 active=null;
}
function start(p,position=0){
 $('#error').textContent='';
 if(active!==p){
  clear(); active=p; audio.src=p.file;
  audio.currentTime=position;
 }
 indicator(p,true);
 audio.play().then(()=>{if(active===p && !audio.paused)indicator(p,true)}).catch(err=>{
  if(err.name!=='AbortError' && active===p){
   $('#error').textContent='This clip could not play. Try downloading the WAV file.';
   clear();endChain();
  }
 });
}
audio.onplaying=()=>{cancelAnimationFrame(frame);tick()};
audio.onpause=()=>{if(active && audio.paused){indicator(active,false);cancelAnimationFrame(frame)}};
audio.onended=()=>{
 if(!audio.ended)return;
 clear();
 if(chain && chain.next.length)start(chain.next.shift());
 else endChain();
};
window.addEventListener('pagehide',()=>{clear();endChain()});
function waveform(arr){
 const bars=arr.map((v,i)=>{
  const h=Math.max(2,.41*v);
  return 'M'+(i*3+1)+' '+(22-h/2).toFixed(1)+'v'+h.toFixed(1);
 }).join('');
 return '<svg viewBox="0 0 432 44" preserveAspectRatio="none" aria-hidden="true"><path d="'+bars+'"/></svg>';
}
function player(box,clip,label,n){
 const title=label+', sample '+n;
 const svg=waveform(clip.wave);
 box.innerHTML='<span class="small-label">'+label+'</span><div class="player"><button class="play"></button>'+
 '<div class="wave">'+svg+svg+'<input aria-label="Seek '+title+'" type="range" min="0" max="1000" value="0"></div>'+
 '<span class="time">'+clock(clip.duration)+'</span><a download="'+clip.file.split('/').pop()+'" href="'+clip.file+'" title="Download WAV" aria-label="Download '+title+'">'+icon('download')+'</a></div>';
 const p={...clip,box,title,btn:box.querySelector('.play'),wave:box.querySelector('.wave'),slider:box.querySelector('input')};
 indicator(p,false);paint(p,0);
 p.btn.onclick=()=>{
  endChain();
  if(active===p && !audio.paused){audio.pause();indicator(p,false)}
  else start(p);
 };
 p.slider.oninput=()=>{
  endChain();
  const t=Number(p.slider.value)/1000*p.duration;
  if(active!==p){
   clear();active=p;audio.src=p.file;
  }
  audio.currentTime=t;
  paint(p,t);
 };
 return p;
}
function show(key){
 endChain();clear();$('#error').textContent='';
 const labels = key==='zh'?['Unwatermarked','DuraMark','DuraMark-Diff']:
 key==='baseline'?['Natural recording','AudioSeal','Timbre','NeuMark']:['Unwatermarked','DuraMark-Diff'];
 for(const tab of tabs.children){
  const selected=tab.id===key;
  tab.setAttribute('aria-selected',selected);
  tab.tabIndex=selected?0:-1;
 }
 panel.setAttribute('aria-labelledby',key);
 panel.className='cols'+labels.length;
 const desc = key==='zh'?'AISHELL-3 · Syllable-level watermarking on the same DuraMark backbone.':
 key==='baseline'?'English · Natural recordings and three watermarked versions of each recording.':
 key==='ns2'?'These NaturalSpeech 2 clips have a lower recording level. All clips retain their original gain.':'';
 panel.innerHTML=(desc?'<p class="context">'+desc+'</p>':'')+
 '<div class="row heading"><span>Transcript</span>'+labels.map(l=>'<span>'+l+'</span>').join('')+'</div>';
 samples[key].forEach((item,i)=>{
  const row=document.createElement('article');
  row.setAttribute('aria-label','Sample '+(i+1));
  row.className='row sample';
  const text=labels.length===2?'Play pair':'Play all';
  row.innerHTML='<div class="copy"><div><span>Sample 0'+(i+1)+'</span><button>'+icon('sequence')+text+'</button></div><p lang="'+(key==='zh'?'zh-Hans':'en')+'"></p></div>';
  row.querySelector('p').textContent=item.text;
  const list=item.clips.map((c,j)=>{
   const box=document.createElement('div');
   box.className='track '+(labels[j]==='DuraMark-Diff'?'diff':'');
   row.append(box);
   return player(box,c,labels[j],i+1);
  });
  const btn=row.querySelector('button');
  btn.onclick=()=>{
   const stop=chain?.btn===btn;
   endChain();clear();
   if(stop)return;
   chain={btn,text,next:list.slice(1)};
   btn.innerHTML=icon('stop')+'Stop';btn.classList.add('running');
   start(list[0]);
  };
  panel.append(row);
 });
}
const keys=Object.keys(samples);
keys.forEach((key,i)=>{
 const btn=document.createElement('button');
 btn.id=key;btn.setAttribute('role','tab');
 btn.textContent=categories[key].replace('-speaker','');
 if(categories[key].endsWith('-speaker')){
  const suffix=document.createElement('span');
  suffix.textContent='-speaker';btn.append(suffix);
  btn.setAttribute('aria-label',categories[key]);
 }
 btn.setAttribute('aria-controls','comparison');
 btn.onclick=()=>show(key);
 btn.onkeydown=e=>{
  const j={ArrowRight:(i+1)%keys.length,ArrowLeft:(i-1+keys.length)%keys.length,Home:0,End:keys.length-1}[e.key];
  if(j===undefined)return;
  e.preventDefault();show(keys[j]);tabs.children[j].focus();
 };
 tabs.append(btn);
});
show(keys[0]);
