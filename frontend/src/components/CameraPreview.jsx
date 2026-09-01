export function CameraPreview({ videoRef, isCameraReady, error, countdown, filterClass = '', isMirrored = true, onStart, onStop }) {
  return (
    <div className="relative w-full max-w-md aspect-4/3 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex items-center justify-center">
      {error ? (
        <div className="text-center p-6">
          <p className="text-rose-400 text-sm font-semibold mb-2">Camera Error</p>
          <p className="text-slate-400 text-xs mb-4">{error}</p>
          <button
            onClick={onStart}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
          >
            Retry Camera
          </button>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transition-all duration-300 ${isMirrored ? 'scale-x-[-1]' : ''} ${filterClass}`}
          />

          {!isCameraReady && (
            <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center gap-3">
              <p className="text-slate-400 text-sm font-medium">Camera is offline</p>
              <button
                onClick={onStart}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
              >
                Turn On Camera
              </button>
            </div>
          )}

          {/* Countdown Overlay */}
          {countdown !== null && (
            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-20">
              <span className="text-8xl font-black text-white drop-shadow-2xl animate-ping">
                {countdown}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}