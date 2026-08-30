import React, { useState } from 'react';
import { useCamera } from './hooks/useCamera';
import { CameraPreview } from './components/CameraPreview';

export default function App() {
  const { videoRef, isCameraReady, error, startCamera, stopCamera, capturePhoto } = useCamera();
  const [capturedImage, setCapturedImage] = useState(null);

  const handleTakeSnap = () => {
    const photoDataUrl = capturePhoto();
    if (photoDataUrl) {
      setCapturedImage(photoDataUrl);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center p-8 gap-8">
      <header className="text-center">
        <h1 className="text-4xl font-black text-indigo-400 tracking-wider">PicPod</h1>
        <p className="text-slate-400 text-sm mt-1">Web-Based Photo Booth</p>
      </header>

      <main className="flex flex-col md:flex-row gap-8 items-center justify-center w-full max-w-6xl">
        {/* Left Column: Live Camera Feed */}
        <div className="flex flex-col items-center gap-4 w-full md:w-1/2">
          <CameraPreview
            videoRef={videoRef}
            isCameraReady={isCameraReady}
            error={error}
            onStart={startCamera}
            onStop={stopCamera}
          />
          <button
            onClick={handleTakeSnap}
            disabled={!isCameraReady}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95"
          >
            📸 Capture Test Frame
          </button>
        </div>

        {/* Right Column: Frame Preview */}
        <div className="flex flex-col items-center gap-4 w-full md:w-1/2">
          <h2 className="text-xl font-bold text-slate-300">Captured Snapshot</h2>
          <div className="w-full max-w-md aspect-video bg-slate-900 rounded-2xl border-2 border-dashed border-slate-800 flex items-center justify-center overflow-hidden">
            {capturedImage ? (
              <img src={capturedImage} alt="Captured preview" className="w-full h-full object-cover" />
            ) : (
              <p className="text-slate-600 text-sm">No photo taken yet</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}