import { useState } from 'react';
import { useCamera } from './hooks/useCamera';
import { useCountdown } from './hooks/useCountdown';
import { CameraPreview } from './components/CameraPreview';

export default function App() {
  const { videoRef, isCameraReady, error, startCamera, stopCamera, capturePhoto } = useCamera();
  const { countdown, startCountdown } = useCountdown(3);

  const [photos, setPhotos] = useState([]);
  const [isSessionActive, setIsSessionActive] = useState(false);

  const handleStartSession = async () => {
    setIsSessionActive(true);
    setPhotos([]);

    const sessionPhotos = [];
    const totalPhotos = 3;

    for (let i = 0; i < totalPhotos; i++) {
      await startCountdown();

      const photoDataUrl = capturePhoto();
      if (photoDataUrl) {
        sessionPhotos.push(photoDataUrl);
        setPhotos([...sessionPhotos]);
      }

      await new Promise((res) => setTimeout(res, 800));
    }

    setIsSessionActive(false);
  };

  const handleRetakeSingle = (indexToRetake) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== indexToRetake));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center p-8 gap-8">
      <header className="text-center">
        <h1 className="text-4xl font-black text-indigo-400 tracking-wider">PicPod</h1>
        <p className="text-slate-400 text-sm mt-1">Web-Based Photo Booth</p>
      </header>

      <main className="flex flex-col lg:flex-row gap-8 items-start justify-center w-full max-w-6xl">
        <div className="flex flex-col items-center gap-4 w-full lg:w-3/5">
          <CameraPreview
            videoRef={videoRef}
            isCameraReady={isCameraReady}
            error={error}
            countdown={countdown}
            onStart={startCamera}
            onStop={stopCamera}
          />

          <button
            onClick={handleStartSession}
            disabled={!isCameraReady || isSessionActive}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-lg font-bold rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            {isSessionActive ? 'Capturing Session...' : '🚀 Start 3-Photo Session'}
          </button>
        </div>

        <div className="flex flex-col gap-4 w-full lg:w-2/5 bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h2 className="text-xl font-bold text-slate-200">Captured Photos ({photos.length}/3)</h2>
          
          <div className="grid grid-cols-1 gap-4">
            {[0, 1, 2].map((slotIndex) => {
              const photo = photos[slotIndex];
              return (
                <div
                  key={slotIndex}
                  className="relative aspect-video bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center"
                >
                  {photo ? (
                    <>
                      <img src={photo} alt={`Slot ${slotIndex + 1}`} className="w-full h-full object-cover" />
                      {!isSessionActive && (
                        <button
                          onClick={() => handleRetakeSingle(slotIndex)}
                          className="absolute top-2 right-2 bg-red-600/80 hover:bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded-md transition-all"
                        >
                          Delete
                        </button>
                      )}
                    </>
                  ) : (
                    <p className="text-slate-600 text-xs font-medium">Slot #{slotIndex + 1} Empty</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}