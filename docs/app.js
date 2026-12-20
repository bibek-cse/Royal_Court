'use strict'
const $=id=>document.getElementById(id)
const labels={bn:'বাংলা',hi:'हिन्दी',en:'English'}
const codes={Bengali:'bn',Hindi:'hi',English:'en'}
const originals=[
 {key:"poem",name:"The Price of a Poem",summary:"Malati wrote two lines. The minister charged for ten. Queen Mira asks Gopal Bhar and Ginni to read the bill."},
 {"key": "silk", "name": "The Twice-Sold Sari", "summary": "Tara designed the pattern. Her husband kept the money. Queen Mira has just the reward for him."},
 {"key": "hilsa", "name": "One Fish, Forty Cousins", "summary": "Captain Nila blames a single hilsa for a sinking ferry. Queen Mira counts the passengers."},
 {"key": "echo", "name": "The Tenth Clink", "summary": "Treasurer Leela hears ten clinks but finds only nine coins. Benu has a very good reason to keep quiet."},
 {key:'yawn',name:'The Yawn Tax',summary:'The king fines anyone who yawns. Queen Mira knows exactly who should pay first.'},
 {key:'mango',name:'The Mango Thief',summary:'A thief leaves a thank-you note. Can the king recognise the handwriting?'},
 {key:'river',name:'The Fastest Boat',summary:'Three minutes across the river. Two hours back. Queen Mira investigates a very thirsty suspect.'}
]
let current=originals[0],lang='bn',items=[],limit=12,stop
try{const l=localStorage.getItem('court-audio');if(Object.hasOwn(labels,l))lang=l}catch{}
const player=$('player'),screenBox=$('screen')
function choices(active,available,choose){
 $('languages').replaceChildren()
 for(const [code,label] of Object.entries(labels)){
  const button=document.createElement('button')
  button.textContent=label
  button.setAttribute('aria-pressed',active===code)
  button.disabled=!available.includes(code)
  if(button.disabled)button.title='No linked edition'
  button.onclick=()=>{if(code!==active)choose(code)}
  $('languages').append(button)
 }
}
function modal(title,original){
 $('title').textContent=title
 $('exports').hidden=!original
 $('external').hidden=original
 screenBox.replaceChildren()
 if(!player.open)player.showModal()
}
function updateDownload(){
 const quality=$('quality').value
 const path='media/'+current.key+'-'+lang+quality+'.mp4'
 $('save').href=path
 $('save').download='Katha-Court-'+current.key+'-'+lang+(quality?'-1024':'-1080p')+'.mp4'
 $('save').textContent='Download MP4 · '+labels[lang]
}
function original(code,autoplay=true,position=0){
 lang=code
 try{localStorage.setItem('court-audio',lang)}catch{}
 modal(current.name,true)
 const video=document.createElement('video')
 video.playsInline=true;video.controls=true;video.preload='metadata'
 video.poster=current.key+'.jpg'
 video.src='media/'+current.key+'-'+lang+'.mp4'
 video.onloadedmetadata=()=>{if(position>0)video.currentTime=position*video.duration}
 video.onerror=()=>{$('note').textContent='Playback unavailable. Try downloading the MP4.'}
 screenBox.append(video)
 $('byline').textContent='Katha Court Original · '+labels[lang]+' · Full HD'
 $('note').textContent='Choose an audio language to switch the dialogue and captions.'
 choices(code,Object.keys(labels),next=>original(next,!video.paused,video.currentTime/video.duration||0))
 updateDownload()
 if(autoplay)video.play().catch(()=>{})
}
$('quality').onchange=updateDownload
$('dismiss').onclick=()=>player.close()
player.onclose=()=>screenBox.replaceChildren()
$('play').onclick=$('art').onclick=()=>original(lang)
$('download').onclick=()=>{original(lang,false);$('quality').focus()}
for(const story of originals){
 const button=document.createElement('button')
 button.dataset.episode=story.key
 button.innerHTML='<img alt=""><span></span>'
 button.querySelector('img').src=story.key+'.jpg'
 button.querySelector('span').textContent=story.name
 const sub=document.createElement('small')
 sub.textContent='3 languages · Full HD'
 button.querySelector('span').append(sub)
 button.setAttribute('aria-current',story===current)
 button.onclick=()=>{
  current=story
  $('heading').textContent=story.name
  $('summary').textContent=story.summary
  $('cover').src=story.key+'.jpg'
  $('series').textContent=originals.indexOf(story)<4?'The Queen’s Kingdom':'Palace archive'
  for(const el of document.querySelectorAll('.strip button'))el.setAttribute('aria-current',el===button)
  original(lang)
 }
 $(originals.indexOf(story)<4?'shelf':'archive').append(button)
}
for(const portrait of document.querySelectorAll('#cast [data-story]')){
 portrait.onclick=()=>document.querySelector('[data-episode="'+portrait.dataset.story+'"]').click()
}
function youtube(row){
 const [id,name,,ch,l]=row
 const linked=/Ghatkali/i.test(name)?items.filter(r=>/Ghatkali/i.test(r[1])):[row]
 modal(name,false)
 const frame=document.createElement('iframe')
 frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&playsinline=1'
 frame.title=name;frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true
 frame.referrerPolicy='strict-origin-when-cross-origin'
 screenBox.append(frame)
 $('byline').textContent=ch+' · '+l+' · YouTube'
 $('external').href='https://www.youtube.com/watch?v='+encodeURIComponent(id)
 choices(codes[l],linked.map(r=>codes[r[4]]),next=>youtube(linked.find(r=>codes[r[4]]===next)))
 $('note').textContent='Only linked editions are selectable. For offline viewing, check the YouTube app.'
}
function show(){
 const q=$('q').value.toLowerCase().trim().replace(/[০-৯]/g,d=>d.charCodeAt(0)-2534)
 const results=items.filter(([,name,,ch,l,full])=>(!$('filter').value||$('filter').value===l)&&(!$('channel').value||$('channel').value===ch)&&[name,ch,l,full].join(' ').toLowerCase().includes(q))
 const channels=new Set(results.map(x=>x[3])).size
 $('count').textContent=results.length+(results.length===1?' video':' videos')+' · '+channels+(channels===1?' channel':' channels')
 $('grid').replaceChildren()
 for(const row of results.slice(0,limit)){
  const [id,name,duration,ch,l]=row
  const el=document.createElement('button')
  el.className='item'
  el.innerHTML='<div class="poster">YouTube<img loading="lazy" alt=""><span></span></div><b></b><small></small>'
  const img=el.querySelector('img')
  img.onerror=()=>img.remove()
  img.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'
  el.querySelector('span').textContent=duration
  el.querySelector('b').textContent=name
  el.querySelector('small').textContent=l+' · '+ch
  el.onclick=()=>youtube(row)
  $('grid').append(el)
 }
 if(!results.length)$('grid').textContent='No matches. Try changing the language, channel or title.'
 $('more').hidden=limit>=results.length
}
$('filter').onchange=$('channel').onchange=$('q').oninput=()=>{limit=12;show()}
$('more').onclick=()=>{limit+=12;show()}
fetch('list.json').then(r=>r.json()).then(x=>{
 items=x
 for(const ch of [...new Set(x.map(v=>v[3]))].sort())$('channel').add(new Option(ch,ch))
 show()
}).catch(()=>$('count').textContent='Catalogue unavailable. Please reload.')
$('edit').onclick=()=>$('studio').showModal()
$('close').onclick=()=>$('studio').close()
$('studio').onclose=()=>stop?.()
$('form').onchange=()=>{$('result').hidden=true;$('message').textContent=''}
$('form').onsubmit=async e=>{
 e.preventDefault()
 const msg=$('message'),out=$('result'),fields=Array.from(e.target.elements)
 out.hidden=true;msg.textContent='Checking your files…'
 const v=document.createElement('video'),a=new Audio(),canvas=document.createElement('canvas')
 if(!window.MediaRecorder||!canvas.captureStream||!window.AudioContext){msg.textContent='This browser cannot export video. Try a recent version of Chrome.';return}
 const ctx=new AudioContext(),dest=ctx.createMediaStreamDestination()
 let rec,timer,aborted=false,parts=[]
 function clean(){
 clearInterval(timer);v.pause();a.pause();ctx.close();[a,v].forEach(x=>URL.revokeObjectURL(x.src));fields.forEach(el=>el.disabled=false);stop=null
 }
 stop=()=>{aborted=true;if(rec?.state==='recording')rec.stop();else clean();msg.textContent='Export cancelled.'}
 try{
 fields.forEach(el=>el.disabled=true)
 await ctx.resume()
 v.muted=true;v.playsInline=true
 await Promise.all([[v,'source'],[a,'dub']].map(([m,k])=>new Promise((resolve,reject)=>{
 m.onloadeddata=resolve;m.onerror=reject;m.preload='auto';m.src=URL.createObjectURL($(k).files[0])
 })))
 if(aborted)return
 if(Math.abs(a.duration-v.duration)>2){msg.textContent='Match the audio and video lengths to within two seconds, then try again.';clean();return}
 const scale=Math.min(1,1920/Math.max(v.videoWidth,v.videoHeight))
 canvas.width=Math.round(v.videoWidth*scale/2)*2;canvas.height=Math.round(v.videoHeight*scale/2)*2
 const c=canvas.getContext('2d'),stream=canvas.captureStream(24)
 ctx.createMediaElementSource(a).connect(dest);stream.addTrack(dest.stream.getAudioTracks()[0])
 const type=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
 rec=new MediaRecorder(stream,type?{mimeType:type}:{})
 rec.ondataavailable=e=>parts.push(e.data)
 rec.onerror=()=>{aborted=true;msg.textContent='Recording failed. Try a shorter video.'}
 rec.onstop=()=>{
 if(!aborted&&parts.some(p=>p.size)){
 const ext=rec.mimeType.includes('mp4')?'mp4':'webm'
 if(out.href)URL.revokeObjectURL(out.href)
 out.href=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}));out.download='Court-'+$('language').value+'.'+ext
 out.textContent='Download '+ext.toUpperCase();out.hidden=false;msg.textContent='Export ready. Review the timing before publishing.'
 }
 clean()
 }
 const draw=()=>{
 c.drawImage(v,0,0,canvas.width,canvas.height)
 c.font='bold '+Math.max(14,canvas.width*.023)+'px sans-serif';c.fillStyle='white';c.shadowColor='black';c.shadowBlur=5
 c.fillText($('credit').value,canvas.width*.035,canvas.height*.09,canvas.width*.65);c.shadowBlur=0
 msg.textContent='Exporting '+Math.floor(100*v.currentTime/v.duration)+'% · Keep this tab open and the screen awake.'
 }
 draw();timer=setInterval(draw,1000/24)
 v.onended=()=>{if(rec.state==='recording')rec.stop()}
 rec.start(1000);await Promise.all([v.play(),a.play()])
 }catch(err){stop?.();msg.textContent='Could not export these files. Try an H.264 MP4 and an MP3 in Chrome.'}
}
