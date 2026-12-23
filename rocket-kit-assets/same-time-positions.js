(function(){const data=window.sameTimePositions,slider=document.getElementById('position-time'),cv=document.getElementById('position-canvas'),ctx=cv.getContext('2d');slider.max=data.length-1;slider.value=0;
const names=['True platform','Delayed observation','Predicted platform','Rocket: prediction on','Rocket: prediction off'],colors=['#dbe4ff','#fbbf24','#60a5fa','#34d399','#fb7185'];
const host=document.getElementById('same-time-positions'),controls=document.createElement('div');controls.className='replay-controls';controls.innerHTML='<label>Position view <select id="position-view"><option value="fixed">Motion on fixed XY axes</option><option value="relative">Relative-error close-up</option></select></label><button class="btn" id="position-play" type="button">Play 0.5×</button><button class="btn" id="position-reset" type="button">Reset</button>';host.insertBefore(controls,slider.previousElementSibling);
const mode=document.getElementById('position-view'),play=document.getElementById('position-play');let running=false,last=0,elapsed=0;
function xy(r){return [r.slice(1,6).map(v=>(v-(mode.value==='relative'?r[1]:data[0][1]))*100),r.slice(6,11).map(v=>(v-(mode.value==='relative'?r[6]:data[0][6]))*100)];}
const mobile=window.matchMedia('(max-width:790px)');
mobile.addEventListener('change',draw);
function draw(){
const compact=mobile.matches, w=compact?490:1000, h=compact?818:470;
if(cv.width!==w){cv.width=w;cv.height=h;}
ctx.clearRect(0,0,w,h);
const r=data[Number(slider.value)],x=xy(r)[0],y=xy(r)[1];document.getElementById('position-clock').textContent=r[0].toFixed(2)+' s';ctx.clearRect(0,0,1000,470);const all=data.map(xy),xs=all.flatMap(q=>q[0]),ys=all.flatMap(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;let range=Math.max(5,(Math.max(...xs)-Math.min(...xs))/2,(Math.max(...ys)-Math.min(...ys))/2)*1.15;const ox=245-cx*180/range,oy=235+cy*180/range,scale=180/range;
ctx.font=compact?'18px Arial':'15px Arial';for(let k=-2;k<=2;k++){const vx=cx+k*range/2,vy=cy+k*range/2;ctx.strokeStyle='#33415f';ctx.beginPath();ctx.moveTo(245+k*90,55);ctx.lineTo(245+k*90,415);ctx.moveTo(65,235-k*90);ctx.lineTo(425,235-k*90);ctx.stroke();ctx.fillStyle='#acbbda';ctx.fillText(vx.toFixed(0),235+k*90,440);ctx.fillText(vy.toFixed(0),15,240-k*90);}ctx.fillStyle='#dbe4ff';ctx.fillText(mode.value==='relative'?'X relative to platform (cm)':'X from fixed start reference (cm)',80,465);ctx.fillText('Y (cm) · fixed equal scale',65,25);
for(let i=0;i<5;i++){ctx.strokeStyle=colors[i];ctx.lineWidth=1.5;ctx.globalAlpha=.55;ctx.setLineDash(i===1?[6,4]:i===2?[2,4]:[]);ctx.beginPath();for(let j=0;j<=Number(slider.value);j++){const q=all[j],px=ox+q[0][i]*scale,py=oy-q[1][i]*scale;if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.stroke();ctx.globalAlpha=1;ctx.setLineDash([]);}
for(let i=0;i<5;i++){const px=ox+x[i]*scale,py=oy-y[i]*scale;ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.beginPath();if(i===0)ctx.arc(px,py,13,0,Math.PI*2);else if(i===1){ctx.moveTo(px,py-9);ctx.lineTo(px+9,py);ctx.lineTo(px,py+9);ctx.lineTo(px-9,py);ctx.closePath();}else if(i===2)ctx.rect(px-6,py-6,12,12);else{ctx.moveTo(px,py-9);ctx.lineTo(px+8,py+7);ctx.lineTo(px-8,py+7);ctx.closePath();}ctx.stroke();ctx.fillStyle=colors[i];const left=compact?64:500,top=(compact?505:80)+i*65;
ctx.font=compact?'21px Arial':'18px Arial';ctx.fillText(names[i],left,top);
ctx.font=compact?'19px Arial':'15px Arial';ctx.fillText('X '+x[i].toFixed(2)+' cm   Y '+y[i].toFixed(2)+' cm',left,top+23);}
}
function pause(){running=false;play.textContent='Play 0.5×';}
slider.addEventListener('input',()=>{pause();elapsed=data[Number(slider.value)][0];draw();});mode.addEventListener('change',draw);
document.getElementById('position-reset').addEventListener('click',()=>{pause();slider.value=0;draw();});
play.addEventListener('click',()=>{if(running){pause();return;}if(Number(slider.value)===data.length-1)slider.value=0;elapsed=data[Number(slider.value)][0];last=performance.now();running=true;play.textContent='Pause';});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});function tick(now){if(running){elapsed+=Math.min((now-last)/1000,.1)*.5;let i=Number(slider.value);while(i<data.length-1&&data[i+1][0]<=elapsed)i++;slider.value=i;draw();if(i===data.length-1)pause();}last=now;requestAnimationFrame(tick);}draw();requestAnimationFrame(tick);
})();
