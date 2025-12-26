// 用 Canvas 生成一个简单的圣诞帽纹理
export function createChristmasHatTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 180;
  const ctx = canvas.getContext('2d')!;

  // 绘制圣诞帽主体（红色三角形）
  ctx.fillStyle = '#E31E24';
  ctx.strokeStyle = '#A01218';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 20);
  ctx.lineTo(50, 120);
  ctx.lineTo(190, 120);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 绘制帽子底部白边
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(120, 120, 75, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // 绘制帽子顶部白球
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E8E8E8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(120, 20, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  return canvas;
}

// 用 Canvas 生成一个简单的新年帽纹理
export function createNewYearHatTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 200;
  const ctx = canvas.getContext('2d')!;

  // 绘制锥形帽主体（金色）
  const gradient = ctx.createLinearGradient(0, 30, 0, 140);
  gradient.addColorStop(0, '#FFD700');
  gradient.addColorStop(0.5, '#FFA500');
  gradient.addColorStop(1, '#FF8C00');
  
  ctx.fillStyle = gradient;
  ctx.strokeStyle = '#DAA520';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 30);
  ctx.lineTo(60, 140);
  ctx.lineTo(180, 140);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 绘制底部边缘
  ctx.fillStyle = '#FFD700';
  ctx.strokeStyle = '#DAA520';
  ctx.beginPath();
  ctx.ellipse(120, 140, 65, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 绘制星星
  ctx.fillStyle = '#FFFF00';
  ctx.strokeStyle = '#FFA500';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const starX = 120, starY = 70, outerR = 15, innerR = 7;
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = starX + r * Math.sin(angle);
    const y = starY - r * Math.cos(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 绘制顶部装饰球
  ctx.fillStyle = '#FF69B4';
  ctx.strokeStyle = '#FF1493';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(120, 25, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  return canvas;
}
