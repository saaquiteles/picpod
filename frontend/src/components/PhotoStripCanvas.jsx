import { useEffect, useRef } from 'react';

export function PhotoStripCanvas({
  photos,
  theme = 'dark',
  filter = 'normal',
  layout = 'strip', // 'strip' (1x4) or 'grid' (2x2)
  caption = '',
  borderStyle = 'solid', // 'solid', 'double', 'none'
  sticker = 'none', // 'none', 'hearts', 'stars', 'sparkles'
  onCanvasGenerated,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!photos || photos.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const padding = 24;
    const gap = 16;
    const footerHeight = 110;
    const numPhotos = photos.length;

    const sampleImg = new Image();
    sampleImg.src = photos[0];
    sampleImg.onload = () => {
      const nativeAspect = sampleImg.width / sampleImg.height;

      let canvasWidth = 0;
      let canvasHeight = 0;
      let photoWidth = 0;
      let photoHeight = 0;

      // 1. Calculate Canvas Dimensions based on Layout
      if (layout === 'grid') {
        photoWidth = 260;
        photoHeight = Math.round(photoWidth / nativeAspect);
        canvasWidth = photoWidth * 2 + gap + padding * 2;
        canvasHeight = photoHeight * 2 + gap + padding * 2 + footerHeight;
      } else {
        // Default 1x4 Vertical Strip
        photoWidth = 400;
        photoHeight = Math.round(photoWidth / nativeAspect);
        canvasWidth = photoWidth + padding * 2;
        canvasHeight = padding + numPhotos * photoHeight + (numPhotos - 1) * gap + footerHeight;
      }

      canvas.width = canvasWidth;
      canvas.height = canvasHeight;

      // Theme Colors
      const themes = {
        dark: { bg: '#0f172a', text: '#818cf8', subtext: '#94a3b8', border: '#334155' },
        classic: { bg: '#ffffff', text: '#0f172a', subtext: '#64748b', border: '#cbd5e1' },
        retro: { bg: '#fef3c7', text: '#b45309', subtext: '#d97706', border: '#fde68a' },
      };

      const currentTheme = themes[theme] || themes.dark;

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

      // 2. Draw Main Background
      ctx.fillStyle = currentTheme.bg;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // 3. Render Photos according to Layout & Border Style
      let loadedCount = 0;

      photos.forEach((photoSrc, index) => {
        const img = new Image();
        img.src = photoSrc;
        img.onload = () => {
          let x = padding;
          let y = padding;

          if (layout === 'grid') {
            const col = index % 2;
            const row = Math.floor(index / 2);
            x = padding + col * (photoWidth + gap);
            y = padding + row * (photoHeight + gap);
          } else {
            y = padding + index * (photoHeight + gap);
          }

          ctx.save();
          ctx.filter = filterStyles[filter] || 'none';
          ctx.drawImage(img, 0, 0, img.width, img.height, x, y, photoWidth, photoHeight);
          ctx.restore();

          // Apply Frame Borders
          if (borderStyle !== 'none') {
            ctx.strokeStyle = currentTheme.border;
            ctx.lineWidth = borderStyle === 'double' ? 6 : 3;
            ctx.strokeRect(x, y, photoWidth, photoHeight);
          }

          // Apply Sticker Overlay to Photos
          if (sticker !== 'none') {
            ctx.font = '24px sans-serif';
            const stickerIcon = sticker === 'hearts' ? '💖' : sticker === 'stars' ? '⭐' : '✨';
            ctx.fillText(stickerIcon, x + photoWidth - 30, y + 35);
          }

          loadedCount++;
          if (loadedCount === numPhotos) {
            // 4. Render Footer Text & Custom Caption
            const footerY = canvasHeight - footerHeight + 40;

            ctx.textAlign = 'center';
            ctx.fillStyle = currentTheme.text;
            ctx.font = 'bold 26px sans-serif';

            // Use Custom Caption if provided, otherwise default to "PicPod"
            const mainText = caption.trim().length > 0 ? caption : 'PicPod';
            ctx.fillText(mainText, canvasWidth / 2, footerY);

            ctx.fillStyle = currentTheme.subtext;
            ctx.font = '500 13px sans-serif';
            const dateStr = new Date().toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            ctx.fillText(`PicPod • ${dateStr}`, canvasWidth / 2, footerY + 24);

          // 5. Render Dynamic Interactive Stickers onto Export Canvas
          if (placedStickers && placedStickers.length > 0 && containerWidth && containerHeight) {
            placedStickers.forEach((stk) => {
              const scaleX = canvasWidth / containerWidth;
              const scaleY = canvasHeight / containerHeight;

              const canvasX = stk.x * scaleX;
              const canvasY = stk.y * scaleY;
              const fontSize = stk.height * scaleY * 0.7;

              ctx.save();
              ctx.font = `${fontSize}px sans-serif`;
              ctx.textBaseline = 'middle';
              ctx.textAlign = 'center';
              ctx.fillText(stk.emoji, canvasX + (stk.width * scaleX) / 2, canvasY + (stk.height * scaleY) / 2);
              ctx.restore();
            });
          }
          
          //6. Generate final image
          if (onCanvasGenerated) {
              onCanvasGenerated(canvas.toDataURL('image/png'));
            }
          }
        };
      });
    };
  }, [photos, theme, filter, layout, caption, borderStyle, sticker, onCanvasGenerated]);

  return (
    <canvas
      ref={canvasRef}
      className="rounded-xl shadow-2xl max-w-full max-h-[50vh] w-auto h-auto object-contain border border-slate-800"
    />
  );
}