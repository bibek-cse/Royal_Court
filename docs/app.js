const $=id=>document.getElementById(id)
let lang='bn',items=[],limit=12,stop
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
 lang=b.dataset.lang
 document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',el===b))
 $('duration').textContent=lang==='en'?'0:16':'0:22'
 $('save').href=lang+'.mp4';$('save').download='Katha-Court-'+lang+'.mp4'
})
$('play').onclick=()=>{
 $('title').textContent='The Yawn Tax · '+({bn:'বাংলা',hi:'हिन्दी',en:'English'})[lang]
 $('external').hidden=true
 $('movie').src=lang+'.mp4';$('player').showModal();$('movie').play().catch(()=>{})
}
$('player').onclose=()=>$('movie').pause()
function show(){
 let q=$('q').value.toLowerCase().trim().replace(/[০-৯]/g,d=>d.charCodeAt(0)-2534)
 let results=items.filter(([,name,,ch,l,full])=>(!$('filter').value||$('filter').value===l)&&(!$('channel').value||$('channel').value===ch)&&[name,ch,l,full].join(' ').toLowerCase().includes(q))
 $('count').textContent=results.length+(results.length===1?' video':' videos')+' · '+new Set(results.map(x=>x[3])).size+' channel'+(new Set(results.map(x=>x[3])).size===1?'':'s')
 $('grid').replaceChildren()
 for(const [id,name,duration,ch,l] of results.slice(0,limit)){
 let el=document.createElement('a')
 el.href='https://www.youtube.com/watch?v='+encodeURIComponent(id);el.target='_blank';el.rel='noopener';el.className='item'
 el.innerHTML='<div class="poster">YouTube<img loading="lazy" alt=""><span></span></div><b></b><small></small>'
 let img=el.querySelector('img');img.onerror=()=>img.remove();img.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'
 el.querySelector('span').textContent=duration;el.querySelector('b').textContent=name
 el.querySelector('small').textContent=l+' · '+ch
 $('grid').append(el)
 }
 if(!results.length)$('grid').textContent='No matches. Try changing the language, channel or title.'
 $('more').hidden=limit>=results.length
}
$('filter').onchange=$('channel').onchange=$('q').oninput=()=>{limit=12;show()};$('more').onclick=()=>{limit+=12;show()}
fetch('list.json').then(r=>r.json()).then(x=>{items=x;for(const ch of [...new Set(x.map(v=>v[3]))].sort())$('channel').add(new Option(ch,ch));show()}).catch(()=>$('count').textContent='Catalogue unavailable. Please reload.')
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
 const scale=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight))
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
