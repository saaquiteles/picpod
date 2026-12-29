import { Rnd } from 'react-rnd'
import { X } from 'lucide-react'

export function InteractiveSticker({ item, size, update }) {
  const side = item.scale * size.width
  const position = { x: item.x * size.width, y: item.y * size.height }
  function move(x, y, width = side) {
    update(item.id, {
      x: Math.max(0, Math.min(x, size.width - width)) / size.width,
      y: Math.max(0, Math.min(y, size.height - width)) / size.height,
      scale: width / size.width,
    })
  }
  function keyDown(event) {
    const shifts = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }
    const delta = shifts[event.key]
    if (!delta) return
    event.preventDefault()
    move(position.x + delta[0], position.y + delta[1])
  }
  return (
    <Rnd
      bounds="parent"
      className="sticker"
      position={position}
      size={{ width: side, height: side }}
      lockAspectRatio
      minWidth={22}
      maxWidth={size.width * 0.65}
      cancel="button"
      onDragStop={(_, point) => move(point.x, point.y)}
      onResizeStop={(_, direction, element, delta, point) =>
        move(point.x, point.y, element.offsetWidth)
      }
    >
      <span
        style={{ fontSize: side * 0.76 }}
        tabIndex={0}
        onKeyDown={keyDown}
        aria-label="Move sticker with arrow keys"
      >
        {item.emoji}
      </span>
      <button type="button" aria-label="Remove sticker" onClick={() => update(item.id, null)}>
        <X size={14} aria-hidden="true" />
      </button>
    </Rnd>
  )
}
