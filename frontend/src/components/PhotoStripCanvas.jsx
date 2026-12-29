import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { themes } from '../presets'
import { InteractiveSticker } from './InteractiveSticker'

function drawStrip(images, { layout, theme, caption, border, filter, date }) {
  const grid = layout === 'grid'
  const width = grid ? 260 : 400
  const height = Math.round((width * images[0].height) / images[0].width)
  const canvas = document.createElement('canvas')
  canvas.width = grid ? 584 : 448
  canvas.height = grid ? height * 2 + 174 : height * 4 + 182
  const ctx = canvas.getContext('2d')
  const [background, ink, muted, frame] = themes[theme]
  ctx.fillStyle = background
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  images.forEach((image, index) => {
    const x = 24 + (grid ? index % 2 : 0) * (width + 16)
    const y = 24 + (grid ? Math.floor(index / 2) : index) * (height + 16)
    ctx.save()
    ctx.filter = filter
    ctx.drawImage(image, x, y, width, height)
    ctx.restore()
    if (border !== 'None') {
      ctx.lineWidth = 3
      ctx.strokeStyle = frame
      ctx.strokeRect(x, y, width, height)
      if (border === 'Double') ctx.strokeRect(x + 6, y + 6, width - 12, height - 12)
    }
  })
  ctx.textAlign = 'center'
  ctx.font = '900 32px "Nunito Variable", sans-serif'
  ctx.fillStyle = ink
  ctx.fillText(caption.trim() || 'PicPod', canvas.width / 2, canvas.height - 58, canvas.width - 36)
  ctx.font = '16px sans-serif'
  ctx.fillStyle = muted
  ctx.fillText(date, canvas.width / 2, canvas.height - 28)
  return canvas
}

export function PhotoStripCanvas({ photos, options, stickers, update, onReady, canvasRef }) {
  const [frames, setFrames] = useState(null)
  const [failed, setFailed] = useState(false)
  const container = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    let current = true
    Promise.all(
      photos.map(async (src) => {
        const image = new Image()
        image.src = src
        await image.decode()
        return image
      }),
    )
      .then((images) => {
        if (current) setFrames(images)
      })
      .catch(() => {
        if (current) setFailed(true)
      })
    return () => {
      current = false
    }
  }, [photos])

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect))
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!frames) return
    const result = drawStrip(frames, options)
    const canvas = canvasRef.current
    canvas.width = result.width
    canvas.height = result.height
    canvas.getContext('2d').drawImage(result, 0, 0)
  }, [frames, options, canvasRef])

  useEffect(() => {
    if (frames) onReady()
  }, [frames, onReady])

  return (
    <div ref={container} className="art">
      {failed && <p role="alert">Couldn’t load a frame. Start a new session.</p>}
      <canvas ref={canvasRef} aria-label="Your finished photo strip" />
      {size.width > 0 &&
        stickers.map((item) => (
          <InteractiveSticker key={item.id} item={item} size={size} update={update} />
        ))}
    </div>
  )
}
