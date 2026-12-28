import { useEffect, useState } from 'react';
import { generateQrDataUrl } from '../lib/qr';

export default function QrCodePreview({ url, size = 220, className = '' }) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    if (!url) return;
    generateQrDataUrl(url, size * 2)
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [url, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-2xl bg-slate-100 animate-pulse ${className}`}
      />
    );
  }

  return (
    <img
      src={dataUrl}
      alt="Shop QR Code"
      width={size}
      height={size}
      className={`rounded-2xl bg-white p-2 border border-slate-200 shadow-sm ${className}`}
    />
  );
}
