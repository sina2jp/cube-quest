/* Cube Quest - how the stickers look. Every style is drawn here with canvas: no pictures are downloaded and
   nothing is traced from anyone else's artwork.
     color   - one flat colour per sticker colour
     pattern - a small painting repeated on every sticker of that colour
     tile    - one picture spread across the nine stickers of a face, so the face has to be put back together
   The list is short on purpose: four classics, one picture cube, and four themed looks of our own. Each
   themed look keeps the six usual colour families (white, yellow, green, blue, red, orange), so the colour
   names in the lessons and hints still fit whichever one you pick.
   `cue` gives the light styles their own outline colours (glowing piece, layer to turn) and tint, dark enough to stand
   out on a light cube and light enough on the dark stage (3:1 both ways); the others use gold, blue and a white tint.
   Stickerless has almost no gaps for an outline to show in, so it also tints the layer that is about to turn.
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

const CB={U:['#ffffff','#333333','circle'],D:['#ffd500','#333333','square'],F:['#009b48','#ffffff','triangle'],B:['#0046ad','#ffffff','star'],R:['#b71234','#ffffff','plus'],L:['#ff5800','#ffffff','diamond']};
function drawCB(f,W){const [c,g]=cnv(W),[bg,fg,sh]=CB[f],h=W/2,s=W*.22;g.fillStyle=bg;g.fillRect(0,0,W,W);g.fillStyle=fg;g.beginPath();
if(sh==='circle')g.arc(h,h,s,0,Math.PI*2);else if(sh==='square')g.rect(h-s*.85,h-s*.85,s*1.7,s*1.7);else if(sh==='triangle'){g.moveTo(h,h-s);g.lineTo(h+s,h+s*.8);g.lineTo(h-s,h+s*.8);g.closePath()}else if(sh==='star'){for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?s*.45:s*1.05;g.lineTo(h+Math.cos(a)*r,h+Math.sin(a)*r)}g.closePath()}else if(sh==='plus'){g.rect(h-s*.3,h-s,s*.6,s*2);g.rect(h-s,h-s*.3,s*2,s*.6)}else{g.moveTo(h,h-s*1.05);g.lineTo(h+s*.8,h);g.lineTo(h,h+s*1.05);g.lineTo(h-s*.8,h);g.closePath()}
g.fill();return c}

// ---- themed looks, all painted here ---------------------------------------------------
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=k<0?0:255,a=Math.abs(k);r=Math.round(r+(f-r)*a);g=Math.round(g+(f-g)*a);b=Math.round(b+(f-b)*a);return`rgb(${r},${g},${b})`};
const light=(hex)=>{const n=parseInt(hex.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)>170};
function base(g,W,col){const gr=g.createRadialGradient(W*.42,W*.38,W*.05,W*.5,W*.5,W*.75);gr.addColorStop(0,shade(col,.16));gr.addColorStop(1,shade(col,-.12));g.fillStyle=gr;g.fillRect(0,0,W,W)}

// Desert citadel: sandstone, lapis and turquoise, with an eight-point star like palace tiles
const CIT={U:'#f6ead0',D:'#f3b52f',F:'#1fae9b',B:'#2747a8',R:'#c4302b',L:'#ec7a22'};
function drawCitadel(f,W){const [c,g]=cnv(W),col=CIT[f],ink=light(col)?'rgba(122,74,20,.55)':'rgba(240,206,120,.75)';base(g,W,col);
g.lineWidth=W*.022;g.strokeStyle=ink;star8(g,W/2,W/2,W*.3);g.stroke();star8(g,W/2,W/2,W*.16);g.stroke();
for(const[x,y]of[[0,0],[W,0],[0,W],[W,W]]){star8(g,x,y,W*.2);g.stroke()}
g.strokeStyle=light(col)?'rgba(122,74,20,.35)':'rgba(240,206,120,.45)';g.lineWidth=W*.03;g.strokeRect(W*.04,W*.04,W*.92,W*.92);return c}

// Jade temple: rice paper and jade with gold circuit lines, old ink meeting new machines
const JADE={U:'#efe8d8',D:'#e6c34a',F:'#2fbf8a',B:'#1f9ad6',R:'#d83a2c',L:'#ef8a2a'};
function drawJade(f,W){const [c,g]=cnv(W),col=JADE[f],R=rng(f.charCodeAt(0)*97+5),ink=light(col)?'rgba(30,40,40,.42)':'rgba(255,240,190,.55)';base(g,W,col);
g.strokeStyle=ink;g.fillStyle=ink;g.lineWidth=W*.02;g.lineCap='round';
for(let k=0;k<4;k++){let x=[0,W][k%2],y=W*(.2+R()*.6);if(k>1){y=[0,W][k%2];x=W*(.2+R()*.6)}g.beginPath();g.moveTo(x,y);const mx=k>1?x:W*(.3+R()*.4),my=k>1?W*(.3+R()*.4):y;g.lineTo(mx,my);const ex=k>1?W*(.3+R()*.4):mx,ey=k>1?my:W*(.3+R()*.4);g.lineTo(ex,ey);g.stroke();circ(g,ex,ey,W*.035,ink)}
g.lineWidth=W*.028;g.beginPath();for(let k=0;k<=60;k++){const a=k/60*Math.PI*3.2,r=W*(.04+.0022*k*1.6);const x=W/2+Math.cos(a)*r,y=W/2+Math.sin(a)*r;if(k)g.lineTo(x,y);else g.moveTo(x,y)}g.stroke();return c}

// Forest temple: moss, lake and sunlight, with a leaf and its veins
const FOR={U:'#eef1e2',D:'#f2c94c',F:'#3d9c48',B:'#2c68c9',R:'#c22d3e',L:'#e2782b'};
function drawForest(f,W){const [c,g]=cnv(W),col=FOR[f],ink=light(col)?'rgba(40,70,30,.4)':'rgba(255,255,230,.42)';base(g,W,col);
g.save();g.translate(W/2,W/2);g.rotate(-.7);g.beginPath();g.moveTo(0,-W*.36);g.quadraticCurveTo(W*.3,-W*.05,0,W*.36);g.quadraticCurveTo(-W*.3,-W*.05,0,-W*.36);g.fillStyle=ink;g.fill();
g.strokeStyle=light(col)?'rgba(255,255,255,.55)':'rgba(0,0,0,.25)';g.lineWidth=W*.016;g.beginPath();g.moveTo(0,-W*.3);g.lineTo(0,W*.34);for(let k=-2;k<=2;k++){g.moveTo(0,k*W*.09);g.lineTo(W*.13,k*W*.09-W*.07);g.moveTo(0,k*W*.09);g.lineTo(-W*.13,k*W*.09-W*.07)}g.stroke();g.restore();
g.strokeStyle=ink;g.lineWidth=W*.02;g.beginPath();g.arc(W*.14,W*.86,W*.09,Math.PI*1.1,Math.PI*2.4);g.stroke();g.beginPath();g.arc(W*.86,W*.14,W*.07,Math.PI*.1,Math.PI*1.4);g.stroke();return c}

// Neon sunset: a city evening, a striped setting sun and a glowing edge
const NEO={U:'#fbf2ff',D:'#ffe04a',F:'#21e6a3',B:'#3b7dff',R:'#ff2f86',L:'#ff8a3b'};
function drawNeon(f,W){const [c,g]=cnv(W),col=NEO[f];const gr=g.createLinearGradient(0,0,0,W);gr.addColorStop(0,shade(col,.22));gr.addColorStop(1,shade(col,-.1));g.fillStyle=gr;g.fillRect(0,0,W,W);
g.save();g.beginPath();g.arc(W/2,W*.62,W*.3,Math.PI,0);g.closePath();g.clip();g.fillStyle=light(col)?'rgba(255,90,170,.28)':'rgba(255,255,255,.3)';g.fillRect(0,0,W,W);g.fillStyle=shade(col,-.02);for(let k=0;k<5;k++)g.fillRect(0,W*(.44+k*.04),W,W*.012*(k+1));g.restore();
g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=W*.03;g.strokeRect(W*.05,W*.05,W*.9,W*.9);return c}

const STY=[
{id:'classic',n:['Classic','کلاسیک'],mode:'color',body:'#141414',c:{W:'#ffffff',Y:'#ffd500',G:'#009b48',B:'#0046ad',R:'#b71234',O:'#ff5800'}},
{id:'stickerless',n:['Stickerless','بدون برچسب'],mode:'color',body:'#1b1b1b',cue:{tintOpacity:.5,layerTint:'#35d6ff',layerTintOpacity:.3},hs:.485,rad:.05,rough:.3,c:{W:'#f7f7f7',Y:'#ffe11a',G:'#00c853',B:'#1e6bff',R:'#ff2d3d',O:'#ff8a00'}},
{id:'pastel',n:['Pastel','پاستلی'],mode:'color',body:'#efe9dd',cue:{glow:'#c41c74',turn:'#2a5ee8',tint:'#c41c74',tintOpacity:.32},c:{W:'#ffffff',Y:'#fff1a1',G:'#b9e8c8',B:'#bcd2ff',R:'#ffbcc4',O:'#ffd5ad'}},
{id:'colorblind',n:['Color-blind friendly','مناسبِ کوررنگی'],mode:'pattern',body:'#141414',pat:drawCB},
{id:'citadel',cue:{glow:'#ffcc55'},n:['Desert citadel','ارگِ صحرا'],mode:'pattern',body:'#2a1a0d',rough:.5,pat:drawCitadel},
{id:'jade',cue:{glow:'#ffcc55'},n:['Jade temple','معبدِ یشم'],mode:'pattern',body:'#0b0e12',rough:.35,pat:drawJade},
{id:'forest',cue:{glow:'#ffcc55'},n:['Forest temple','معبدِ جنگل'],mode:'pattern',body:'#2a1c10',rough:.8,pat:drawForest},
{id:'neonsunset',n:['Neon sunset','غروبِ نئون'],mode:'pattern',body:'#120a22',rough:.3,pat:drawNeon},
{id:'panda',n:['Panda garden','باغِ پانداها'],mode:'tile',orient:true,body:'#f3f3f0',cue:{glow:'#c41c74',turn:'#2a5ee8',tint:'#c41c74',tintOpacity:.32},hs:.475,rad:.05,face:drawPanda}];

function preview(st){const [c,g]=cnv(168);g.fillStyle=st.body;g.fillRect(0,0,168,168);
if(st.mode==='tile'){g.drawImage(st.face('F',336),6,6,156,156);g.strokeStyle=st.body;g.lineWidth=5;g.beginPath();for(let k=1;k<3;k++){g.moveTo(6+k*52,6);g.lineTo(6+k*52,162);g.moveTo(6,6+k*52);g.lineTo(162,6+k*52)}g.stroke()}
else['F','R','U','D','F','L','B','U','R'].forEach((f,k)=>{const x=8+(k%3)*52,y=8+Math.floor(k/3)*52;g.save();rr(g,x,y,48,48,7);g.clip();if(st.mode==='pattern')g.drawImage(st.pat(f,96),x,y,48,48);else{g.fillStyle=st.c[{U:'W',D:'Y',F:'G',B:'B',R:'R',L:'O'}[f]];g.fillRect(x,y,48,48)}g.restore()});
return c}

  CQ.STYLES = STY;
  CQ.STYLE_LETTERS = LETTERS;
  CQ.STYLE_SLOT = SLOT;
  CQ.stylePreview = preview;
})(typeof globalThis !== 'undefined' ? globalThis : this);
