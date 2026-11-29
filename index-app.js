(function(){
  function initApp(){
'use strict';
var NAMES='الفاتحة،البقرة،آل عمران،النساء،المائدة،الأنعام،الأعراف،الأنفال،التوبة،يونس،هود،يوسف،الرعد،إبراهيم،الحجر،النحل،الإسراء،الكهف،مريم،طه،الأنبياء،الحج،المؤمنون،النور،الفرقان،الشعراء،النمل،القصص،العنكبوت،الروم،لقمان،السجدة،الأحزاب،سبأ،فاطر،يس،الصافات،ص،الزمر،غافر،فصلت،الشورى،الزخرف،الدخان،الجاثية،الأحقاف،محمد،الفتح،الحجرات،ق،الذاريات،الطور،النجم،القمر،الرحمن،الواقعة،الحديد،المجادلة،الحشر،الممتحنة،الصف،الجمعة،المنافقون،التغابن،الطلاق،التحريم،الملك،القلم،الحاقة،المعارج،نوح،الجن،المزمل،المدثر،القيامة،الإنسان،المرسلات،النبأ،النازعات،عبس،التكوير،الانفطار،المطففين،الانشقاق،البروج،الطارق،الأعلى،الغاشية،الفجر،البلد،الشمس،الليل،الضحى،الشرح،التين،العلق،القدر،البينة،الزلزلة،العاديات،القارعة،التكاثر،العصر،الهمزة،الفيل،قريش،الماعون،الكوثر،الكافرون،النصر،المسد،الإخلاص،الفلق،الناس'.split('،');
var COUNTS=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
var DIMS={p:[720,1280],s:[1080,1080],l:[1280,720]};
var FOLDERS={yasser:'Yasser_Ad-Dussary_128kbps',maher:'MaherAlMuaiqly128kbps',sudais:'Abdurrahmaan_As-Sudais_192kbps',alafasy:'Alafasy_128kbps'};
var BITRATE={yasser:128000,maher:128000,sudais:192000,alafasy:128000};
var CONC=4, RETRIES=2, FPS=10, VBR=800000, ABR=96000, LEAD=.4, TAIL=.6, VID_FPS=25, VID_VBR=2500000;

var $=function(i){return document.getElementById(i)};
var cv=$('cv'),ctx=cv.getContext('2d');
var selS=$('surah'),selF=$('ayahFrom'),selT=$('ayahTo'),selR=$('reciter'),go=$('go'),msg=$('msg'),fs=$('fs');
var durEl=$('dur'),warnEl=$('warn'),progEl=$('prog'),pfill=$('pfill'),pctEl=$('pct'),remainEl=$('remain'),pnowEl=$('pnow'),wakeEl=$('wake'),cancelBtn=$('cancel');
var st={text:'',img:null,vid:null,bgPreset:0,color:'#FFFFFF',ov:.45,ratio:'p',recording:false,progress:0,cur:1,phase:'idle'};
var range={s:1,r:'yasser',from:1,to:1,texts:[],durations:[],total:0,ready:false};
var textCache={},metaCache={},imgUrl=null,resUrl=null,resBlob=null,ac=null;
var shareVideoBtn=$('shareVideo');
var wordSync=true, currentWord=-1;
var prepToken=0,prepCtrl=null,confirmed=false,lastLayout=null,timeline=[];
var textGate=0;
var gen={rec:null,recDone:false,dest:null,stream:null,chunks:[],bytes:0,timer:0,startCtx:0,planned:0,lastPct:-1,lastRem:-1,sources:[],mime:'',wake:null,hidden:false,allDone:false,endAt:0,cancelled:false,failed:''};

var ar=function(n){return Number(n).toLocaleString('en-US')};

NAMES.forEach(function(n,i){var o=document.createElement('option');o.value=i+1;o.textContent=ar(i+1)+'. '+n;selS.appendChild(o)});

function fmtDur(sec){
  sec=Math.max(0,Math.round(sec));
  var h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;
  var hs=h===1?'ساعة':h===2?'ساعتان':h>=3&&h<=10?ar(h)+' ساعات':ar(h)+' ساعة';
  var ms=m===1?'دقيقة':m===2?'دقيقتان':m>=3&&m<=10?ar(m)+' دقائق':ar(m)+' دقيقة';
  function ss(v){return v===1?'ثانية':v===2?'ثانيتان':v>=3&&v<=10?ar(v)+' ثوانٍ':ar(v)+' ثانية'}
  if(h>0)return m>0?hs+' و'+ms:hs;
  if(m>0)return (m<10&&s>0)?ms+' و'+ss(s):ms;
  return ss(s);
}
function say(t,err){msg.textContent=t;msg.className=err?'err':''}
function showRetry(){if(!st.recording)$('retry').hidden=false}
function hideRetry(){$('retry').hidden=true}
function ctxAudio(){if(!ac){var C=window.AudioContext||window.webkitAudioContext;ac=new C()}return ac}
function pad(n){return String(n).padStart(3,'0')}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}

function fillAyahs(){
  var c=COUNTS[(+selS.value||1)-1];
  var f=+selF.value||1,t=+selT.value||c;
  var h='';
  for(var i=1;i<=c;i++)h+='<option value="'+i+'">'+ar(i)+'</option>';
  selF.innerHTML=h;selT.innerHTML=h;
  f=Math.min(Math.max(1,f),c);
  selF.value=String(f);
  selT.value=String(Math.min(Math.max(f,t),c));
  syncLimits();
}
function syncLimits(){
  var f=+selF.value;
  [].forEach.call(selT.options,function(o){o.disabled=(+o.value)<f});
}

/* ---------- شبكة الطلبات: 4 متوازية بحد أقصى + إعادتان ---------- */
function pool(items,limit,worker,signal){
  return new Promise(function(resolve,reject){
    if(!items.length)return resolve();
    if(signal&&signal.aborted)return reject(new DOMException('aborted','AbortError'));
    var i=0,active=0,done=0,failed=false;
    function launch(){
      var item=items[i++];
      active++;
      worker(item).then(function(){
        active--;done++;
        if(failed)return;
        if(done===items.length){resolve();return}
        fill();
      },function(err){
        active--;
        if(failed)return;
        failed=true;reject(err);
      });
    }
    function fill(){while(!failed&&active<limit&&i<items.length)launch()}
    fill();
  });
}
function retry(make,times,signal){
  var left=times;
  function go(){
    return make().catch(function(err){
      if(err&&err.name==='AbortError')throw err;
      if(signal&&signal.aborted)throw err;
      if(left--<=0)throw err;
      return wait(400).then(go);
    });
  }
  return go();
}

/* ---------- النصوص والأصوات ---------- */
// alquran.cloud يسمح بـ12 طلباً في الثانية فقط. نوزّع طلبات النص بمعدل ~8/ثانية
// مع بقاء 4 طلبات متوازية كحد أقصى، حتى لا تفشل النطاقات الطويلة بسبب 429.
function textSlot(signal){
  var now=Date.now(),at=Math.max(now,textGate);
  textGate=at+120;
  if(at<=now)return Promise.resolve();
  return new Promise(function(res,rej){
    var t=setTimeout(res,at-now);
    if(signal)signal.addEventListener('abort',function(){clearTimeout(t);rej(new DOMException('aborted','AbortError'))},{once:true});
  });
}
function fetchText(s,a,signal){
  var k=s+':'+a;
  if(textCache[k])return Promise.resolve(textCache[k]);
  return retry(function(){
    return textSlot(signal).then(function(){
      return fetch('https://api.alquran.cloud/v1/ayah/'+k+'/quran-uthmani',{signal:signal});
    })
      .then(function(r){if(!r.ok)throw new Error('text');return r.json()})
      .then(function(j){
        var t=((j&&j.data&&j.data.text)||'').trim();
        if(!t)throw new Error('text');
        if(a===1&&s!==1&&s!==9&&t.indexOf('بِسْمِ')===0){
          var stripped=t.split(' ').slice(4).join(' ').trim();
          if(stripped)t=stripped;
        }
        textCache[k]=t;
        return t;
      });
  },RETRIES,signal);
}
function fetchDuration(r,s,a,signal){
  var k=r+':'+s+':'+a;
  if(metaCache[k]>0)return Promise.resolve(metaCache[k]);
  var br=BITRATE[r]||128000;
  return fetch('https://everyayah.com/data/'+FOLDERS[r]+'/'+pad(s)+pad(a)+'.mp3',{method:'HEAD',signal:signal})
    .then(function(x){
      var len=+(x.headers.get('content-length')||0);
      if(!x.ok||!(len>0))throw new Error('head');
      return len;
    })
    .catch(function(err){
      if(err&&err.name==='AbortError')throw err;
      return retry(function(){
        return fetch('/api/audio?meta=1&r='+r+'&s='+s+'&a='+a,{signal:signal})
          .then(function(x){if(!x.ok)throw new Error('meta');return x.json()})
          .then(function(j){if(!(j.bytes>0))throw new Error('meta');return j.bytes});
      },RETRIES,signal);
    })
    .then(function(bytes){
      var d=(bytes*8)/br;
      if(!(d>0))throw new Error('duration');
      metaCache[k]=d;
      return d;
    });
}
function decode(ab){return new Promise(function(res,rej){ctxAudio().decodeAudioData(ab,res,rej)})}
function fetchAudio(r,s,a){
  return fetch('/api/audio?r='+r+'&s='+s+'&a='+a)
    .then(function(x){if(!x.ok)throw new Error('audio');return x.arrayBuffer()})
    .catch(function(){
      return fetch('https://everyayah.com/data/'+FOLDERS[r]+'/'+pad(s)+pad(a)+'.mp3')
        .then(function(x){if(!x.ok)throw new Error('audio');return x.arrayBuffer()});
    });
}
function fetchBuffer(r,s,a){
  return retry(function(){return fetchAudio(r,s,a).then(decode)},RETRIES);
}

/* ---------- رسم الآية ---------- */
function stripMarks(s){return String(s||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g,'')}
function wrap(text,maxW){var words=String(text||'').trim().split(/\s+/).filter(Boolean),lines=[],cur=[];words.forEach(function(w){var t=cur.concat([w]).join(' ');if(ctx.measureText(t).width>maxW&&cur.length){lines.push(cur);cur=[w]}else cur.push(w)});if(cur.length)lines.push(cur);return lines}
function layout(text,w,h){
 if(lastLayout&&lastLayout.text===text&&lastLayout.w===w&&lastLayout.h===h)return lastLayout;
 var m=Math.min(w,h),maxW=w*.84,maxH=h*.6,size=m*.09,lines;
 for(;size>m*.012;size-=2){ctx.font=size+'px "Amiri Quran",serif';lines=wrap(text,maxW);if(lines.length*size*1.95<=maxH)break;}
 var positions=[],lh=size*1.95,y0=h*.46-(lines.length-1)*lh/2;ctx.font=size+'px "Amiri Quran",serif';
 lines.forEach(function(line,li){var widths=line.map(function(word){return ctx.measureText(word).width}),total=widths.reduce(function(a,b){return a+b},0)+size*.35*Math.max(0,line.length-1),x=(w+total)/2,row=[];
 line.forEach(function(word,wi){x-=widths[wi];row.push({word:word,x:x+widths[wi]/2,y:y0+li*lh,width:widths[wi]});x-=size*.35});positions.push(row);
 });lastLayout={text:text,w:w,h:h,size:size,lines:lines,positions:positions};return lastLayout;
}
function getWordTimings(reciter,surah,ayah,words,audioBuffer){
 var n=words.length;if(!n||!audioBuffer||!audioBuffer.length)return [];var sr=audioBuffer.sampleRate,frame=Math.max(1,Math.floor(sr*.02)),rms=[],data=[];
 for(var ch=0;ch<audioBuffer.numberOfChannels;ch++)data.push(audioBuffer.getChannelData(ch));
 for(var p=0;p<audioBuffer.length;p+=frame){var sum=0,count=0;for(var ch=0;ch<data.length;ch++){var d=data[ch],end=Math.min(p+frame,d.length);for(var j=p;j<end;j+=4){sum+=d[j]*d[j];count++}}rms.push({t:p/sr,v:count?Math.sqrt(sum/count):0})}
 var peak=0;rms.forEach(function(x){peak=Math.max(peak,x.v)});var threshold=Math.max(.006,peak*.12),first=0,last=rms.length-1;while(first<rms.length&&rms[first].v<threshold)first++;while(last>first&&rms[last].v<threshold)last--;
 var start=rms[first]?rms[first].t:0,end=rms[last]?Math.min(audioBuffer.duration,rms[last].t+.02):audioBuffer.duration;if(end-start<.1){start=0;end=audioBuffer.duration}
 var gaps=[];for(var k=first+2;k<last-2;k++)if(rms[k].v<threshold*.45&&rms[k-1].v<threshold*.45&&rms[k+1].v<threshold*.45){var gt=rms[k].t;if(!gaps.length||gt-gaps[gaps.length-1]>.18)gaps.push(gt)}
 var weights=words.map(function(w){var raw=stripMarks(w).replace(/[۞۩،؛؟.!:]/g,''),len=Math.max(1,Array.from(raw).length),long=/(َا|ُو|ِي|آ|آ|ٰ)/u.test(w)?1.45:1,pause=/[۞۩،؛؟.!:]/u.test(w)?1.35:1;return len*long*pause}),total=weights.reduce(function(a,b){return a+b},0)||n,cursor=start,out=[];
 words.forEach(function(w,i){var a=cursor,b=i===n-1?end:cursor+(end-start)*weights[i]/total;if(i<n-1&&gaps.length){var near=null,dist=.16;gaps.forEach(function(g){var d=Math.abs(g-b);if(d<dist&&g>a+.04&&g<end-.04){near=g;dist=d}});if(near!==null)b=near}out.push({start:Math.max(0,a),end:Math.max(a+.02,b)});cursor=out[i].end});if(out.length)out[out.length-1].end=audioBuffer.duration;return out;
}
function draw(){
  var w=cv.width,h=cv.height,m=Math.min(w,h);
  if(st.vid&&st.vid.readyState>=2&&st.vid.videoWidth){
    var vw=st.vid.videoWidth,vh=st.vid.videoHeight,vsc=Math.max(w/vw,h/vh);
    ctx.drawImage(st.vid,(w-vw*vsc)/2,(h-vh*vsc)/2,vw*vsc,vh*vsc);
  }else if(st.img){
    var s=Math.max(w/st.img.width,h/st.img.height),iw=st.img.width*s,ih=st.img.height*s;
    ctx.drawImage(st.img,(w-iw)/2,(h-ih)/2,iw,ih);
  }else{
    var palettes=[['#287968','#0A2925','#E3C16F'],['#415B8A','#111B3C','#D8C9FF'],['#F0D9A0','#583A2B','#FFF0C2'],['#6B9EAE','#132C43','#D5F0FF'],['#FFF7DF','#A99162','#71552D'],['#000000','#000000','#FFFFFF']];
    var pal=palettes[st.bgPreset]||palettes[0];
    var g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.save();
    if(st.bgPreset===0){
      ctx.strokeStyle='rgba(227,193,111,.22)';ctx.lineWidth=Math.max(1,m*.002);
      for(var k=-h;k<w;k+=m*.12){ctx.beginPath();ctx.moveTo(k,0);ctx.lineTo(k+h,h);ctx.stroke();ctx.beginPath();ctx.moveTo(k,h);ctx.lineTo(k+h,0);ctx.stroke()}
      ctx.strokeStyle='rgba(248,249,246,.12)';ctx.lineWidth=Math.max(1,m*.0015);
      for(var q=1;q<5;q++){ctx.beginPath();ctx.arc(w/2,h/2,m*q*.11,0,Math.PI*2);ctx.stroke()}
    }else if(st.bgPreset===1){
      for(var si=0;si<90;si++){var sx=((si*137)%997)/997*w,sy=((si*251)%991)/991*h;ctx.fillStyle='rgba(255,255,255,'+(.15+(si%5)*.08)+')';ctx.beginPath();ctx.arc(sx,sy,Math.max(1,m*(.0008+(si%3)*.0007)),0,Math.PI*2);ctx.fill()}
      ctx.fillStyle='rgba(8,13,35,.48)';ctx.beginPath();ctx.moveTo(0,h*.78);ctx.quadraticCurveTo(w*.25,h*.66,w*.48,h*.8);ctx.quadraticCurveTo(w*.76,h*.91,w,h*.72);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
    }else if(st.bgPreset===2){
      ctx.fillStyle='rgba(255,239,191,.3)';ctx.beginPath();ctx.arc(w*.75,h*.2,m*.09,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(92,54,34,.35)';ctx.beginPath();ctx.moveTo(0,h*.72);ctx.quadraticCurveTo(w*.3,h*.48,w*.58,h*.75);ctx.quadraticCurveTo(w*.8,h*.9,w,h*.62);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
      ctx.strokeStyle='rgba(255,240,194,.24)';ctx.lineWidth=Math.max(1,m*.002);for(var di=0;di<5;di++){ctx.beginPath();ctx.moveTo(0,h*(.72+di*.045));ctx.quadraticCurveTo(w*.45,h*(.61+di*.05),w,h*(.75+di*.04));ctx.stroke()}
    }else if(st.bgPreset===3){
      ctx.strokeStyle='rgba(213,240,255,.18)';ctx.lineWidth=Math.max(1,m*.002);
      for(var wi=1;wi<9;wi++){ctx.beginPath();ctx.arc(w*.5,h*.5,m*wi*.09,0,Math.PI*2);ctx.stroke()}
      ctx.fillStyle='rgba(8,30,48,.25)';ctx.fillRect(0,h*.82,w,h*.18);
    }else if(st.bgPreset===4){
      ctx.strokeStyle='rgba(113,85,45,.22)';ctx.lineWidth=Math.max(1,m*.002);
      for(var py=m*.06;py<h;py+=m*.09)for(var px=m*.06;px<w;px+=m*.09){ctx.beginPath();ctx.moveTo(px,py-m*.018);ctx.lineTo(px+m*.018,py);ctx.lineTo(px,py+m*.018);ctx.lineTo(px-m*.018,py);ctx.closePath();ctx.stroke()}
    }
    ctx.restore();
  }
  ctx.fillStyle='rgba(4,16,14,'+st.ov+')';ctx.fillRect(0,0,w,h);
  ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';
  var text=st.text||(st.phase==='error'?'تعذر تحميل النص':'جارٍ تحميل النص…');
  var L=layout(text,w,h);
  ctx.font=L.size+'px "Amiri Quran",serif';ctx.fillStyle=st.color;ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=m*.012;
  var active=wordSync&&st.recording?currentWord:-1,flat=0,hl=st.color==='#F2D58A'?'#FFFFFF':'#F2D58A';
  L.positions.forEach(function(row){row.forEach(function(p){ctx.globalAlpha=wordSync&&st.recording&&active>=0&&flat>active?.38:1;ctx.fillStyle=(wordSync&&st.recording&&flat===active)?hl:st.color;ctx.fillText(p.word,p.x,p.y);flat++})});ctx.globalAlpha=1;ctx.shadowBlur=0;
  var label;
  if(st.recording){
    label='سورة '+NAMES[range.s-1]+' • الآية '+ar(st.cur||range.from);
  }else if(range.to>range.from){
    label='سورة '+NAMES[range.s-1]+' • الآيات '+ar(range.from)+' إلى '+ar(range.to);
  }else{
    label='سورة '+NAMES[range.s-1]+' • الآية '+ar(range.from||1);
  }
  var rn=selR.options[selR.selectedIndex]?selR.options[selR.selectedIndex].text:'';
  ctx.fillStyle='#E3C16F';ctx.fillRect(w/2-m*.05,h*.835,m*.1,Math.max(2,m*.003));
  ctx.fillStyle='#FFFFFF';ctx.font='600 '+m*.036+'px "IBM Plex Sans Arabic",sans-serif';
  ctx.fillText(label,w/2,h*.875);
  ctx.globalAlpha=.8;ctx.font='400 '+m*.03+'px "IBM Plex Sans Arabic",sans-serif';
  ctx.fillText('القارئ: '+rn,w/2,h*.915);ctx.globalAlpha=1;
  if(st.recording){ctx.fillStyle='#E3C16F';ctx.fillRect(w,h-m*.01,-w*st.progress,m*.01)}
}

/* ---------- تجهيز النطاق وتقدير المدة ---------- */
function prepare(){
  if(st.recording)return;
  var tk=++prepToken;
  if(prepCtrl)prepCtrl.abort();
  prepCtrl=window.AbortController?new AbortController():null;
  var signal=prepCtrl?prepCtrl.signal:undefined;
  var s=+selS.value,r=selR.value,f=+selF.value||1,t=+selT.value||f;
  if(t<f){t=f;selT.value=String(f)}
  range={s:s,r:r,from:f,to:t,texts:[],durations:[],total:0,ready:false};
  st.text='';st.cur=f;st.progress=0;st.phase='prep';
  confirmed=false;
  go.disabled=true;
  durEl.textContent='جارٍ حساب المدة التقريبية وتحميل النطاق…';durEl.className='dur';
  warnEl.hidden=true;warnEl.className='warn';warnEl.textContent='';
  hideRetry();
  $('result').style.display='none';
  say('جارٍ تجهيز '+ar(t-f+1)+' آية من سورة '+NAMES[s-1]+'…');
  draw();
  var tasks=[],a;
  for(a=f;a<=t;a++){tasks.push({k:'t',a:a});tasks.push({k:'d',a:a})}
  var total=tasks.length,done=0,texts=[],durs=[];
  pool(tasks,CONC,function(task){
    var p=task.k==='t'?fetchText(s,task.a,signal):fetchDuration(r,s,task.a,signal);
    return p.then(function(v){
      if(task.k==='t')texts[task.a]=v;else durs[task.a]=v;
      done++;
      if(tk===prepToken&&done%6===0){
        say('جارٍ تجهيز النطاق… '+ar(Math.round(done/total*100))+'٪');
      }
    }).catch(function(err){
      if(err&&err.name==='AbortError')throw err;
      var e=new Error('prepare');e.ayah=task.a;e.kind=task.k;e.cause=err;throw e;
    });
  },signal).then(function(){
    if(tk!==prepToken)return;
    var sum=0;
    for(var a=f;a<=t;a++){
      if(!texts[a]||!(durs[a]>0)){var e=new Error('prepare');e.ayah=a;e.kind=texts[a]?'d':'t';throw e}
      sum+=durs[a];
    }
    range.texts=texts;range.durations=durs;range.total=sum;range.ready=true;
    st.text=texts[f]||'';st.cur=f;st.phase='ready';
    showPlan(sum,t-f+1);
    draw();
  }).catch(function(err){
    if(tk!==prepToken)return;
    if(err&&err.name==='AbortError')return;
    if(prepCtrl)prepCtrl.abort();
    range.ready=false;go.disabled=true;
    durEl.textContent='';warnEl.hidden=true;warnEl.className='warn';
    st.text='';st.phase='error';lastLayout=null;
    if(err&&err.ayah){
      var what=err.kind==='t'?'نص':'صوت';
      say('تعذر تحميل '+what+' الآية '+ar(err.ayah)+' من سورة '+NAMES[s-1]+' بعد محاولتين إضافيتين. تحقق من اتصال الإنترنت ثم أعد المحاولة.',true);
    }else{
      say('تعذر تجهيز النطاق. تحقق من اتصال الإنترنت ثم أعد المحاولة.',true);
    }
    showRetry();
    draw();
  });
}

function showPlan(total,n){
  durEl.textContent='المدة التقريبية للفيديو: '+fmtDur(total+LEAD+TAIL)+' • عدد الآيات: '+ar(n);
  if(total>3600){
    warnEl.hidden=false;warnEl.className='warn strong';warnEl.textContent='';
    var p1=document.createElement('strong');p1.textContent='تنبيه قوي: المدة تتجاوز ساعة كاملة';
    var p2=document.createElement('span');
    p2.textContent='سيستغرق الإنشاء مدة مماثلة تقريباً ('+fmtDur(total+LEAD+TAIL)+')، وقد ينتج ملف بحجم كبير جداً. أبقِ الصفحة مفتوحة وظاهرة، واستخدم حاسوباً موصولاً بالكهرباء، ولا تغلق التبويب أو تفتح تطبيقات ثقيلة حتى ينتهي التسجيل. قد يتوقف المتصفح إذا نفدت ذاكرته.';
    var b=document.createElement('button');
    b.type='button';b.className='go warn-go';b.textContent='متابعة رغم ذلك';
    b.addEventListener('click',function(){confirmed=true;begin()});
    warnEl.appendChild(p1);warnEl.appendChild(p2);warnEl.appendChild(b);
    go.disabled=true;
    say('راجع التنبيه القوي أعلاه، ثم اضغط «متابعة رغم ذلك» للبدء.');
  }else if(total>600){
    warnEl.hidden=false;warnEl.className='warn';
    warnEl.innerHTML='<strong>تنبيه: النطاق أطول من عشر دقائق</strong>سيستغرق إنشاء الفيديو نفس مدة الفيديو تقريباً ('+fmtDur(total+LEAD+TAIL)+'). أبقِ هذه الصفحة مفتوحة وظاهرة، ووصّل الجهاز بالشاحن، ولا تغلق التبويب حتى ينتهي الإنشاء.';
    go.disabled=false;
    say('جاهز للإنشاء. المدة التقريبية '+fmtDur(total+LEAD+TAIL)+'.');
  }else{
    go.disabled=false;
    say('جاهز للإنشاء. المدة التقريبية '+fmtDur(total+LEAD+TAIL)+'.');
  }
  if(st.phase!=='rec')updateReady();
}
function updateReady(){
  go.disabled=st.recording||!range.ready||(range.total>3600&&!confirmed);
}

/* ---------- شاشة الإيقاف المؤقت ---------- */
function requestWake(){
  if(gen.wake)return;
  if(!navWakeSupported()){
    wakeEl.hidden=false;
    wakeEl.textContent='إبقاء الشاشة مضاءة غير مدعوم في هذا المتصفح؛ أبقِ الجهاز موصولاً بالشاحن ولا تتركه.';
    return;
  }
  navigator.wakeLock.request('screen').then(function(s){
    gen.wake=s;
    wakeEl.hidden=false;
    wakeEl.textContent='الشاشة ستبقى مضاءة أثناء الإنشاء.';
    s.addEventListener('release',function(){gen.wake=null});
  }).catch(function(){
    wakeEl.hidden=false;
    wakeEl.textContent='تعذر إبقاء الشاشة مضاءة؛ أبقِ الجهاز موصولاً بالشاحن ولا تتركه.';
  });
}
function navWakeSupported(){return !!(navigator.wakeLock&&navigator.wakeLock.request)}
function releaseWake(){
  if(gen.wake){try{gen.wake.release()}catch(e){}gen.wake=null}
}

/* ---------- الإنشاء ---------- */
function pickMime(){
  if(!window.MediaRecorder)return null;
  var l=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  for(var i=0;i<l.length;i++)if(MediaRecorder.isTypeSupported(l[i]))return l[i];
  return '';
}
function begin(){
  if(st.recording||!range.ready)return;
  if(!window.MediaRecorder||!cv.captureStream){
    say('متصفحك لا يدعم إنشاء الفيديو. جرّب متصفحاً حديثاً مثل Chrome أو Safari أو Edge.',true);return;
  }
  var mime=pickMime();
  if(mime===null){say('متصفحك لا يدعم إنشاء الفيديو. جرّب متصفحاً حديثاً مثل Chrome أو Safari أو Edge.',true);return}
  var a=ctxAudio();
  gen={rec:null,recDone:false,dest:null,stream:null,chunks:[],bytes:0,timer:0,
    startCtx:0,planned:LEAD+range.total+TAIL,lastPct:-1,lastRem:-1,sources:[],
    mime:mime,wake:null,hidden:false,allDone:false,endAt:0,cancelled:false,failed:''};
  timeline=[];
  lastLayout=null;
  st.recording=true;st.progress=0;st.cur=range.from;st.text=range.texts[range.from]||'';st.phase='rec';
  fs.disabled=true;go.disabled=true;hideRetry();
  cancelBtn.disabled=false;progEl.hidden=false;pfill.style.width='0%';pctEl.textContent='٠٪';remainEl.textContent='';
  $('result').style.display='none';
  say('جارٍ إنشاء الفيديو… أبقِ هذه الصفحة مفتوحة وظاهرة.');
  var boot=(a.state==='suspended')?a.resume().catch(function(){}):Promise.resolve();
  boot.then(function(){startCapture(a)});
}
function startCapture(a){
  if(!st.recording)return;
  gen.startCtx=a.currentTime;
  gen.planned=LEAD+range.total+TAIL;
  var rec;
  try{
    // خلفية الفيديو تحتاج معدل إطارات ودقة أعلى من الخلفية الثابتة حتى تبدو سلسة
    var vs=cv.captureStream(st.vid?VID_FPS:FPS);
    gen.dest=a.createMediaStreamDestination();
    gen.stream=new MediaStream(vs.getVideoTracks().concat(gen.dest.stream.getAudioTracks()));
    var opts={videoBitsPerSecond:st.vid?VID_VBR:VBR,audioBitsPerSecond:ABR};
    if(gen.mime)opts.mimeType=gen.mime;
    rec=new MediaRecorder(gen.stream,opts);
  }catch(e){
    try{if(gen.stream)gen.stream.getTracks().forEach(function(t){t.stop()})}catch(e2){}
    resetAfterStop();
    say('تعذر بدء التسجيل في هذا المتصفح. جرّب متصفحاً آخر.',true);return;
  }
  gen.rec=rec;
  rec.ondataavailable=function(e){
    if(gen.cancelled)return;
    if(e.data&&e.data.size){
      try{gen.chunks.push(e.data);gen.bytes+=e.data.size}
      catch(err){oom();return}
    }
    checkMemory();
  };
  rec.onerror=function(){fail('حدث خطأ أثناء التسجيل، لذلك أُوقف الإنشاء ولم يُحفظ الفيديو. أعد المحاولة.')};
  rec.onstop=onStop;
  rec.start(1000);
  requestWake();
  scheduleAll();
  if(st.vid){try{st.vid.currentTime=0;var pv=st.vid.play();if(pv&&pv.catch)pv.catch(function(){})}catch(e){}}
  gen.timer=setInterval(frame,st.vid?Math.round(1000/VID_FPS):100);
  frame();
}
function currEntry(now){
  if(!timeline.length)return null;
  var cur=timeline[0];
  for(var i=0;i<timeline.length;i++){
    if(timeline[i].start<=now)cur=timeline[i];else break;
  }
  return cur;
}
function frame(){
  if(!st.recording)return;
  var a=ctxAudio(),now=a.currentTime;
  var e=currEntry(now);currentWord=-1;
  if(e){st.cur=e.a;st.text=range.texts[e.a]||'';if(wordSync&&e.words){var local=now-e.start;for(var wi=0;wi<e.words.length;wi++)if(local>=e.words[wi].start&&local<e.words[wi].end){currentWord=wi;break}}}
  var elapsed=Math.max(0,now-gen.startCtx);
  var total=gen.planned>0?gen.planned:1;
  var pct=Math.min(elapsed/total,.999);
  st.progress=pct;
  draw();
  paintProgress(pct,Math.max(0,total-elapsed));
  if(gen.allDone&&now>gen.endAt+TAIL){gen.allDone=false;stopRecording()}
}
function paintProgress(pct,remain){
  pfill.style.width=(pct*100).toFixed(1)+'%';
  var p=Math.min(100,Math.max(0,Math.round(pct*100)));
  if(p!==gen.lastPct){gen.lastPct=p;pctEl.textContent=ar(p)+'٪'}
  var rs=Math.max(0,Math.ceil(remain));
  if(rs!==gen.lastRem){gen.lastRem=rs;remainEl.textContent='الوقت المتبقي: '+fmtDur(rs)}
  pnowEl.textContent='الآية '+ar(st.cur)+' • النطاق '+ar(range.from)+'–'+ar(range.to);
}
function scheduleAll(){
  var a=ctxAudio(),from=range.from,to=range.to,when=a.currentTime+LEAD;
  var bufP={},s=range.s,r=range.r;
  function ensure(idx){
    if(idx<from||idx>to)return Promise.resolve(null);
    if(bufP[idx])return bufP[idx];
    var p=fetchBuffer(r,s,idx);
    bufP[idx]=p;
    return p;
  }
  function step(idx,buf){
    if(gen.cancelled||!st.recording)return;
    delete bufP[idx];
    if(!buf)return;
    var t=Math.max(when,a.currentTime+0.03);
    try{
      var src=a.createBufferSource();
      src.buffer=buf;src.connect(gen.dest);src.start(t);
      gen.sources.push(src);
      src.onended=function(){
        try{src.disconnect()}catch(e){}
        var k=gen.sources.indexOf(src);if(k>-1)gen.sources.splice(k,1);
      };
    }catch(e){fail('تعذر تشغيل صوت الآية. أعد المحاولة.');return}
    var ayahWords=(range.texts[idx]||'').trim().split(/\s+/).filter(Boolean),timings=getWordTimings(r,s,idx,ayahWords,buf);
    timeline.push({a:idx,start:t,end:t+buf.duration,words:timings});
    when=t+buf.duration;
    // لا نُنقص المدة المعلنة أثناء الجدولة حتى لا يقفز شريط التقدم إلى النهاية
    gen.planned=Math.max(gen.planned,(when-gen.startCtx)+TAIL);
    if(idx>=to){gen.endAt=when;gen.allDone=true;return}
    ensure(idx+1).then(function(nb){
      if(gen.cancelled||!st.recording)return;
      step(idx+1,nb);
    },function(err){
      if(gen.cancelled)return;
      if(err&&err.name==='AbortError')return;
      failAyah(idx+1);
    });
  }
  ensure(from).then(function(b){step(from,b)},function(err){
    if(gen.cancelled)return;
    failAyah(from);
  });
}
function failAyah(idx){
  fail('تعذر تحميل صوت الآية '+ar(idx)+' من سورة '+NAMES[range.s-1]+' بعد محاولتين إضافيتين. أُوقف الإنشاء ولم يُحفظ الفيديو؛ تحقق من الاتصال أو اختر نطاقاً أقصر.');
}
function checkMemory(){
  var mem=performance.memory;
  if(mem&&mem.jsHeapSizeLimit&&mem.usedJSHeapSize>mem.jsHeapSizeLimit*0.92){oom();return}
  if(gen.bytes>900*1024*1024&&!gen.sizeWarned){
    gen.sizeWarned=true;
    say('تنبيه: تجاوز حجم التسجيل التراكمي ٩٠٠ ميغابايت. قد تنفد ذاكرة المتصفح قريباً؛ يمكنك الإلغاء والعودة بنطاق أقصر.',true);
  }
}
function oom(){
  fail('نفدت ذاكرة المتصفح أثناء التسجيل، لذلك أُوقف الإنشاء ولم يُحفظ الفيديو. أعد المحاولة بنطاق أقصر، أو أغلق التبويبات الأخرى، أو استخدم حاسوباً بذاكرة أكبر.');
}
function fail(text){
  if(gen.cancelled||gen.recDone)return;
  gen.cancelled=true;gen.failed=text;gen.recDone=true;
  clearInterval(gen.timer);gen.timer=0;
  cleanupAudio();releaseWake();
  gen.chunks=[];gen.bytes=0;
  try{if(gen.rec&&gen.rec.state!=='inactive')gen.rec.stop()}catch(e){}
  resetAfterStop();
  say(text,true);
}
function stopRecording(){
  if(!gen.rec||gen.rec.state==='inactive'){onStop();return}
  try{gen.rec.stop()}catch(e){onStop()}
}
function cancelGen(){
  if(!st.recording)return;
  gen.cancelled=true;gen.recDone=true;
  clearInterval(gen.timer);gen.timer=0;
  cancelBtn.disabled=true;
  cleanupAudio();releaseWake();
  gen.chunks=[];gen.bytes=0;
  try{if(gen.rec&&gen.rec.state!=='inactive')gen.rec.stop()}catch(e){}
  resetAfterStop();
  say('تم إلغاء الإنشاء وتحرير الذاكرة، ولم يُحفظ أي فيديو.');
}
function cleanupAudio(){
  (gen.sources||[]).forEach(function(s){try{s.onended=null;s.stop();s.disconnect()}catch(e){}});
  gen.sources=[];
  if(gen.stream){try{gen.stream.getTracks().forEach(function(t){try{t.stop()}catch(e){}})}catch(e){}}
  if(gen.dest){try{gen.dest.disconnect()}catch(e){}}
  gen.stream=null;gen.dest=null;
  timeline=[];
}
function resetAfterStop(){
  clearInterval(gen.timer);gen.timer=0;
  st.recording=false;st.progress=0;st.phase='ready';
  st.text=range.texts[range.from]||'';st.cur=range.from;
  fs.disabled=false;progEl.hidden=true;cancelBtn.disabled=true;
  wakeEl.hidden=true;wakeEl.textContent='';
  lastLayout=null;draw();updateReady();
}
function onStop(){
  if(gen.recDone)return;
  gen.recDone=true;
  clearInterval(gen.timer);gen.timer=0;
  cleanupAudio();releaseWake();
  var type=((gen.rec&&gen.rec.mimeType)||gen.mime||'video/webm').split(';')[0];
  var blob=null;
  try{blob=new Blob(gen.chunks,{type:type})}catch(e){blob=null}
  gen.chunks=[];gen.bytes=0;
  resetAfterStop();
  if(!blob||!blob.size){
    say(gen.cancelled?gen.failed||'تم إلغاء الإنشاء ولم يُحفظ أي فيديو.':'لم يتم إنشاء الفيديو. جرّب مرة أخرى أو اختر نطاقاً أقصر.',true);
    return;
  }
  if(resUrl)URL.revokeObjectURL(resUrl);
  resUrl=URL.createObjectURL(blob);resBlob=blob;
  $('vid').src=resUrl;
  var ext=type.indexOf('mp4')>-1?'mp4':'webm';
  var d=$('dl');
  d.href=resUrl;
  d.download='ayah-'+range.s+'-'+range.from+(range.to>range.from?'-'+range.to:'')+'.'+ext;
  shareVideoBtn.hidden=!(navigator.share&&navigator.canShare);
  $('result').style.display='block';
  if(ext==='webm')say('تم إنشاء الفيديو. على Android ستجده في «التنزيلات»؛ اضغط «حفظ أو مشاركة الفيديو» لإرساله إلى الصور أو واتساب.');
  else say('تم إنشاء الفيديو. اضغط «حفظ أو مشاركة الفيديو» لإرساله إلى الصور أو واتساب، أو استخدم زر التحميل.');
  $('result').scrollIntoView({behavior:'smooth',block:'nearest'});
}

/* ---------- الأحداث ---------- */
selS.addEventListener('change',function(){fillAyahs();prepare()});
selF.addEventListener('change',function(){
  if(+selT.value<+selF.value)selT.value=selF.value;
  syncLimits();prepare();
});
selT.addEventListener('change',function(){
  if(+selT.value<+selF.value)selT.value=selF.value;
  prepare();
});
$('full').addEventListener('click',function(){
  var c=COUNTS[(+selS.value||1)-1];
  selF.value='1';selT.value=String(c);syncLimits();prepare();
});
selR.addEventListener('change',prepare);
$('wordSync').addEventListener('change',function(e){wordSync=!!e.target.checked;$('syncNote').hidden=!wordSync;currentWord=-1;lastLayout=null;draw()});
$('retry').addEventListener('click',prepare);
shareVideoBtn.addEventListener('click',function(){
  if(!resBlob||!navigator.share)return;
  // المشاركة مباشرة من الملف المحفوظ في الذاكرة حتى لا تنتهي مهلة ضغطة المستخدم (Safari)
  var name=$('dl').download||'ayah.mp4';
  var file=new File([resBlob],name,{type:resBlob.type||'video/webm'});
  if(!(navigator.canShare&&navigator.canShare({files:[file]}))){say('استخدم زر التحميل، ثم افتح تطبيق «الملفات» > «التنزيلات» لنقل الفيديو إلى الصور.',true);return}
  navigator.share({files:[file],title:'مقطع آية'}).catch(function(err){if(err&&err.name!=='AbortError')say('تعذر فتح المشاركة. استخدم زر التحميل.',true)});
});
// نمرّ دائماً عبر AyaSave: يحفظ في الصور على الجوال ويُظهر مكان الملف على الكمبيوتر
$('dl').addEventListener('click',function(e){
  if(!resBlob||!window.AyaSave)return;
  e.preventDefault();
  AyaSave.save(resBlob,$('dl').download||'ayah.mp4').then(function(r){if(r==='shared')say('تم حفظ الفيديو.')});
});
$('ov').addEventListener('input',function(e){st.ov=e.target.value/100;lastLayout=null;draw()});
function seg(id,attr,fn){
  $(id).addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    [].forEach.call($(id).children,function(x){x.setAttribute('aria-pressed',x===b)});
    fn(b.getAttribute(attr));
  });
}
seg('ratio','data-r',function(v){st.ratio=v;cv.width=DIMS[v][0];cv.height=DIMS[v][1];lastLayout=null;draw()});
seg('colors','data-c',function(v){st.color=v;draw()});
/* ---------- خلفية فيديو: مكتومة ومكرّرة، تُرسم على اللوحة مع كل إطار ---------- */
var vidUrl=null,vidRaf=0;
function clearVideo(){
  cancelAnimationFrame(vidRaf);vidRaf=0;
  if(st.vid){try{st.vid.pause();st.vid.removeAttribute('src');st.vid.load();st.vid.remove()}catch(e){}}
  st.vid=null;
  if(vidUrl){URL.revokeObjectURL(vidUrl);vidUrl=null}
}
function vidLoop(){
  if(!st.vid){vidRaf=0;return}
  if(!st.recording)draw();
  vidRaf=requestAnimationFrame(vidLoop);
}
function loadVideoBg(f){
  var u=URL.createObjectURL(f),v=document.createElement('video');
  v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';
  // بعض المتصفحات (Safari) لا تفك إطارات فيديو خارج الصفحة، لذلك نضيفه مخفياً
  v.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:0;top:0';
  v.onloadeddata=function(){
    if(st.recording){URL.revokeObjectURL(u);v.remove();return}
    clearVideo();
    if(imgUrl){URL.revokeObjectURL(imgUrl);imgUrl=null}
    st.img=null;st.vid=v;vidUrl=u;
    [].forEach.call($('bgPresets').querySelectorAll('button'),function(x){x.setAttribute('aria-pressed','false')});
    var p=v.play();if(p&&p.catch)p.catch(function(){});
    say('تم تعيين الفيديو خلفيةً. سيُكرَّر تلقائياً ويُكتم صوته، وتُسمع التلاوة فقط.');
    if(!vidRaf)vidLoop();
  };
  v.onerror=function(){URL.revokeObjectURL(u);v.remove();say('تعذر تشغيل هذا الفيديو في المتصفح. جرّب ملف MP4 أو WebM.',true)};
  document.body.appendChild(v);
  v.src=u;
}
$('bgPresets').addEventListener('click',function(e){
  var b=e.target.closest('button[data-bg]');if(!b)return;
  st.bgPreset=+b.getAttribute('data-bg');st.img=null;clearVideo();
  [].forEach.call($('bgPresets').querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
  $('bg').value='';if(imgUrl){URL.revokeObjectURL(imgUrl);imgUrl=null}
  draw();
});
$('bg').addEventListener('change',function(e){
  var f=e.target.files[0];if(!f)return;
  if(st.recording){say('لا يمكن تغيير الخلفية أثناء الإنشاء.',true);return}
  if(/^video\//.test(f.type)){loadVideoBg(f);return}
  if(!/^image\//.test(f.type)){say('الملف المختار ليس صورة أو فيديو.',true);return}
  var u=URL.createObjectURL(f),im=new Image();
  im.onload=function(){
    clearVideo();
    if(imgUrl)URL.revokeObjectURL(imgUrl);imgUrl=u;st.img=im;
    [].forEach.call($('bgPresets').querySelectorAll('button'),function(x){x.setAttribute('aria-pressed','false')});
    draw();
  };
  im.onerror=function(){URL.revokeObjectURL(u);say('تعذر قراءة الصورة. جرّب صورة أخرى.',true)};
  im.src=u;
});
go.addEventListener('click',function(){
  if(!range.ready||st.recording)return;
  if(range.total>3600&&!confirmed){
    warnEl.scrollIntoView({behavior:'smooth',block:'center'});
    say('المدة تتجاوز ساعة. استخدم زر «متابعة رغم ذلك» للمتابعة.',true);
    return;
  }
  begin();
});
cancelBtn.addEventListener('click',cancelGen);
document.addEventListener('visibilitychange',function(){
  if(!st.recording)return;
  if(document.visibilityState==='hidden'){gen.hidden=true;return}
  if(gen.hidden){
    gen.hidden=false;
    say('تنبيه: كانت هذه الصفحة غير ظاهرة أثناء الإنشاء، وقد يكون جزء من الصوت أو الصورة لم يُسجَّل. أبقِ الصفحة ظاهرة في المرة القادمة.',true);
  }
  requestWake();
});

fillAyahs();
selT.value='1';
syncLimits();
// روابط من صفحة القرآن: /?s=2&f=255&t=255
(function(){
  try{
    var q=new URLSearchParams(location.search),s=+q.get('s'),f=+q.get('f')||1,t=+q.get('t')||f;
    if(!(s>=1&&s<=114))return;
    var c=COUNTS[s-1];f=Math.min(Math.max(1,f|0),c);t=Math.min(Math.max(f,t|0),c);
    selS.value=String(s);fillAyahs();selF.value=String(f);selT.value=String(t);syncLimits();
  }catch(e){}
})();
(function(){
  function initPreview(){
    draw();
    prepare();
    var fl=['400 40px "Amiri Quran"','600 24px "IBM Plex Sans Arabic"','400 24px "IBM Plex Sans Arabic"'];
    Promise.all(fl.map(function(f){return document.fonts?document.fonts.load(f,'بسم الله'):0})).catch(function(){}).then(function(){
      lastLayout=null;draw();
    });
  }
  if(document.visibilityState==='visible'&&typeof requestAnimationFrame==='function')requestAnimationFrame(function(){requestAnimationFrame(initPreview)});
  else setTimeout(initPreview,0);
})();
  }
  if(document.visibilityState==='visible'&&typeof requestAnimationFrame==='function')requestAnimationFrame(function(){requestAnimationFrame(initApp)});
  else setTimeout(initApp,0);
})();
