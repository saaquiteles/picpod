import { useEffect, useRef } from 'react';

export function PhotoStripCanvas({ photos, theme = 'dark', onCanvasGenerated }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!photos || photos.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Layout configuration
    const padding = 24;
    const photoWidth = 400; // Fixed width for strip resolution
    const gap = 16;
    const footerHeight = 100;
    const numPhotos = photos.length;

    // Load first image to dynamically detect camera aspect ratio
    const sampleImg = new Image();
    sampleImg.src = photos[0];
    sampleImg.onload = () => {
      // Calculate height matching native camera ratio (e.g., 16:9 or 4:3)
      const nativeAspect = sampleImg.width / sampleImg.height;
      const photoHeight = Math.round(photoWidth / nativeAspect);

      // Total Canvas Dimensions
      const canvasWidth = photoWidth + padding * 2;
      const canvasHeight = padding + numPhotos * photoHeight + (numPhotos - 1) * gap + footerHeight;

      canvas.width = canvasWidth;
      canvas.height = canvasHeight;

      // Theme Colors
      const themes = {
        dark: { bg: '#0f172a', text: '#818cf8', subtext: '#94a3b8' },
        classic: { bg: '#ffffff', text: '#0f172a', subtext: '#64748b' },
        retro: { bg: '#fef3c7', text: '#b45309', subtext: '#d97706' },
      };

      const currentTheme = themes[theme] || themes.dark;

      // 1. Draw Background
      ctx.fillStyle = currentTheme.bg;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // 2. Render Photos with exact camera aspect ratio
      let loadedCount = 0;

      photos.forEach((photoSrc, index) => {
        const img = new Image();
        img.src = photoSrc;
        img.onload = () => {
          const x = padding;
          const y = padding + index * (photoHeight + gap);

          // Draw complete frame with zero cropping
          ctx.drawImage(img, 0, 0, img.width, img.height, x, y, photoWidth, photoHeight);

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
  }, [photos, theme, onCanvasGenerated]);

  return (
    <canvas
      ref={canvasRef}
      className="rounded-xl shadow-2xl max-w-full max-h-[50vh] w-auto h-auto object-contain border border-slate-800"
    />
  );
}