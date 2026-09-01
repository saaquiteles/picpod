import { Rnd } from 'react-rnd';

export function InteractiveSticker({ sticker, boundsRef, onDelete, onUpdate }) {
  const fontSize = Math.max(16, Math.floor(sticker.height * 0.7));

  const handleDelete = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onDelete(sticker.id);
  };

  return (
    <Rnd
      bounds={boundsRef.current ? 'parent' : undefined}
      size={{ width: sticker.width, height: sticker.height }}
      position={{ x: sticker.x, y: sticker.y }}
      onDragStop={(e, d) => onUpdate(sticker.id, { x: d.x, y: d.y })}
      onResizeStop={(e, direction, ref, delta, position) => {
        onUpdate(sticker.id, {
          width: parseInt(ref.style.width, 10),
          height: parseInt(ref.style.height, 10),
          ...position,
        });
      }}
      lockAspectRatio={true}
      minWidth={24}
      minHeight={24}
      className="group absolute flex items-center justify-center border border-dashed border-indigo-400/60 hover:border-indigo-400 rounded-lg cursor-move select-none z-30"
    >
      <span
        className="pointer-events-none leading-none flex items-center justify-center w-full h-full"
        style={{ fontSize: `${fontSize}px` }}
      >
        {sticker.emoji}
      </span>

      {/* Delete button with event propagation stops */}
      <button
        type="button"
        onClick={handleDelete}
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="absolute -top-2 -right-2 bg-rose-600 hover:bg-rose-500 text-white rounded-full w-5 h-5 text-[10px] font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-md z-40"
      >
        ✕
      </button>
    </Rnd>
  );
}