// Generates a high-resolution framed fairytale Christmas keepsake postcard PNG from the live 3D canvas

export function saveKeepsakePostcard(webglCanvas, { toName, message, fromName, theme }) {
  const W = 1200;
  const H = 1600;
  const card = document.createElement('canvas');
  card.width = W;
  card.height = H;
  const g = card.getContext('2d');

  // Warm cream storybook stationery frame
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fffaf0');
  bg.addColorStop(1, '#f4e3c8');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Subtle decorative gold double border
  g.strokeStyle = 'rgba(186, 134, 68, 0.55)';
  g.lineWidth = 3;
  g.strokeRect(36, 36, W - 72, H - 72);
  g.strokeStyle = 'rgba(186, 134, 68, 0.25)';
  g.lineWidth = 1.5;
  g.strokeRect(48, 48, W - 96, H - 96);

  // Viewport photo window for the 3D snow globe
  const padX = 76;
  const padTop = 82;
  const imgW = W - padX * 2;
  const imgH = 1040;
  const radius = 26;

  g.save();
  roundRectPath(g, padX, padTop, imgW, imgH, radius);
  g.clip();

  // Fill cozy backdrop behind transparent WebGL canvas
  const sky = g.createLinearGradient(padX, padTop, padX, padTop + imgH);
  if (theme === 'dusk') {
    sky.addColorStop(0, '#2d2036');
    sky.addColorStop(0.5, '#5a3a48');
    sky.addColorStop(1, '#2b1c25');
  } else {
    sky.addColorStop(0, '#1a110d');
    sky.addColorStop(0.5, '#2b1912');
    sky.addColorStop(1, '#160e10');
  }
  g.fillStyle = sky;
  g.fillRect(padX, padTop, imgW, imgH);

  // Warm radial hearth glow behind globe
  const glow = g.createRadialGradient(W / 2, padTop + imgH * 0.48, 40, W / 2, padTop + imgH * 0.48, imgW * 0.56);
  glow.addColorStop(0, 'rgba(255, 190, 108, 0.26)');
  glow.addColorStop(1, 'rgba(255, 190, 108, 0)');
  g.fillStyle = glow;
  g.fillRect(padX, padTop, imgW, imgH);

  // Draw live WebGL snow globe centered with aspect-cover fit
  const srcW = webglCanvas.width;
  const srcH = webglCanvas.height;
  const srcRatio = srcW / srcH;
  const dstRatio = imgW / imgH;
  let drawW, drawH, drawX, drawY;
  if (srcRatio > dstRatio) {
    drawH = imgH;
    drawW = imgH * srcRatio;
    drawX = padX - (drawW - imgW) / 2;
    drawY = padTop;
  } else {
    drawW = imgW;
    drawH = imgW / srcRatio;
    drawX = padX;
    drawY = padTop - (drawH - imgH) / 2;
  }
  g.drawImage(webglCanvas, drawX, drawY, drawW, drawH);
  g.restore();

  // Inner subtle frame around photo window
  g.strokeStyle = 'rgba(186, 134, 68, 0.45)';
  g.lineWidth = 2;
  roundRectPath(g, padX, padTop, imgW, imgH, radius);
  g.stroke();

  // Postcard bottom typography
  const textTop = padTop + imgH + 66;
  g.textAlign = 'center';

  g.fillStyle = '#a36b38';
  g.font = '500 20px Georgia, "Songti SC", serif';
  const kicker = toName ? `TO ${toName.toUpperCase()}  ·  CHRISTMAS SNOW GLOBE` : 'WINTER FAIRYTALE  ·  SNOW GLOBE MUSIC BOX';
  g.fillText(kicker, W / 2, textTop);

  g.fillStyle = '#3f2012';
  g.font = '600 62px Georgia, "Palatino Linotype", serif';
  g.fillText('Merry Christmas', W / 2, textTop + 74);

  // Ornamental divider
  g.strokeStyle = 'rgba(186, 134, 68, 0.5)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(W / 2 - 170, textTop + 108);
  g.lineTo(W / 2 - 26, textTop + 108);
  g.moveTo(W / 2 + 26, textTop + 108);
  g.lineTo(W / 2 + 170, textTop + 108);
  g.stroke();

  // Mini crimson wax dot in divider center
  g.fillStyle = '#c43e46';
  g.beginPath();
  g.arc(W / 2, textTop + 108, 7, 0, Math.PI * 2);
  g.fill();

  // Blessing message (wrap gracefully up to 3 lines)
  const cleanMsg = (message || '愿雪落满枝头时，总有一盏暖灯为你亮着').replace(/\n+/g, ' ');
  g.fillStyle = '#5a3420';
  g.font = '400 28px "Songti SC", "PingFang SC", "Microsoft YaHei", serif';
  const lines = wrapText(g, cleanMsg, W - 220, 3);
  lines.forEach((line, i) => {
    g.fillText(line, W / 2, textTop + 166 + i * 44);
  });

  // Bottom signature & stamp
  g.fillStyle = '#92603b';
  g.font = '400 22px "Songti SC", "PingFang SC", serif';
  const signText = fromName ? `—— ${fromName}  ·  2026.12.25` : '—— 来自雪夜树屋的小兔与小熊  ·  2026.12.25';
  g.fillText(signText, W / 2, H - 78);

  // Trigger PNG download
  const url = card.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `Merry-Christmas-${toName ? toName + '-' : ''}Postcard.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function roundRectPath(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines) {
  const chars = Array.from(text);
  const lines = [];
  let line = '';
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = chars[i];
      if (lines.length === maxLines - 1) {
        const rest = chars.slice(i).join('');
        lines.push(rest.length > 26 ? rest.slice(0, 25) + '…' : rest);
        return lines;
      }
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}
