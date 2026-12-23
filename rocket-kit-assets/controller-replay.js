(function(){
'use strict';
const source=window.controllerReplayData,rows=source.rows,keys=source.keys;
const names=['PD','PID','LQR','Constrained LQR'],prefix=['pd','pid','lqr','constrained_lqr'],colors=['#fb7185','#34d399','#60a5fa','#fbbf24'];
const $=id=>document.getElementById(id),slider=$('replay-time'),select=$('replay-controller'),axis=$('replay-axis'),speed=$('replay-speed'),play=$('replay-play');
let time=0,running=false,last=0;
const explanations=[
'PD: the proportional term corrects tilt; the derivative term damps rotation. Their separate contributions are not stored in this CSV.',
'PID: adds accumulated error to proportional and derivative feedback. A sustained-disturbance experiment is needed to show integral compensation clearly.',
'LQR: uses state feedback designed to balance state error and control effort. This recording uses fixed weights; it is not an interactive weight experiment.',
'Constrained LQR: uses the project’s correction and motion-limit mechanisms. This CSV does not separate requested and limited commands, so limit activation is not inferred from the curve.'
];
function chosen(){return select.value==='all'?[0,1,2,3]:[Number(select.value)];}
function sample(){let lo=0,hi=rows.length-1;while(lo<hi){const m=Math.floor((lo+hi)/2);if(rows[m][0]<time)lo=m+1;else hi=m;}return rows[lo];}
function value(row,i,nozzle){return row[keys.indexOf(prefix[i]+'_'+(nozzle?'nozzle_':'')+axis.value+'_deg')];}
function text(ctx,s,x,y,color='#dbe4ff',size=16){ctx.fillStyle=color;ctx.font=size+'px Arial';ctx.fillText(s,x,y);}
const mobile = window.matchMedia('(max-width:790px)');
mobile.addEventListener('change',draw);
function draw(){
 const row=sample(),ids=chosen();slider.value=time;$('replay-clock').textContent=time.toFixed(3)+' s';
 $('replay-phase').textContent=time<1?'Before disturbance':time<=1.12?'External torque pulse active':'Response after the torque pulse';
 $('replay-explanation').textContent=ids.length===1?explanations[ids[0]]:'PD corrects tilt and damps rotation. PID also accumulates persistent error. LQR balances state error against control effort. Constrained LQR adds the project’s corrections and motion limits. This pulse experiment compares responses; it does not by itself demonstrate every algorithmic feature.';
 const magnification=Number($('replay-scale').value);
 const cv=$('replay-mechanisms'),ctx=cv.getContext('2d');const compact=mobile.matches, columns=compact?Math.min(ids.length,2):ids.length;
 const w=compact?columns*224:1000, h=compact?Math.ceil(ids.length/columns)*262:280;
 if(cv.width!==w || cv.height!==h){cv.width=w;cv.height=h;}
 cv.classList.toggle('solo',ids.length===1);
 ctx.clearRect(0,0,w,h);
 ids.forEach((i,n)=>{ctx.save();
 if(compact)ctx.translate(0,Math.floor(n/columns)*262);
 const x=(n%columns+.5)*w/columns,b=value(row,i,false),noz=value(row,i,true);
 text(ctx,names[i],x-95,28,colors[i],compact?21:18);
 if(compact)ctx.translate(0,-18);
 ctx.strokeStyle='#6c7ba3';ctx.beginPath();ctx.moveTo(x,55);ctx.lineTo(x,225);ctx.stroke();
 ctx.save();ctx.translate(x,150);ctx.rotate(b*magnification*Math.PI/180);ctx.fillStyle=colors[i];ctx.fillRect(-12,-72,24,112);ctx.beginPath();ctx.moveTo(-12,-72);ctx.lineTo(0,-88);ctx.lineTo(12,-72);ctx.fill();
 ctx.save();ctx.translate(0,43);ctx.fillStyle='#66e3ff';ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();ctx.rotate(noz*magnification*Math.PI/180);ctx.fillStyle='#f1f5f9';ctx.fillRect(-9,0,18,19);ctx.restore();ctx.restore();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,150,4,0,Math.PI*2);ctx.fill();
 text(ctx,'Body '+b.toFixed(2)+'°',x-95,246,'#dbe4ff',compact?19:16);
 text(ctx,(compact?'Nozzle cmd ':'Nozzle command ')+noz.toFixed(2)+'°',x-95,269,'#acbbda',compact?18:14);
 ctx.restore();
 });
 $('replay-scale-note').textContent=magnification===1?'Animation: true angular scale. White dot = schematic body pivot; cyan dot = nozzle pivot.':'Animation: angles enlarged '+magnification+'× for visibility. Readouts and curves remain unscaled. White dot = schematic body pivot; cyan dot = nozzle pivot.';
 const graph=$('replay-curves'),g=graph.getContext('2d');g.clearRect(0,0,1000,390);
 [false,true].forEach((nozzle,p)=>{const x=75,y=35+p*180,w=890,h=125;let max=0;rows.forEach(r=>ids.forEach(i=>max=Math.max(max,Math.abs(value(r,i,nozzle)))));max=Math.max(1,Math.ceil(max*1.15));
 text(g,(nozzle?'Nozzle command':'Body '+axis.value)+' (deg)',x,y-10);
 g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+w/3,y,w*.12/3,h);
 for(let j=0;j<=4;j++){const yy=y+h*j/4;g.strokeStyle='#293758';g.beginPath();g.moveTo(x,yy);g.lineTo(x+w,yy);g.stroke();text(g,(max*(1-j/2)).toFixed(1),10,yy+4,'#acbbda',13);}
 for(let t=0;t<=3;t+=.5){const xx=x+w*t/3;g.strokeStyle='#293758';g.beginPath();g.moveTo(xx,y);g.lineTo(xx,y+h);g.stroke();text(g,t.toFixed(1),xx-9,y+h+19,'#acbbda',13);}
 ids.forEach(i=>{g.strokeStyle=colors[i];g.lineWidth=2;g.beginPath();rows.forEach((r,k)=>{const xx=x+w*r[0]/3,yy=y+h/2-value(r,i,nozzle)*h/(2*max);if(k===0)g.moveTo(xx,yy);else g.lineTo(xx,yy);});g.stroke();});
 const cursor=x+w*time/3;g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.moveTo(cursor,y);g.lineTo(cursor,y+h);g.stroke();
 });text(g,'Recorded time (s)',420,387,'#acbbda',14);
 $('replay-values').textContent=ids.map(i=>names[i]+': total tilt '+row[keys.indexOf(prefix[i]+'_tilt_deg')].toFixed(3)+'°').join(' · ');
}
function pause(){running=false;play.textContent='Play';}
play.addEventListener('click',()=>{if(running){pause();return;}if(time>=3)time=0;running=true;last=performance.now();play.textContent='Pause';});
$('replay-reset').addEventListener('click',()=>{pause();time=0;draw();});slider.addEventListener('input',()=>{pause();time=Number(slider.value);draw();});select.addEventListener('change',draw);axis.addEventListener('change',draw);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
$('replay-scale').addEventListener('change',draw);
$('replay-jump-pulse').addEventListener('click',()=>{pause();time=1;draw();});
$('replay-jump-peak').addEventListener('click',()=>{pause();const ids=chosen();let peak=-1;rows.forEach(r=>{const v=Math.max(...ids.map(i=>Math.abs(value(r,i,false))));if(v>peak){peak=v;time=r[0];}});draw();});
function tick(now){if(running){time=Math.min(3,time+Math.min((now-last)/1000,.1)*Number(speed.value));draw();if(time>=3)pause();}last=now;requestAnimationFrame(tick);}draw();requestAnimationFrame(tick);
})();
