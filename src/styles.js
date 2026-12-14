/* Cube Quest - how the stickers look. Every style is drawn here with canvas: no pictures are downloaded and
   nothing is traced from anyone else's artwork.
     color   - one flat colour per sticker colour
     pattern - a small painting repeated on every sticker of that colour
     tile    - one picture spread across the nine stickers of a face, so the face has to be put back together
   `orient: true` marks the styles whose picture only looks right when the centre is the right way up: that is
   the extra lesson about picture cubes. Plain <script>: sets window.CQ.STYLES.
*/
(function (root) {
  'use strict';
  const CQ = (root.CQ = root.CQ || {});
  const LETTERS = ['W', 'Y', 'G', 'B', 'R', 'O'];
  // which art slot each sticker colour uses (the painters were written per face of a white-up cube)
  const SLOT = { W: 'U', Y: 'D', G: 'F', B: 'B', R: 'R', O: 'L' };

function cnv(w){const c=document.createElement('canvas');c.width=c.height=w;return [c,c.getContext('2d')]}
function rng(seed){let s=Math.abs(seed)%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647}
const circ=(g,x,y,r,f)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=f;g.fill()};
const ell=(g,x,y,rx,ry,rot,f)=>{g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);g.fillStyle=f;g.fill()};
function flower(g,x,y,r,pet,mid){for(let k=0;k<5;k++){const a=k/5*Math.PI*2;ell(g,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.45,r*.3,a,pet)}circ(g,x,y,r*.32,mid)}
function sparkle(g,x,y,r,col){g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fillStyle=col;g.fill()}
function lozenge(g,cx,cy,w,h){g.beginPath();g.moveTo(cx,cy-h);g.lineTo(cx+w,cy);g.lineTo(cx,cy+h);g.lineTo(cx-w,cy);g.closePath()}
function star8(g,cx,cy,s){g.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8-Math.PI/2,r=k%2?s*.62:s;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath()}
function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function bee(g,x,y,s){ell(g,x-s*.25,y-s*.45,s*.32,s*.22,-.5,'rgba(255,255,255,.92)');ell(g,x+s*.25,y-s*.45,s*.32,s*.22,.5,'rgba(255,255,255,.92)');ell(g,x,y,s*.55,s*.4,0,'#ffd23f');g.fillStyle='#2b2b2b';g.fillRect(x-s*.14,y-s*.38,s*.12,s*.76);g.fillRect(x+s*.15,y-s*.35,s*.1,s*.7);circ(g,x-s*.44,y-s*.05,s*.06,'#2b2b2b')}

const PANDA={U:['#cdb5f5','crown'],D:['#b3d8fa','cloud'],F:['#bde8ac','bamboo'],B:['#fcd0a8','flower'],R:['#f9bfd0','boba'],L:['#ffe78a','camera']};
function drawPanda(f,W){const [c,g]=cnv(W),[bg,prop]=PANDA[f],u=W/512,K='#242424',R=rng(f.charCodeAt(0)*31+7),fc=f.charCodeAt(0);
g.fillStyle='#fbfaf5';g.fillRect(0,0,W,W);
g.save();g.translate(W/2,W*.5);g.beginPath();for(let k=0;k<=48;k++){const a=k/48*Math.PI*2,r=W*(.34+.035*Math.sin(a*3+fc)+.018*Math.sin(a*7+fc));const x=Math.cos(a)*r,y=Math.sin(a)*r*.9;if(k)g.lineTo(x,y);else g.moveTo(x,y)}g.closePath();g.fillStyle=bg;g.fill();g.restore();
[[.12,.13],[.87,.12],[.1,.87],[.89,.86],[.5,.07],[.08,.5],[.93,.52],[.5,.94]].forEach(([x,y],k)=>{const ty=(k+fc)%4,X=x*W,Y=y*W;if(ty===0)flower(g,X,Y,W*.045,'#ffd36b','#e98a2e');else if(ty===1)sparkle(g,X,Y,W*.035,'#f4a6c0');else if(ty===2)bee(g,X,Y,W*.06);else ell(g,X,Y,W*.035,W*.015,R()*3,'#9fd88a')});
const cx=W*.5,cy=W*.44,r=W*.13;
if(prop==='cloud')[[0,1.95,.95],[-.85,2.05,.62],[.85,2.05,.62],[-.42,1.6,.6],[.45,1.62,.55]].forEach(([dx,dy,s])=>circ(g,cx+dx*r,cy+dy*r,s*r,'#ffffff'));
ell(g,cx-r*.72,cy+r*2,r*.4,r*.3,0,K);ell(g,cx+r*.72,cy+r*2,r*.4,r*.3,0,K);
ell(g,cx,cy+r*1.42,r*.98,r*.84,0,'#ffffff');
ell(g,cx-r*.86,cy+r*1.18,r*.3,r*.5,.55,K);ell(g,cx+r*.86,cy+r*1.18,r*.3,r*.5,-.55,K);
circ(g,cx-r*.8,cy-r*.76,r*.34,K);circ(g,cx+r*.8,cy-r*.76,r*.34,K);
ell(g,cx,cy,r*1.1,r*.96,0,'#ffffff');g.lineWidth=2.5*u;g.strokeStyle='#e2ddd3';g.stroke();
ell(g,cx-r*.42,cy+r*.04,r*.25,r*.33,.55,K);ell(g,cx+r*.42,cy+r*.04,r*.25,r*.33,-.55,K);
if(prop==='cloud'){g.strokeStyle='#ffffff';g.lineWidth=3.5*u;[-1,1].forEach(s=>{g.beginPath();g.arc(cx+s*r*.42,cy-r*.02,r*.1,.15*Math.PI,.85*Math.PI);g.stroke()})}
else{circ(g,cx-r*.4,cy-r*.02,r*.09,'#fff');circ(g,cx+r*.4,cy-r*.02,r*.09,'#fff');circ(g,cx-r*.37,cy-r*.05,r*.04,K);circ(g,cx+r*.43,cy-r*.05,r*.04,K)}
ell(g,cx,cy+r*.3,r*.11,r*.075,0,K);
g.strokeStyle=K;g.lineWidth=2.5*u;[-1,1].forEach(s=>{g.beginPath();g.arc(cx+s*r*.07,cy+r*.37,r*.07,.1*Math.PI,.9*Math.PI);g.stroke()});
g.globalAlpha=.6;circ(g,cx-r*.72,cy+r*.36,r*.13,'#ff9db5');circ(g,cx+r*.72,cy+r*.36,r*.13,'#ff9db5');g.globalAlpha=1;
if(prop==='crown'){g.fillStyle='#f6c343';g.beginPath();g.moveTo(cx-r*.5,cy-r*.8);g.lineTo(cx-r*.58,cy-r*1.28);g.lineTo(cx-r*.25,cy-r*1.02);g.lineTo(cx,cy-r*1.38);g.lineTo(cx+r*.25,cy-r*1.02);g.lineTo(cx+r*.58,cy-r*1.28);g.lineTo(cx+r*.5,cy-r*.8);g.closePath();g.fill();g.strokeStyle='#c98a12';g.lineWidth=3*u;g.stroke();circ(g,cx,cy-r*1.0,r*.08,'#e8637a');circ(g,cx-r*.32,cy-r*.92,r*.06,'#2ec4b6');circ(g,cx+r*.32,cy-r*.92,r*.06,'#2ec4b6')}
if(prop==='bamboo'){g.save();g.translate(cx+r*1.05,cy+r*1.1);g.rotate(-.35);g.fillStyle='#5aa63c';g.fillRect(-r*.09,-r*1.9,r*.18,r*2.6);g.fillStyle='#3d7f26';for(let k=0;k<4;k++)g.fillRect(-r*.11,-r*1.75+k*r*.62,r*.22,r*.06);ell(g,r*.32,-r*1.55,r*.36,r*.12,-.5,'#7cc55a');ell(g,-r*.3,-r*1,r*.34,r*.11,.5,'#7cc55a');g.restore();ell(g,cx+r*.86,cy+r*1.18,r*.3,r*.5,-.55,K)}
if(prop==='flower'){g.save();g.translate(cx-r*1.15,cy+r*.9);g.strokeStyle='#4f9a35';g.lineWidth=6*u;g.beginPath();g.moveTo(0,r*1.1);g.quadraticCurveTo(r*.15,r*.4,0,-r*.1);g.stroke();for(let k=0;k<12;k++){const a=k/12*Math.PI*2;ell(g,Math.cos(a)*r*.38,-r*.35+Math.sin(a)*r*.38,r*.2,r*.09,a,'#ffc531')}circ(g,0,-r*.35,r*.22,'#8a4f1d');g.restore();ell(g,cx-r*.86,cy+r*1.18,r*.3,r*.5,.55,K)}
if(prop==='boba'){const x=cx+r*1.0,y=cy+r*1.35;g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.moveTo(x-r*.32,y-r*.55);g.lineTo(x+r*.32,y-r*.55);g.lineTo(x+r*.24,y+r*.45);g.lineTo(x-r*.24,y+r*.45);g.closePath();g.fill();g.fillStyle='#f3b8c8';g.beginPath();g.moveTo(x-r*.3,y-r*.35);g.lineTo(x+r*.3,y-r*.35);g.lineTo(x+r*.24,y+r*.45);g.lineTo(x-r*.24,y+r*.45);g.closePath();g.fill();for(let k=0;k<6;k++)circ(g,x-r*.15+(k%3)*r*.15,y+r*.25+Math.floor(k/3)*r*.1,r*.06,'#3b2414');g.strokeStyle='#8e5ad6';g.lineWidth=7*u;g.beginPath();g.moveTo(x+r*.05,y-r*.3);g.lineTo(x+r*.2,y-r*.95);g.stroke();ell(g,cx+r*.86,cy+r*1.18,r*.3,r*.5,-.55,K)}
if(prop==='camera'){const x=cx,y=cy+r*1.25;g.fillStyle='#ff8fab';rr(g,x-r*.55,y-r*.35,r*1.1,r*.7,r*.12);g.fill();g.fillRect(x-r*.4,y-r*.48,r*.25,r*.15);circ(g,x,y,r*.24,'#ffffff');circ(g,x,y,r*.16,'#5b6b8c');circ(g,x-r*.05,y-r*.05,r*.05,'#fff');ell(g,cx-r*.72,cy+r*1.25,r*.25,r*.36,.3,K);ell(g,cx+r*.72,cy+r*1.25,r*.25,r*.36,-.3,K)}
if(prop==='cloud'){g.fillStyle='#5b6b8c';g.font=`700 ${Math.round(W*.07)}px sans-serif`;g.fillText('z',cx+r*1.2,cy-r*.9);g.font=`700 ${Math.round(W*.05)}px sans-serif`;g.fillText('z',cx+r*1.55,cy-r*1.35)}
return c}

const ISF={U:['#f4ecd6','#1d3f94','#2aa8a6'],D:['#e8a33a','#1d3f94','#fff3d6'],F:['#2f7d55','#f4ecd6','#e8a33a'],B:['#1d3f94','#f4ecd6','#2aa8a6'],R:['#b8452c','#f4ecd6','#1d3f94'],L:['#2aa8a6','#1d3f94','#f4ecd6']};
function drawIsf(f,W){const [c,g]=cnv(W),[bg,fg,ac]=ISF[f],h=W/2;g.fillStyle=bg;g.fillRect(0,0,W,W);g.lineWidth=W*.022;g.strokeStyle='rgba(255,255,255,.85)';
star8(g,h,h,W*.4);g.fillStyle=fg;g.fill();g.stroke();star8(g,h,h,W*.22);g.fillStyle=ac;g.fill();circ(g,h,h,W*.07,bg);
for(const [x,y] of [[0,0],[W,0],[0,W],[W,W]]){star8(g,x,y,W*.2);g.fillStyle=ac;g.fill();g.stroke()}
for(const [x,y] of [[h,0],[0,h],[W,h],[h,W]])circ(g,x,y,W*.05,fg);return c}

const CAR={U:['#efe2c4','#9b1c2c','#233a7a'],D:['#d9962b','#233a7a','#efe2c4'],F:['#1f6b4d','#efe2c4','#9b1c2c'],B:['#233a7a','#efe2c4','#d9962b'],R:['#9b1c2c','#efe2c4','#233a7a'],L:['#c96a2b','#233a7a','#efe2c4']};
function drawCarpet(f,W){const [c,g]=cnv(W),[fld,a,b]=CAR[f],R=rng(f.charCodeAt(0)*13+5),m1=W*.035,m2=W*.085,m3=W*.105,C=W/2;
g.fillStyle=b;g.fillRect(0,0,W,W);g.fillStyle=a;g.fillRect(m1,m1,W-2*m1,W-2*m1);g.fillStyle=b;g.fillRect(m2,m2,W-2*m2,W-2*m2);
g.fillStyle=a;for(let k=0;k<12;k++){const p=m1+(k+.5)*(W-2*m1)/12,mid=(m1+m2)/2;for(const [x,y] of [[p,mid],[p,W-mid],[mid,p],[W-mid,p]]){lozenge(g,x,y,W*.011,W*.016);g.fill()}}
g.fillStyle=fld;g.fillRect(m3,m3,W-2*m3,W-2*m3);
g.save();g.beginPath();g.rect(m3,m3,W-2*m3,W-2*m3);g.clip();
for(let k=0;k<40;k++){const x=m3+R()*(W-2*m3),y=m3+R()*(W-2*m3);if(Math.hypot(x-C,y-C)<W*.32)continue;flower(g,x,y,W*.017,a,b)}
for(const [x,y] of [[m3,m3],[W-m3,m3],[m3,W-m3],[W-m3,W-m3]]){circ(g,x,y,W*.13,b);circ(g,x,y,W*.09,a);circ(g,x,y,W*.05,fld)}
g.restore();
[[.34,.3,b],[.28,.245,a],[.22,.19,fld],[.16,.135,b],[.1,.085,a]].forEach(([hh,ww,col])=>{lozenge(g,C,C,W*ww,W*hh);g.fillStyle=col;g.fill()});
for(let k=0;k<8;k++){const an=k*Math.PI/4;ell(g,C+Math.cos(an)*W*.115,C+Math.sin(an)*W*.115,W*.03,W*.014,an,fld)}
circ(g,C,C,W*.035,b);return c}

const MIN={U:['#f8eecd','#efebe0'],D:['#f6e3a8','#e3b53b'],F:['#f5e3b3','#2f8a55'],B:['#dbe9f7','#2f5fae'],R:['#f7d9c4','#b8343f'],L:['#fbe2c2','#e0782f']};
function drawMini(f,W){const [c,g]=cnv(W),[sky,gr]=MIN[f],u=W/512,R=rng(f.charCodeAt(0)*17+3),fc=f.charCodeAt(0);
const grd=g.createLinearGradient(0,0,0,W*.47);grd.addColorStop(0,'#e9c46a');grd.addColorStop(1,sky);g.fillStyle=grd;g.fillRect(0,0,W,W*.48);
g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=4*u;g.beginPath();g.moveTo(W*.06,W*.24);g.bezierCurveTo(W*.16,W*.13,W*.26,W*.32,W*.36,W*.19);g.stroke();
circ(g,W*.8,W*.14,W*.06,'#fff7d6');
g.fillStyle=gr;g.beginPath();g.moveTo(0,W*.46);for(let x=0;x<=W;x+=W/16)g.lineTo(x,W*.46+Math.sin(x/W*Math.PI*3+fc)*W*.02);g.lineTo(W,W);g.lineTo(0,W);g.closePath();g.fill();
for(let k=0;k<18;k++)flower(g,R()*W,W*(.56+R()*.4),W*.012,'rgba(255,255,255,.88)','#f4a922');
g.fillStyle='#1f4d2b';g.beginPath();g.moveTo(W*.19,W*.1);g.quadraticCurveTo(W*.3,W*.42,W*.23,W*.68);g.lineTo(W*.15,W*.68);g.quadraticCurveTo(W*.08,W*.42,W*.19,W*.1);g.fill();
g.fillStyle='#6b3f22';g.fillRect(W*.74,W*.36,W*.025,W*.3);g.strokeStyle='#6b3f22';g.lineWidth=5*u;g.beginPath();g.moveTo(W*.75,W*.42);g.lineTo(W*.66,W*.32);g.moveTo(W*.76,W*.4);g.lineTo(W*.86,W*.3);g.stroke();
for(let k=0;k<16;k++)circ(g,W*(.6+R()*.32),W*(.22+R()*.18),W*.028,k%3?'#f7b6c8':'#ffffff');
const cx=W*.5,by=W*.6;g.fillStyle='#f4ecd6';g.fillRect(cx-W*.1,by-W*.14,W*.2,W*.14);g.fillStyle='#2aa8a6';g.beginPath();g.moveTo(cx-W*.115,by-W*.14);g.quadraticCurveTo(cx,by-W*.31,cx+W*.115,by-W*.14);g.closePath();g.fill();circ(g,cx,by-W*.26,W*.013,'#f4a922');
g.fillStyle='#1d3f94';g.beginPath();g.moveTo(cx-W*.035,by);g.lineTo(cx-W*.035,by-W*.07);g.quadraticCurveTo(cx,by-W*.11,cx+W*.035,by-W*.07);g.lineTo(cx+W*.035,by);g.closePath();g.fill();
ell(g,W*.5,W*.84,W*.2,W*.06,0,'#7cc3e0');g.strokeStyle='#ffffff';g.lineWidth=2*u;g.beginPath();g.ellipse(W*.5,W*.84,W*.13,W*.035,0,0,Math.PI*2);g.stroke();
g.strokeStyle='#3a2a1a';g.lineWidth=4*u;g.beginPath();g.moveTo(W*.4,W*.2);g.quadraticCurveTo(W*.44,W*.16,W*.48,W*.2);g.quadraticCurveTo(W*.52,W*.16,W*.56,W*.2);g.stroke();
g.strokeStyle='#c9a227';g.lineWidth=W*.025;g.strokeRect(W*.012,W*.012,W*.976,W*.976);return c}

const NOW={U:['#fbd6e3','eggs'],D:['#f7dca8','mirror'],F:['#d7f0c9','sabzeh'],B:['#cfe0fb','fish'],R:['#f9c9c9','apple'],L:['#fde2c0','sonbol']};
function drawNowruz(f,W){const [c,g]=cnv(W),[bg,it]=NOW[f],u=W/512,cx=W/2;g.fillStyle=bg;g.fillRect(0,0,W,W);
g.fillStyle='rgba(255,255,255,.62)';g.fillRect(0,W*.74,W,W*.26);g.fillStyle='rgba(200,60,80,.35)';for(let k=0;k<9;k++){lozenge(g,W*(k+.5)/9,W*.87,W*.025,W*.04);g.fill()}
[[.1,.1],[.9,.1],[.1,.6],[.9,.6]].forEach(([x,y])=>sparkle(g,W*x,W*y,W*.03,'rgba(255,255,255,.95)'));
if(it==='sabzeh'){ell(g,cx,W*.72,W*.24,W*.07,0,'#b9783c');for(let k=0;k<34;k++){const x=cx-W*.2+k*W*.012,h=W*(.32+.08*Math.sin(k*1.7));g.strokeStyle=k%2?'#3fa34d':'#5cc15e';g.lineWidth=5*u;g.beginPath();g.moveTo(x,W*.7);g.quadraticCurveTo(x+(k%3-1)*W*.02,W*.7-h*.5,x+(k%5-2)*W*.012,W*.7-h);g.stroke()}g.fillStyle='#d62839';g.fillRect(cx-W*.24,W*.6,W*.48,W*.04);ell(g,cx+W*.25,W*.6,W*.05,W*.03,.6,'#d62839');ell(g,cx+W*.31,W*.63,W*.05,W*.03,-.6,'#d62839')}
if(it==='fish'){circ(g,cx,W*.47,W*.25,'rgba(255,255,255,.55)');g.strokeStyle='rgba(60,110,160,.6)';g.lineWidth=4*u;g.beginPath();g.arc(cx,W*.47,W*.25,0,Math.PI*2);g.stroke();g.fillStyle='rgba(120,190,230,.55)';g.beginPath();g.arc(cx,W*.47,W*.23,.1*Math.PI,.9*Math.PI);g.fill();ell(g,cx+W*.02,W*.5,W*.1,W*.055,0,'#f27b1f');g.fillStyle='#f27b1f';g.beginPath();g.moveTo(cx-W*.07,W*.5);g.lineTo(cx-W*.15,W*.45);g.lineTo(cx-W*.15,W*.55);g.closePath();g.fill();circ(g,cx+W*.08,W*.49,W*.012,'#222');g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=3*u;[[.62,.34,.015],[.65,.28,.02],[.6,.22,.012]].forEach(([x,y,r])=>{g.beginPath();g.arc(W*x,W*y,W*r,0,Math.PI*2);g.stroke()})}
if(it==='eggs'){[['#d62839',-.16,.56],['#2aa8a6',.16,.56],['#f4a922',0,.47]].forEach(([col,dx,y])=>{ell(g,cx+dx*W,W*y,W*.085,W*.115,0,col);g.strokeStyle='rgba(255,255,255,.92)';g.lineWidth=4*u;g.beginPath();for(let k=0;k<=6;k++){const x=cx+dx*W-W*.07+k*W*.023,yy=W*y+(k%2?-1:1)*W*.02;if(k)g.lineTo(x,yy);else g.moveTo(x,yy)}g.stroke();circ(g,cx+dx*W,W*(y-.06),W*.015,'rgba(255,255,255,.92)')})}
if(it==='apple'){circ(g,cx-W*.07,W*.5,W*.15,'#d62839');circ(g,cx+W*.07,W*.5,W*.15,'#d62839');ell(g,cx,W*.58,W*.17,W*.12,0,'#d62839');ell(g,cx-W*.09,W*.43,W*.04,W*.06,.4,'rgba(255,255,255,.5)');g.strokeStyle='#6b3f22';g.lineWidth=7*u;g.beginPath();g.moveTo(cx,W*.38);g.lineTo(cx+W*.02,W*.27);g.stroke();ell(g,cx+W*.08,W*.3,W*.07,W*.03,-.5,'#3fa34d')}
if(it==='sonbol'){g.fillStyle='#b9783c';g.beginPath();g.moveTo(cx-W*.12,W*.6);g.lineTo(cx+W*.12,W*.6);g.lineTo(cx+W*.09,W*.74);g.lineTo(cx-W*.09,W*.74);g.closePath();g.fill();ell(g,cx-W*.09,W*.52,W*.04,W*.12,-.3,'#3fa34d');ell(g,cx+W*.09,W*.52,W*.04,W*.12,.3,'#3fa34d');g.strokeStyle='#3fa34d';g.lineWidth=8*u;g.beginPath();g.moveTo(cx,W*.6);g.lineTo(cx,W*.24);g.stroke();for(let k=0;k<22;k++){const q=k/21,y=W*(.48-q*.3),w=W*(.08-q*.05);circ(g,cx+(k%2?-1:1)*w*.6,y,W*.028,k%3?'#8e5ad6':'#b48ae8')}}
if(it==='mirror'){ell(g,cx,W*.45,W*.13,W*.18,0,'#c9a227');ell(g,cx,W*.45,W*.1,W*.15,0,'#dfeaf5');ell(g,cx-W*.03,W*.39,W*.02,W*.06,.3,'rgba(255,255,255,.9)');[-1,1].forEach(s=>{const x=cx+s*W*.25;g.fillStyle='#fff7e0';g.fillRect(x-W*.025,W*.45,W*.05,W*.25);ell(g,x,W*.42,W*.022,W*.04,0,'#f4a922');ell(g,x,W*.43,W*.01,W*.02,0,'#fff2a0')})}
return c}

const MAR={U:['#f3f1ec','#a5adb8'],D:['#e9c46a','#9c6d14'],F:['#2e8b62','#b5e8cd'],B:['#25407f','#a8bdf0'],R:['#a8323e','#f2b0b7'],L:['#e07a2e','#ffd8b2']};
function drawMarble(f,W){const [c,g]=cnv(W),[a,b]=MAR[f],R=rng(f.charCodeAt(0)*7+11);g.fillStyle=a;g.fillRect(0,0,W,W);g.strokeStyle=b;g.lineCap='round';for(let k=0;k<8;k++){g.globalAlpha=.35+R()*.5;g.lineWidth=(1+R()*3.5)*W/256;g.beginPath();let x=R()*W,y=-5;g.moveTo(x,y);while(y<W+5){x+=(R()-.5)*W*.22;y+=W*.07;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1;return c}
const CAN={U:['#ffffff','#ffc2d6'],D:['#ffe14d','#fff6b3'],F:['#35c46e','#b8f5cf'],B:['#3d7bff','#b9d0ff'],R:['#ff3d5a','#ffc0c9'],L:['#ff8a2b','#ffd2a8']};
function drawCandy(f,W){const [c,g]=cnv(W),[a,b]=CAN[f];g.fillStyle=a;g.fillRect(0,0,W,W);g.fillStyle=b;for(let k=-W;k<W*2;k+=W/4){g.beginPath();g.moveTo(k,0);g.lineTo(k+W/8,0);g.lineTo(k+W/8-W,W);g.lineTo(k-W,W);g.closePath();g.fill()}circ(g,W*.3,W*.28,W*.06,'rgba(255,255,255,.75)');return c}
const CB={U:['#ffffff','#333333','circle'],D:['#ffd500','#333333','square'],F:['#009b48','#ffffff','triangle'],B:['#0046ad','#ffffff','star'],R:['#b71234','#ffffff','plus'],L:['#ff5800','#ffffff','diamond']};
function drawCB(f,W){const [c,g]=cnv(W),[bg,fg,sh]=CB[f],h=W/2,s=W*.22;g.fillStyle=bg;g.fillRect(0,0,W,W);g.fillStyle=fg;g.beginPath();
if(sh==='circle')g.arc(h,h,s,0,Math.PI*2);else if(sh==='square')g.rect(h-s*.85,h-s*.85,s*1.7,s*1.7);else if(sh==='triangle'){g.moveTo(h,h-s);g.lineTo(h+s,h+s*.8);g.lineTo(h-s,h+s*.8);g.closePath()}else if(sh==='star'){for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?s*.45:s*1.05;g.lineTo(h+Math.cos(a)*r,h+Math.sin(a)*r)}g.closePath()}else if(sh==='plus'){g.rect(h-s*.3,h-s,s*.6,s*2);g.rect(h-s,h-s*.3,s*2,s*.6)}else{g.moveTo(h,h-s*1.05);g.lineTo(h+s*.8,h);g.lineTo(h,h+s*1.05);g.lineTo(h-s*.8,h);g.closePath()}
g.fill();return c}




const STY=[
{id:'classic',n:['Classic','کلاسیک'],mode:'color',body:'#141414',c:{W:'#ffffff',Y:'#ffd500',G:'#009b48',B:'#0046ad',R:'#b71234',O:'#ff5800'}},
{id:'stickerless',n:['Stickerless','بدون برچسب'],mode:'color',body:'#1b1b1b',hs:.485,rad:.05,rough:.3,c:{W:'#f7f7f7',Y:'#ffe11a',G:'#00c853',B:'#1e6bff',R:'#ff2d3d',O:'#ff8a00'}},
{id:'pastel',n:['Pastel','پاستلی'],mode:'color',body:'#efe9dd',c:{W:'#ffffff',Y:'#fff1a1',G:'#b9e8c8',B:'#bcd2ff',R:'#ffbcc4',O:'#ffd5ad'}},
{id:'neon',n:['Neon','نئون'],mode:'color',body:'#07070d',glowc:true,c:{W:'#f4f4ff',Y:'#fff200',G:'#39ff14',B:'#00e5ff',R:'#ff1f6d',O:'#ff8f00'}},
{id:'panda',n:['Panda garden','باغِ پانداها'],mode:'tile',orient:true,body:'#f3f3f0',hs:.475,rad:.05,face:drawPanda},
{id:'isfahan',n:['Isfahan tilework','کاشی‌کاریِ اصفهان'],mode:'pattern',body:'#10204d',pat:drawIsf},
{id:'carpet',n:['Persian carpet','فرشِ ایرانی'],mode:'tile',orient:false,body:'#2a1310',hs:.475,rad:.035,rough:.85,face:drawCarpet},
{id:'miniature',n:['Miniature painting','نگارگری'],mode:'tile',orient:true,body:'#3a2a12',hs:.475,rad:.035,face:drawMini},
{id:'nowruz',n:['Nowruz and Haft-sin','نوروز و هفت‌سین'],mode:'tile',orient:true,body:'#ffffff',hs:.47,rad:.05,face:drawNowruz},
{id:'marble',n:['Marble','مرمر'],mode:'pattern',body:'#2b2b2b',rough:.18,pat:drawMarble},
{id:'candy',n:['Candy','آب‌نبات'],mode:'pattern',body:'#ffffff',rough:.25,pat:drawCandy},
{id:'colorblind',n:['Colorblind-friendly','مناسبِ کوررنگی'],mode:'pattern',body:'#141414',pat:drawCB}];

// --- more styles -------------------------------------------------------------------
// Each one is a small painting repeated on the stickers of that colour, so a learner can pick a look they like.
function tinted(base, deco) {
  return function (f, W) {
    const [c, g] = cnv(W), R = rng(f.charCodeAt(0) * 23 + 11);
    g.fillStyle = base[f] || '#888'; g.fillRect(0, 0, W, W);
    deco(g, W, R, f);
    return c;
  };
}
const SET = {
  khatam:   { U: '#f3ead6', D: '#e8c46a', F: '#2f6b4f', B: '#1f3f73', R: '#8e2f2a', L: '#c9772e' },
  minakari: { U: '#f2f7ff', D: '#ffd76a', F: '#1f9b7a', B: '#1668b7', R: '#c0392b', L: '#e07b2a' },
  termeh:   { U: '#f6e9d8', D: '#e3b23c', F: '#3f7355', B: '#2d4f80', R: '#9b2226', L: '#bb5a1e' },
  stone:    { U: '#efe6d6', D: '#d8bb7a', F: '#7d8c6a', B: '#6b7f93', R: '#a4644a', L: '#c89b63' },
  wood:     { U: '#f0e2cb', D: '#e0b464', F: '#6f8f5f', B: '#5b7f99', R: '#a05a4a', L: '#cf8d4a' },
  sunset:   { U: '#ffe9c7', D: '#ffc15e', F: '#6fb98f', B: '#3f5e9b', R: '#e05a62', L: '#f2884b' },
  ocean:    { U: '#eaf7ff', D: '#ffe08a', F: '#2fae8f', B: '#1b5f9e', R: '#e2615f', L: '#f0954a' },
  galaxy:   { U: '#e8e4ff', D: '#ffd96b', F: '#4fd1a5', B: '#5566d8', R: '#e05a8f', L: '#f29b4a' },
  snow:     { U: '#ffffff', D: '#ffeeb0', F: '#bfe6d2', B: '#cfe0f7', R: '#f3c0c4', L: '#ffdcb8' },
  pixel:    { U: '#f4f4f4', D: '#ffd93d', F: '#43c06b', B: '#3b74d6', R: '#e14b4b', L: '#f08a30' },
  comic:    { U: '#fffbe8', D: '#ffd94a', F: '#49c56b', B: '#3f78dd', R: '#ee4b52', L: '#ff9430' },
  garden:   { U: '#f7fff5', D: '#ffe98a', F: '#67bf6b', B: '#7fb6e8', R: '#ef7b86', L: '#ffb15e' },
};
const decoStar = (g, W, R) => { g.globalAlpha = .22; for (let k = 0; k < 7; k++) { star8(g, R() * W, R() * W, W * .07); g.fillStyle = '#fff'; g.fill(); } g.globalAlpha = 1; };
const decoLoz = (g, W, R) => { g.globalAlpha = .2; for (let k = 0; k < 9; k++) { lozenge(g, R() * W, R() * W, W * .07, W * .11); g.fillStyle = k % 2 ? '#fff' : '#000'; g.fill(); } g.globalAlpha = 1; };
const decoPaisley = (g, W, R) => { g.globalAlpha = .24; for (let k = 0; k < 6; k++) { const x = R() * W, y = R() * W, s = W * .1; g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x + s, y - s * .2, x, y + s); g.quadraticCurveTo(x - s * .5, y, x, y - s); g.fillStyle = '#fff'; g.fill(); } g.globalAlpha = 1; };
const decoGrain = (g, W, R) => { g.globalAlpha = .14; g.lineWidth = W * .02; for (let k = 0; k < 10; k++) { g.beginPath(); const y = R() * W; g.moveTo(0, y); g.bezierCurveTo(W * .3, y + W * .05, W * .7, y - W * .05, W, y); g.strokeStyle = '#3a2a16'; g.stroke(); } g.globalAlpha = 1; };
const decoSpeck = (g, W, R) => { g.globalAlpha = .18; for (let k = 0; k < 40; k++) circ(g, R() * W, R() * W, W * (.01 + R() * .03), k % 2 ? '#fff' : '#000'); g.globalAlpha = 1; };
const decoRays = (g, W, R) => { g.globalAlpha = .16; g.save(); g.translate(W / 2, W); for (let k = 0; k < 9; k++) { g.beginPath(); const a = -Math.PI + k * Math.PI / 8; g.moveTo(0, 0); g.lineTo(Math.cos(a) * W * 1.4, Math.sin(a) * W * 1.4); g.lineTo(Math.cos(a + .14) * W * 1.4, Math.sin(a + .14) * W * 1.4); g.closePath(); g.fillStyle = '#fff'; g.fill(); } g.restore(); g.globalAlpha = 1; };
const decoWave = (g, W, R) => { g.globalAlpha = .2; g.lineWidth = W * .035; for (let k = 0; k < 5; k++) { g.beginPath(); const y = W * (.15 + k * .18); for (let x = 0; x <= W; x += W / 12) g.lineTo(x, y + Math.sin(x / W * 6 + k) * W * .04); g.strokeStyle = '#fff'; g.stroke(); } g.globalAlpha = 1; };
const decoStars = (g, W, R) => { g.globalAlpha = .5; for (let k = 0; k < 18; k++) sparkle(g, R() * W, R() * W, W * (.015 + R() * .03), '#ffffff'); g.globalAlpha = 1; };
const decoFlake = (g, W, R) => { g.globalAlpha = .35; g.strokeStyle = '#fff'; g.lineWidth = W * .02; for (let k = 0; k < 4; k++) { const x = R() * W, y = R() * W, s = W * .08; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a * Math.PI / 3) * s, y + Math.sin(a * Math.PI / 3) * s); g.stroke(); } } g.globalAlpha = 1; };
const decoPixel = (g, W) => { g.globalAlpha = .13; const n = 8; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) { g.fillStyle = '#000'; g.fillRect(i * W / n, j * W / n, W / n, W / n); } g.globalAlpha = 1; };
const decoDots = (g, W) => { g.globalAlpha = .16; const n = 6; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) circ(g, (i + .5) * W / n, (j + .5) * W / n, W * .03, '#000'); g.globalAlpha = 1; };
const decoLeaf = (g, W, R) => { g.globalAlpha = .26; for (let k = 0; k < 7; k++) { const x = R() * W, y = R() * W; ell(g, x, y, W * .07, W * .03, R() * 3, '#ffffff'); } g.globalAlpha = 1; };

STY.push(
  { id: 'khatam', n: ['Khatam inlay', 'خاتم‌کاری'], mode: 'pattern', body: '#2a1a0c', pat: tinted(SET.khatam, decoStar) },
  { id: 'minakari', n: ['Minakari enamel', 'میناکاری'], mode: 'pattern', body: '#09233f', pat: tinted(SET.minakari, decoLoz) },
  { id: 'termeh', n: ['Termeh weave', 'ترمه'], mode: 'pattern', body: '#2b0f1a', pat: tinted(SET.termeh, decoPaisley) },
  { id: 'stone', n: ['Persepolis stone', 'سنگِ تخت‌جمشید'], mode: 'pattern', body: '#3a3127', rough: .9, pat: tinted(SET.stone, decoSpeck) },
  { id: 'wood', n: ['Wood', 'چوب'], mode: 'pattern', body: '#3b2a1b', rough: .8, pat: tinted(SET.wood, decoGrain) },
  { id: 'sunset', n: ['Sunset', 'غروب'], mode: 'pattern', body: '#2a1430', pat: tinted(SET.sunset, decoRays) },
  { id: 'ocean', n: ['Ocean', 'دریا'], mode: 'pattern', body: '#07233a', pat: tinted(SET.ocean, decoWave) },
  { id: 'galaxy', n: ['Galaxy', 'کهکشان'], mode: 'pattern', body: '#07060f', glowc: false, pat: tinted(SET.galaxy, decoStars) },
  { id: 'snow', n: ['Snow and ice', 'برف و یخ'], mode: 'pattern', body: '#dfe9f2', pat: tinted(SET.snow, decoFlake) },
  { id: 'pixel', n: ['Pixel art', 'پیکسلی'], mode: 'pattern', body: '#1b1b22', rough: .9, pat: tinted(SET.pixel, decoPixel) },
  { id: 'comic', n: ['Comic pop', 'کمیک'], mode: 'pattern', body: '#161616', pat: tinted(SET.comic, decoDots) },
  { id: 'garden', n: ['Garden', 'باغ'], mode: 'pattern', body: '#20331f', pat: tinted(SET.garden, decoLeaf) },
);

const curStyle=()=>STY.find(s=>s.id===S.style)||STY[0];


// --- twelve more ---------------------------------------------------------------------
const SET2 = {
  nastaliq: { U: '#f6f1e4', D: '#e9cf8f', F: '#36694f', B: '#243d6b', R: '#8c2f2f', L: '#c07a2e' },
  gold:     { U: '#f7f1df', D: '#f0c75e', F: '#4b7f63', B: '#2c3f66', R: '#8f3b3b', L: '#cf8b3d' },
  mono:     { U: '#ffffff', D: '#d2d2d2', F: '#a6a6a6', B: '#7a7a7a', R: '#4f4f4f', L: '#2b2b2b' },
  fruit:    { U: '#fff7e6', D: '#ffd93d', F: '#7bc96f', B: '#5aa9e6', R: '#ef5b5b', L: '#ff9f45' },
  butterfly:{ U: '#fdf6ff', D: '#ffe07a', F: '#8fd6a6', B: '#9db8ff', R: '#f58aa8', L: '#ffb77a' },
  stained:  { U: '#f4f7ff', D: '#ffd34d', F: '#2fa36b', B: '#2a5fae', R: '#c9372c', L: '#e5832a' },
  water:    { U: '#f7fbff', D: '#ffe9a3', F: '#9ad6b4', B: '#a6c8ef', R: '#f3aab0', L: '#ffcb94' },
  origami:  { U: '#fbfbf7', D: '#ffdf7a', F: '#79c88a', B: '#7ea7e0', R: '#ec7f85', L: '#ffb265' },
  dino:     { U: '#f3f0e2', D: '#e8c75a', F: '#5d9b57', B: '#51809b', R: '#b55a44', L: '#d9913f' },
  robot:    { U: '#eef2f6', D: '#ffd23f', F: '#3fb984', B: '#3f7fd6', R: '#e04b4b', L: '#f5922f' },
  space:    { U: '#eef0ff', D: '#ffd96b', F: '#59d1a8', B: '#5b74e0', R: '#ec5f87', L: '#f79a4b' },
  chess:    { U: '#f2ead9', D: '#e3c98f', F: '#6f8f6a', B: '#5a7290', R: '#9e5a52', L: '#c89156' },
};
const decoNast = (g, W, R) => { g.globalAlpha = .3; g.strokeStyle = '#2b2b2b'; g.lineWidth = W * .035; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); const y = W * (.3 + k * .22); g.moveTo(W * .12, y); g.bezierCurveTo(W * .4, y - W * .14, W * .62, y + W * .12, W * .9, y - W * .03); g.stroke(); } g.globalAlpha = 1; };
const decoGold = (g, W, R) => { g.globalAlpha = .3; for (let k = 0; k < 5; k++) { star8(g, R() * W, R() * W, W * .06); g.fillStyle = '#ffdf8a'; g.fill(); } g.globalAlpha = 1; };
const decoStripe = (g, W) => { g.globalAlpha = .12; g.fillStyle = '#000'; for (let k = 0; k < 6; k++) g.fillRect(0, k * W / 6, W, W / 12); g.globalAlpha = 1; };
const decoFruit = (g, W, R) => { g.globalAlpha = .4; for (let k = 0; k < 5; k++) { const x = R() * W, y = R() * W, s = W * .07; circ(g, x, y, s, '#ffffff'); ell(g, x + s * .6, y - s * .7, s * .4, s * .18, -.6, '#cfeac0'); } g.globalAlpha = 1; };
const decoWing = (g, W, R) => { g.globalAlpha = .34; for (let k = 0; k < 4; k++) { const x = R() * W, y = R() * W, s = W * .08; ell(g, x - s * .5, y, s * .5, s * .3, -.5, '#ffffff'); ell(g, x + s * .5, y, s * .5, s * .3, .5, '#ffffff'); } g.globalAlpha = 1; };
const decoLead = (g, W) => { g.strokeStyle = 'rgba(20,20,30,.55)'; g.lineWidth = W * .055; g.strokeRect(W * .06, W * .06, W * .88, W * .88); g.beginPath(); g.moveTo(W * .06, W * .5); g.lineTo(W * .94, W * .5); g.moveTo(W * .5, W * .06); g.lineTo(W * .5, W * .94); g.stroke(); };
const decoDrop = (g, W, R) => { g.globalAlpha = .3; for (let k = 0; k < 8; k++) { const x = R() * W, y = R() * W, s = W * (.03 + R() * .05); g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.strokeStyle = '#fff'; g.lineWidth = W * .012; g.stroke(); } g.globalAlpha = 1; };
const decoFold = (g, W) => { g.globalAlpha = .18; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(0, W); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.moveTo(W, W); g.lineTo(W, W * .3); g.lineTo(W * .3, W); g.closePath(); g.fillStyle = '#000'; g.fill(); g.globalAlpha = 1; };
const decoScale = (g, W, R) => { g.globalAlpha = .2; g.strokeStyle = '#2b2b2b'; g.lineWidth = W * .02; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc((i + .5) * W / 4, (j + .5) * W / 4, W * .09, Math.PI, 0); g.stroke(); } g.globalAlpha = 1; };
const decoBolt = (g, W, R) => { g.globalAlpha = .25; for (let k = 0; k < 4; k++) { const x = R() * W, y = R() * W, s = W * .07; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.strokeStyle = '#111'; g.lineWidth = W * .02; g.stroke(); g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke(); } g.globalAlpha = 1; };
const decoOrbit = (g, W, R) => { g.globalAlpha = .3; g.strokeStyle = '#fff'; g.lineWidth = W * .015; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(W / 2, W / 2, W * (.2 + k * .12), W * .1, k * 1.1, 0, Math.PI * 2); g.stroke(); } g.globalAlpha = 1; };
const decoCheck = (g, W) => { g.globalAlpha = .16; const n = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) { g.fillStyle = '#1b1b1b'; g.fillRect(i * W / n, j * W / n, W / n, W / n); } g.globalAlpha = 1; };

STY.push(
  { id: 'nastaliq', n: ['Nastaliq letters', 'خطِ نستعلیق'], mode: 'pattern', body: '#20150c', pat: tinted(SET2.nastaliq, decoNast) },
  { id: 'gold', n: ['Gold and onyx', 'طلا و عقیق'], mode: 'pattern', body: '#15110a', rough: .25, pat: tinted(SET2.gold, decoGold) },
  { id: 'mono', n: ['Monochrome', 'تک‌رنگ'], mode: 'pattern', body: '#0d0d0d', pat: tinted(SET2.mono, decoStripe) },
  { id: 'fruit', n: ['Fruit market', 'بازارِ میوه'], mode: 'pattern', body: '#2a1f12', pat: tinted(SET2.fruit, decoFruit) },
  { id: 'butterfly', n: ['Butterflies', 'پروانه‌ها'], mode: 'pattern', body: '#241a2e', pat: tinted(SET2.butterfly, decoWing) },
  { id: 'stained', n: ['Stained glass', 'شیشه‌ی رنگی'], mode: 'pattern', body: '#121016', rough: .2, pat: tinted(SET2.stained, decoLead) },
  { id: 'water', n: ['Watercolour', 'آبرنگ'], mode: 'pattern', body: '#e8eef2', pat: tinted(SET2.water, decoDrop) },
  { id: 'origami', n: ['Origami', 'اوریگامی'], mode: 'pattern', body: '#1d2430', pat: tinted(SET2.origami, decoFold) },
  { id: 'dino', n: ['Dinosaur valley', 'دره‌ی دایناسورها'], mode: 'pattern', body: '#232b1c', pat: tinted(SET2.dino, decoScale) },
  { id: 'robot', n: ['Robot workshop', 'کارگاهِ ربات'], mode: 'pattern', body: '#1b2026', rough: .3, pat: tinted(SET2.robot, decoBolt) },
  { id: 'space', n: ['Space explorers', 'کاوشگرانِ فضا'], mode: 'pattern', body: '#070a14', pat: tinted(SET2.space, decoOrbit) },
  { id: 'chess', n: ['Chess board', 'صفحه‌ی شطرنج'], mode: 'pattern', body: '#1a150f', pat: tinted(SET2.chess, decoCheck) },
);

function preview(st){const [c,g]=cnv(168);g.fillStyle=st.body;g.fillRect(0,0,168,168);
if(st.mode==='tile'){g.drawImage(st.face('F',336),6,6,156,156);g.strokeStyle=st.body;g.lineWidth=5;g.beginPath();for(let k=1;k<3;k++){g.moveTo(6+k*52,6);g.lineTo(6+k*52,162);g.moveTo(6,6+k*52);g.lineTo(162,6+k*52)}g.stroke()}
else['F','R','U','D','F','L','B','U','R'].forEach((f,k)=>{const x=8+(k%3)*52,y=8+Math.floor(k/3)*52;g.save();rr(g,x,y,48,48,7);g.clip();if(st.mode==='pattern')g.drawImage(st.pat(f,96),x,y,48,48);else{g.fillStyle=st.c[f];g.fillRect(x,y,48,48)}g.restore()});
return c}

/* ---------- cube logic ---------- */
const FACES={U:{n:[0,1,0],r:[1,0,0],u:[0,0,-1]},D:{n:[0,-1,0],r:[1,0,0],u:[0,0,1]},F:{n:[0,0,1],r:[1,0,0],u:[0,1,0]},B:{n:[0,0,-1],r:[-1,0,0],u:[0,1,0]},R:{n:[1,0,0],r:[0,0,-1],u:[0,1,0]},L:{n:[-1,0,0],r:[0,0,1],u:[0,1,0]}};
const FK=['U','D','F','B','R','L'],AX={x:0,y:1,z:2},ID=[1,0,0,0,1,0,0,0,1];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const ROT={x:[1,0,0,0,0,-1,0,1,0],y:[0,0,1,0,1,0,-1,0,0],z:[0,-1,0,1,0,0,0,0,1]};
const tr=M=>[M[0],M[3],M[6],M[1],M[4],M[7],M[2],M[5],M[8]];
const mv=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];
const mm=(A,B)=>{const C=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)C.push(A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j]);return C};
const eq=(a,b)=>a.every((x,i)=>x===b[i]);
const BASE={R:['x',[1],-1],L:['x',[-1],1],U:['y',[1],-1],D:['y',[-1],1],F:['z',[1],-1],B:['z',[-1],1],M:['x',[0],1],E:['y',[0],1],S:['z',[0],-1],x:['x',[-1,0,1],-1],y:['y',[-1,0,1],-1],z:['z',[-1,0,1],-1],r:['x',[0,1],-1],l:['x',[-1,0],1],u:['y',[0,1],-1],d:['y',[-1,0],1],f:['z',[0,1],-1],b:['z',[-1,0],1]};

  CQ.STYLES = STY;
  CQ.STYLE_LETTERS = LETTERS;
  CQ.STYLE_SLOT = SLOT;
  CQ.stylePreview = preview;
})(typeof globalThis !== 'undefined' ? globalThis : this);
