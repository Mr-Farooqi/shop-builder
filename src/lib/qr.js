import QRCode from 'qrcode';

export async function generateQrDataUrl(url, size = 320, dark = '#0f172a') {
  return QRCode.toDataURL(url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: { dark, light: '#ffffff' },
  });
}

export async function downloadQrPng(url, filename = 'shop-qr.png') {
  const dataUrl = await generateQrDataUrl(url, 800);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generates a high-resolution printable counter standee poster PNG
 * containing the Shop Name, tagline, scannable QR code, and live link.
 */
export async function downloadStandeePoster(shop, url) {
  const width = 900;
  const height = 1220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(1, '#1e293b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative glow
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.beginPath();
  ctx.arc(width * 0.5, 180, 320, 0, Math.PI * 2);
  ctx.fill();

  // Top badge
  ctx.fillStyle = '#10b981';
  roundRect(ctx, width / 2 - 150, 72, 300, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#022c22';
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCAN TO SHOP ONLINE', width / 2, 104);

  // Shop Name
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px Inter, Arial, sans-serif';
  const shopName = (shop?.name || 'My Shop').slice(0, 28);
  ctx.fillText(shopName, width / 2, 200);

  // Tagline
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 26px Inter, Arial, sans-serif';
  const tagline = (shop?.tagline || 'Browse products & order directly').slice(0, 56);
  ctx.fillText(tagline, width / 2, 248);

  // White QR card
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 150, 310, 600, 640, 36);
  ctx.fill();

  const qrUrl = await generateQrDataUrl(url, 520, '#0f172a');
  const qrImg = await loadImage(qrUrl);
  ctx.drawImage(qrImg, 190, 350, 520, 520);

  ctx.fillStyle = '#475569';
  ctx.font = '600 22px Inter, Arial, sans-serif';
  ctx.fillText('Point your phone camera at the QR code', width / 2, 912);

  // Link pill
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundRect(ctx, 90, 1000, 720, 82, 20);
  ctx.fill();
  ctx.fillStyle = '#6ee7b7';
  ctx.font = '600 25px monospace';
  const displayUrl = url.replace(/^https?:\/\//, '');
  ctx.fillText(displayUrl.length > 42 ? `${displayUrl.slice(0, 39)}...` : displayUrl, width / 2, 1050);

  // Phone / Footer
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 24px Inter, Arial, sans-serif';
  if (shop?.phone) {
    ctx.fillText(`WhatsApp / Call: ${shop.phone}`, width / 2, 1135);
  }
  ctx.fillStyle = '#64748b';
  ctx.font = '500 20px Inter, Arial, sans-serif';
  ctx.fillText('Powered by ShopLaunch', width / 2, 1180);

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `${shop?.slug || 'shop'}-poster.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
