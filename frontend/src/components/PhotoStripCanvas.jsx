import { useEffect, useRef } from 'react';

export function PhotoStripCanvas({ photos, theme = 'dark', filter = 'normal', onCanvasGenerated }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!photos || photos.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const padding = 24;
    const photoWidth = 400;
    const gap = 16;
    const footerHeight = 100;
    const numPhotos = photos.length;

    const sampleImg = new Image();
    sampleImg.src = photos[0];
    sampleImg.onload = () => {
      const nativeAspect = sampleImg.width / sampleImg.height;
      const photoHeight = Math.round(photoWidth / nativeAspect);

      const canvasWidth = photoWidth + padding * 2;
      const canvasHeight = padding + numPhotos * photoHeight + (numPhotos - 1) * gap + footerHeight;

      canvas.width = canvasWidth;
      canvas.height = canvasHeight;

      const themes = {
        dark: { bg: '#0f172a', text: '#818cf8', subtext: '#94a3b8' },
        classic: { bg: '#ffffff', text: '#0f172a', subtext: '#64748b' },
        retro: { bg: '#fef3c7', text: '#b45309', subtext: '#d97706' },
      };

      const currentTheme = themes[theme] || themes.dark;

      // Filter mapping for Canvas 2D Context
      const filterStyles = {
        normal: 'none',
        grayscale: 'grayscale(100%)',
        sepia: 'sepia(100%)',
        vintage: 'sepia(50%) contrast(120%) brightness(90%)',
        contrast: 'contrast(160%)',
        warm: 'sepia(30%) saturate(140%)',
        cool: 'hue-rotate(180deg) saturate(120%)',
        cyberpunk: 'hue-rotate(280deg) saturate(200%) contrast(120%)',
      };

      // 1. Draw Background
      ctx.fillStyle = currentTheme.bg;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // 2. Render Photos with Filter
      let loadedCount = 0;

      photos.forEach((photoSrc, index) => {
        const img = new Image();
        img.src = photoSrc;
        img.onload = () => {
          const x = padding;
          const y = padding + index * (photoHeight + gap);

          ctx.save();
          ctx.filter = filterStyles[filter] || 'none';
          ctx.drawImage(img, 0, 0, img.width, img.height, x, y, photoWidth, photoHeight);
          ctx.restore();

          loadedCount++;
          if (loadedCount === numPhotos) {
            // 3. Draw Branding & Date
            const footerY = canvasHeight - footerHeight + 35;

            ctx.textAlign = 'center';
            ctx.fillStyle = currentTheme.text;
            ctx.font = 'bold 28px sans-serif';
            ctx.fillText('PicPod', canvasWidth / 2, footerY);

            ctx.fillStyle = currentTheme.subtext;
            ctx.font = '500 14px sans-serif';
            const dateStr = new Date().toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            ctx.fillText(dateStr, canvasWidth / 2, footerY + 24);

            if (onCanvasGenerated) {
              onCanvasGenerated(canvas.toDataURL('image/png'));
            }
          }
        };
      });
    };
  }, [photos, theme, filter, onCanvasGenerated]);

  return (
    <canvas
      ref={canvasRef}
      className="rounded-xl shadow-2xl max-w-full max-h-[50vh] w-auto h-auto object-contain border border-slate-800"
    />
  );
}