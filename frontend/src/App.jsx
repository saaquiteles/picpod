import { useState, useCallback } from 'react';
import { useCamera } from './hooks/useCamera';
import { useCountdown } from './hooks/useCountdown';
import { CameraPreview } from './components/CameraPreview';
import { PhotoStripCanvas } from './components/PhotoStripCanvas';

export default function App() {
  const { videoRef, isCameraReady, error, startCamera, stopCamera, capturePhoto } = useCamera();
  const { countdown, startCountdown } = useCountdown(3);

  const [photos, setPhotos] = useState([]);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [stripDataUrl, setStripDataUrl] = useState(null);

  // Inside App.jsx
const [uploadStatus, setUploadStatus] = useState(null);
const [isUploading, setIsUploading] = useState(false);

const handleUploadToServer = async () => {
  if (!stripDataUrl) return;

  setIsUploading(true);
  setUploadStatus(null);

  try {
    // 1. Convert base64 dataUrl to Blob file object
    const response = await fetch(stripDataUrl);
    const blob = await response.blob();
    const file = new File([blob], `strip-${Date.now()}.png`, { type: 'image/png' });

    // 2. Wrap file in FormData
    const formData = new FormData();
    formData.append('file', file);

    // 3. POST to Spring Boot API
    const apiResponse = await fetch('http://localhost:8080/api/photos/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await apiResponse.json();

    if (apiResponse.ok) {
      setUploadStatus(`Saved to server! URL: ${data.fileUrl}`);
    } else {
      setUploadStatus(`Upload failed: ${data.error}`);
    }
  } catch (err) {
    console.error('Upload error:', err);
    setUploadStatus('Upload failed. Ensure backend server is running.');
  } finally {
    setIsUploading(false);
  }
};

  const handleStartSession = async () => {
    setIsSessionActive(true);
    setPhotos([]);
    setStripDataUrl(null);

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

  const handleCanvasGenerated = useCallback((dataUrl) => {
    setStripDataUrl(dataUrl);
  }, []);

  const handleDownloadStrip = () => {
    if (!stripDataUrl) return;
    const link = document.createElement('a');
    link.href = stripDataUrl;
    link.download = `picpod-strip-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center p-8 gap-8">
      <header className="text-center">
        <h1 className="text-4xl font-black text-indigo-400 tracking-wider">PicPod</h1>
        <p className="text-slate-400 text-sm mt-1">Web-Based Photo Booth</p>
      </header>

      <main className="flex flex-col lg:flex-row gap-8 items-start justify-center w-full max-w-6xl">
        {/* Left Column: Camera Feed */}
        <div className="flex flex-col items-center gap-4 w-full lg:w-1/2">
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

        {/* Right Column: Dynamic Photo Strip Preview */}
        <div className="flex flex-col items-center gap-6 w-full lg:w-1/2 bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between w-full">
            <h2 className="text-xl font-bold text-slate-200">Your Photo Strip</h2>

            {/* Theme Selector */}
            {photos.length === 3 && (
              <div className="flex gap-2">
                {['dark', 'classic', 'retro'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize border transition-all ${
                      theme === t
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {photos.length === 3 ? (
            <div className="flex flex-col items-center gap-4 w-full">
              <PhotoStripCanvas
                photos={photos}
                theme={theme}
                onCanvasGenerated={handleCanvasGenerated}
              />
              
              <button
                onClick={handleDownloadStrip}
                disabled={!stripDataUrl}
                className="w-full max-w-75 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                📥 Download Photo Strip
              </button>

              <button
                onClick={handleUploadToServer}
                disabled={!stripDataUrl || isUploading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                {isUploading ? 'Uploading...' : '☁️ Save to Server Cloud'}
              </button>

              {uploadStatus && (
                <p className="text-xs text-center text-slate-400 mt-1 break-all bg-slate-950 p-2 rounded-lg border border-slate-800">
                  {uploadStatus}
                </p>
              )}
            </div>
          ) : (
            <div className="w-full max-w-75 h-125 bg-slate-950 rounded-xl border border-dashed border-slate-800 flex flex-col items-center justify-center gap-2 text-slate-600">
              <span className="text-3xl">🎞️</span>
              <p className="text-xs font-medium">Complete a session to generate strip</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}