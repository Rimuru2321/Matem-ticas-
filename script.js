function toggle(el) {
  const ans = el.nextElementSibling;
  if (ans.style.display === 'block') {
    ans.style.display = 'none';
    el.textContent = el.textContent.replace('▼','▶');
  } else {
    ans.style.display = 'block';
    el.textContent = el.textContent.replace('▶','▼');
  }
}

function drawGrid(ctx, w, h, unit, ox, oy) {
  ctx.strokeStyle = '#21262d';
  ctx.lineWidth = 0.5;
  for (let x = 0; x <= w; x += unit) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y <= h; y += unit) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  ctx.strokeStyle = '#444c56';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();
  ctx.fillStyle = '#6e7681';
  ctx.font = '10px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  for (let i = -5; i <= 8; i++) {
    if (i === 0) continue;
    const px = ox + i * unit;
    if (px > 10 && px < w - 5) { ctx.fillText(i, px, oy + 14); }
  }
  ctx.textAlign = 'right';
  for (let i = -5; i <= 8; i++) {
    if (i === 0) continue;
    const py = oy - i * unit;
    if (py > 5 && py < h - 5) { ctx.fillText(i, ox - 4, py + 3); }
  }
}

function toCanvas(x, y, ox, oy, unit) {
  return [ox + x * unit, oy - y * unit];
}

function drawPoly(ctx, pts, ox, oy, unit, stroke, fill, alpha=0.25) {
  ctx.beginPath();
  pts.forEach(([x,y], i) => {
    const [cx,cy] = toCanvas(x,y,ox,oy,unit);
    i===0 ? ctx.moveTo(cx,cy) : ctx.lineTo(cx,cy);
  });
  ctx.closePath();
  ctx.fillStyle = fill + Math.round(alpha*255).toString(16).padStart(2,'0');
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function labelPoint(ctx, label, x, y, ox, oy, unit, color='#e6edf3', dx=8, dy=-8) {
  const [cx,cy] = toCanvas(x,y,ox,oy,unit);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(cx,cy,3.5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = color;
  ctx.font = 'bold 11px Sora, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, cx+dx, cy+dy);
}

(function(){
  const c = document.getElementById('c1');
  const ctx = c.getContext('2d');
  const unit = 32, ox = 80, oy = 180;
  drawGrid(ctx, c.width, c.height, unit, ox, oy);

  const orig = [[1,1],[4,1],[2,4]];
  const vec = [3,-2];
  const moved = orig.map(([x,y])=>[x+vec[0],y+vec[1]]);

  drawPoly(ctx, orig, ox, oy, unit, '#1a6cf5', '#1a6cf5');
  drawPoly(ctx, moved, ox, oy, unit, '#0f9d8f', '#0f9d8f');

  orig.forEach(([x,y],i)=>{
    const [cx,cy]=toCanvas(x,y,ox,oy,unit);
    const [mx,my]=toCanvas(moved[i][0],moved[i][1],ox,oy,unit);
    ctx.setLineDash([4,3]);
    ctx.strokeStyle='#444c56';
    ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(mx,my); ctx.stroke();
    ctx.setLineDash([]);
  });

  const labels=['A','B','C'];
  orig.forEach(([x,y],i) => labelPoint(ctx, labels[i], x, y, ox, oy, unit, '#58a6ff'));
  moved.forEach(([x,y],i) => labelPoint(ctx, labels[i]+"'", x, y, ox, oy, unit, '#3fcdc5'));

  ctx.fillStyle='#e6edf3'; ctx.font='bold 12px Sora'; ctx.textAlign='left';
  ctx.fillText('Original (azul)  →  Imagen (verde): T(3, −2)', 10, 20);
})();

(function(){
  const c = document.getElementById('c2');
  const ctx = c.getContext('2d');
  const unit = 36, ox = 230, oy = 160;
  drawGrid(ctx, c.width, c.height, unit, ox, oy);

  const p = [3,2];
  const [px,py] = toCanvas(p[0],p[1],ox,oy,unit);
  const rot90 = [-p[1], p[0]];
  const [rx,ry] = toCanvas(rot90[0],rot90[1],ox,oy,unit);

  ctx.strokeStyle='#30363d'; ctx.lineWidth=1; ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(ox,oy,Math.hypot(px-ox,py-oy),0,Math.PI*2); ctx.stroke();

  ctx.strokeStyle='rgba(26,108,245,0.5)'; ctx.lineWidth=1.5; ctx.setLineDash([4,3]);
  ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(px,py); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(rx,ry); ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle='rgba(26,108,245,0.2)';
  ctx.beginPath();
  const angle1 = Math.atan2(py-oy, px-ox);
  const angle2 = Math.atan2(ry-oy, rx-ox);
  ctx.arc(ox,oy,40, angle2, angle1);
  ctx.lineTo(ox,oy); ctx.fill();

  ctx.fillStyle='#58a6ff'; ctx.font='12px Sora'; ctx.textAlign='center';
  ctx.fillText('90°', ox-25, oy-22);

  labelPoint(ctx,'P(3,2)',p[0],p[1],ox,oy,unit,'#58a6ff',8,-8);
  labelPoint(ctx,"P'(-2,3)",rot90[0],rot90[1],ox,oy,unit,'#a78bfa',-70,10);

  ctx.fillStyle='#e6edf3'; ctx.font='bold 12px Sora'; ctx.textAlign='left';
  ctx.fillText('Rotación 90° antihorario: P(3,2) → P\'(−2,3)', 10, 20);
})();

(function(){
  const c = document.getElementById('c3');
  const ctx = c.getContext('2d');
  const unit = 28, ox = 180, oy = 170;
  drawGrid(ctx, c.width, c.height, unit, ox, oy);

  const sq = [[2,1],[4,1],[4,3],[2,3]];
  const sq90 = sq.map(([x,y])=>[-y,x]);
  const sq180 = sq.map(([x,y])=>[-x,-y]);

  drawPoly(ctx,sq,ox,oy,unit,'#1a6cf5','#1a6cf5');
  drawPoly(ctx,sq90,ox,oy,unit,'#6e3ef5','#6e3ef5');
  drawPoly(ctx,sq180,ox,oy,unit,'#e53935','#e53935');

  ctx.fillStyle='#e6edf3'; ctx.font='bold 12px Sora'; ctx.textAlign='left';
  ctx.fillText('Azul=original  Morado=90°  Rojo=180°', 10, 20);
  labelPoint(ctx,'Q',2,1,ox,oy,unit,'#58a6ff');
  labelPoint(ctx,"Q'",sq90[0][0],sq90[0][1],ox,oy,unit,'#a78bfa');
  labelPoint(ctx,"Q''",sq180[0][0],sq180[0][1],ox,oy,unit,'#ff6b6b');
})();

(function(){
  const c = document.getElementById('c6');
  const ctx = c.getContext('2d');
  const unit = 30, ox = 160, oy = 180;
  drawGrid(ctx, c.width, c.height, unit, ox, oy);

  const tri = [[-4,1],[-1,1],[-2,4]];
  const vec = [5,-3];
  const tri2 = tri.map(([x,y])=>[x+vec[0],y+vec[1]]);

  tri.forEach(([x,y],i)=>{
    const [cx,cy]=toCanvas(x,y,ox,oy,unit);
    const [mx,my]=toCanvas(tri2[i][0],tri2[i][1],ox,oy,unit);
    ctx.setLineDash([4,3]);
    ctx.strokeStyle='rgba(26,108,245,0.3)';
    ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(mx,my); ctx.stroke();
    ctx.setLineDash([]);
  });

  const [ax,ay]=toCanvas(-4,1,ox,oy,unit);
  const [bx,by]=toCanvas(tri2[0][0]+0.5,tri2[0][1]-0.5,ox,oy,unit);
  ctx.strokeStyle='#1a6cf5'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.stroke();
  ctx.fillStyle='#1a6cf5';
  ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx-10*0.7,by-10*(-0.7)); ctx.lineTo(bx+10*(-0.7),by+10*0.7); ctx.fill();

  drawPoly(ctx,tri,ox,oy,unit,'#1a6cf5','#1a6cf5');
  drawPoly(ctx,tri2,ox,oy,unit,'#0f9d8f','#0f9d8f');

  const labs=['T','U','V'];
  tri.forEach(([x,y],i)=>labelPoint(ctx,labs[i],x,y,ox,oy,unit,'#58a6ff'));
  tri2.forEach(([x,y],i)=>labelPoint(ctx,labs[i]+"'",x,y,ox,oy,unit,'#3fcdc5',8,-8));

  ctx.fillStyle='#e6edf3'; ctx.font='bold 12px Sora'; ctx.textAlign='left';
  ctx.fillText('T(5, −3): mover 5→ y 3↓', 10, 20);
})();

(function(){
  const c = document.getElementById('c7');
  const ctx = c.getContext('2d');
  const unit = 26, ox = 230, oy = 170;
  drawGrid(ctx, c.width, c.height, unit, ox, oy);

  const t = [[1,0],[4,0],[4,3]];
  const t90 = t.map(([x,y])=>[-y,x]);
  const t180 = t.map(([x,y])=>[-x,-y]);
  const t270 = t.map(([x,y])=>[y,-x]);

  drawPoly(ctx,t,ox,oy,unit,'#1a6cf5','#1a6cf5',0.2);
  drawPoly(ctx,t90,ox,oy,unit,'#6e3ef5','#6e3ef5',0.2);
  drawPoly(ctx,t180,ox,oy,unit,'#e53935','#e53935',0.2);
  drawPoly(ctx,t270,ox,oy,unit,'#e08a00','#e08a00',0.2);

  ctx.fillStyle='#e6edf3'; ctx.font='bold 12px Sora'; ctx.textAlign='left';
  ctx.fillText('Azul=0°  Morado=90°  Rojo=180°  Naranja=270°', 10, 20);
})();

(function(){
  const c = document.getElementById('c8');
  const ctx = c.getContext('2d');
  const unit = 34, ox = 230, oy = 160;
  drawGrid(ctx, c.width, c.height, unit, ox, oy);

  const p = [5,2];
  const anti = [-p[1], p[0]];
  const hora = [p[1], -p[0]];

  const r = Math.hypot(p[0],p[1])*unit;
  ctx.strokeStyle='#30363d'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(ox,oy,r,0,Math.PI*2); ctx.stroke();

  const [px,py]=toCanvas(p[0],p[1],ox,oy,unit);
  const [ax,ay]=toCanvas(anti[0],anti[1],ox,oy,unit);
  const [hx,hy]=toCanvas(hora[0],hora[1],ox,oy,unit);

  [[px,py,'#e6edf3'],[ax,ay,'#3fcdc5'],[hx,hy,'#f0b429']].forEach(([cx,cy,col])=>{
    ctx.strokeStyle=col+'60'; ctx.lineWidth=1.5; ctx.setLineDash([3,3]);
    ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(cx,cy); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle=col; ctx.beginPath(); ctx.arc(cx,cy,5,0,Math.PI*2); ctx.fill();
  });

  ctx.fillStyle='#e6edf3'; ctx.font='bold 11px Sora'; ctx.textAlign='left';
  ctx.fillText('P(5,2) → ↺ P\'(-2,5) antihorario', 10, 20);
  ctx.fillStyle='#f0b429';
  ctx.fillText('P(5,2) → ↻ P\'(2,-5) horario', 10, 36);
})();

(function(){
  const c = document.getElementById('c9');
  const ctx = c.getContext('2d');
  const unit = 30, ox = 200, oy = 160;
  drawGrid(ctx, c.width, c.height, unit, ox, oy);

  const sq = [[0,0],[3,0],[3,3],[0,3]];
  const sq90 = sq.map(([x,y])=>[-y,x]);

  drawPoly(ctx,sq,ox,oy,unit,'#1a6cf5','#1a6cf5',0.15);
  drawPoly(ctx,sq90,ox,oy,unit,'#2e7d32','#2e7d32',0.15);

  const labs=['A','B','C','D'];
  sq.forEach(([x,y],i)=>labelPoint(ctx,labs[i],x,y,ox,oy,unit,'#58a6ff'));
  sq90.forEach(([x,y],i)=>labelPoint(ctx,labs[i]+"'",x,y,ox,oy,unit,'#4caf50',8,-8));

  ctx.fillStyle='#ffa657'; ctx.font='11px JetBrains Mono'; ctx.textAlign='center';
  const [m1x,m1y]=toCanvas(1.5,0,ox,oy,unit);
  ctx.fillText('3u',m1x,m1y+14);
  const [m2x,m2y]=toCanvas(-1.5,0,ox,oy,unit);
  ctx.fillText('3u',m2x,m2y-6);

  ctx.fillStyle='#e6edf3'; ctx.font='bold 12px Sora'; ctx.textAlign='left';
  ctx.fillText('Azul=original  Verde=rotado 90°  · Área y perímetro iguales', 10, 20);
})();