import { useEffect, useRef } from 'react';

export const PhotoStripCanvas = ({ photos, theme = 'dark', onCanvasGenerated }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (photos.length !== 3) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Layout configuration (in pixels)
    const stripWidth = 600;
    const padding = 30;
    const photoWidth = stripWidth - padding * 2; // 540px
    const photoHeight = 360; // 3:2 ratio preview
    const footerHeight = 120;

    // Total strip height = top/bottom padding + 3 photos + gaps between photos + footer
    const photoGap = 20;
    const stripHeight = padding * 2 + photoHeight * 3 + photoGap * 2 + footerHeight;

    canvas.width = stripWidth;
    canvas.height = stripHeight;

    // Apply color themes
    const themes = {
      dark: { bg: '#0f172a', text: '#f8fafc', accent: '#6366f1' },
      classic: { bg: '#ffffff', text: '#0f172a', accent: '#334155' },
      retro: { bg: '#fef3c7', text: '#78350f', accent: '#d97706' },
    };

    const currentTheme = themes[theme] || themes.dark;

    // 1. Draw Background
    ctx.fillStyle = currentTheme.bg;
    ctx.fillRect(0, 0, stripWidth, stripHeight);

    // 2. Load and draw photos asynchronously
    const loadImagePromises = photos.map((src) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.src = src;
      });
    });

    Promise.all(loadImagePromises).then((images) => {
      images.forEach((img, index) => {
        const yPos = padding + index * (photoHeight + photoGap);

        // Draw photo frame/border
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(padding - 4, yPos - 4, photoWidth + 8, photoHeight + 8);

        // Draw photo
        ctx.drawImage(img, padding, yPos, photoWidth, photoHeight);
      });

      // 3. Draw Footer Branding & Date Stamp
      const footerY = stripHeight - footerHeight + 20;

      // Brand Title
      ctx.fillStyle = currentTheme.accent;
      ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PicPod', stripWidth / 2, footerY + 30);

      // Date Stamp
      const dateString = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

      ctx.fillStyle = currentTheme.text;
      ctx.font = '500 18px sans-serif';
      ctx.fillText(dateString, stripWidth / 2, footerY + 65);

      // Notify parent component with generated strip image URL
      if (onCanvasGenerated) {
        onCanvasGenerated(canvas.toDataURL('image/png'));
      }
    });
  }, [photos, theme, onCanvasGenerated]);

  return (
    <div className="flex flex-col items-center gap-4">
      <canvas ref={canvasRef} className="rounded-lg shadow-2xl max-w-75 h-auto border border-slate-800" />
    </div>
  );
};