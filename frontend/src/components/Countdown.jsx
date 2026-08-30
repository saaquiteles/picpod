export const Countdown = ({ count }) => {
  if (count === null || count === 0) return null;

  return (
    <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-10 animate-fade-in">
      <span className="text-8xl font-black text-white drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)] animate-ping">
        {count}
      </span>
    </div>
  );
};