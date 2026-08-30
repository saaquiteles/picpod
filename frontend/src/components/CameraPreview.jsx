import React, { useEffect } from 'react';

export const CameraPreview = ({ videoRef, isCameraReady, error, onStart, onStop }) => {
  useEffect(() => {
    onStart(); // Turn on camera when component mounts
    return () => onStop(); // Cleanup/turn off camera when component unmounts
  }, [onStart, onStop]);

  return (
    <div className="relative w-full max-w-2xl bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-800 aspect-video flex items-center justify-center">
      {error && (
        <div className="p-6 text-center text-red-400 bg-slate-900/90 max-w-md rounded-xl">
          <p className="font-semibold text-lg mb-2">Camera Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {!isCameraReady && !error && (
        <div className="text-slate-400 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium">Initializing Camera...</p>
        </div>
      )}

      {/* Modern mirrored webcam feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover transform -scale-x-100 ${
          isCameraReady ? 'block' : 'hidden'
        }`}
      />
    </div>
  );
};