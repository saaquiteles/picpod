import { useState, useCallback, useEffect } from 'react';
import { useCamera } from './hooks/useCamera';
import { useCountdown } from './hooks/useCountdown';
import { CameraPreview } from './components/CameraPreview';
import { PhotoStripCanvas } from './components/PhotoStripCanvas';

const playSound = (freq = 440, type = 'sine', duration = 0.1) => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.log('Audio blocked:', e);
  }
};

export default function App() {
  const { videoRef, isCameraReady, error, startCamera, stopCamera, capturePhoto } = useCamera();
  const { countdown, startCountdown } = useCountdown(3);

  const [photos, setPhotos] = useState([]);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [stripDataUrl, setStripDataUrl] = useState(null);
  const [totalSessions, setTotalSessions] = useState(0);
  const [flash, setFlash] = useState(false);

  // Filter & Effects State
  const [selectedFilter, setSelectedFilter] = useState('normal');
  const [isMirrored, setIsMirrored] = useState(true);

  // Available Filter Presets
  const filters = [
    { id: 'normal', name: 'Normal', css: '' },
    { id: 'grayscale', name: 'B&W', css: 'grayscale' },
    { id: 'sepia', name: 'Sepia', css: 'sepia' },
    { id: 'vintage', name: 'Vintage', css: 'sepia-50 contrast-125 brightness-90' },
    { id: 'contrast', name: 'Vivid', css: 'contrast-150' },
    { id: 'warm', name: 'Warm Glow', css: 'sepia-30 saturate-150' },
    { id: 'cool', name: 'Cool Wave', css: 'hue-rotate-180 saturate-120' },
    { id: 'cyberpunk', name: 'Cyberpunk', css: 'hue-rotate-270 saturate-200' },
  ];

  const currentFilterObj = filters.find((f) => f.id === selectedFilter) || filters[0];

  useEffect(() => {
    fetch('http://localhost:8080/api/sessions/stats')
      .then((res) => res.json())
      .then((data) => {
        if (data.totalSessions !== undefined) {
          setTotalSessions(data.totalSessions);
        }
      })
      .catch((err) => console.log('Backend offline or unreachable for stats:', err));
  }, []);

  const handleStartSession = async () => {
    setIsSessionActive(true);
    setPhotos([]);
    setStripDataUrl(null);

    const sessionPhotos = [];
    const totalPhotos = 4;

    for (let i = 0; i < totalPhotos; i++) {
      await startCountdown();

      playSound(800, 'square', 0.15);
      setFlash(true);
      setTimeout(() => setFlash(false), 150);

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

    fetch('http://localhost:8080/api/sessions/log', { method: 'POST' })
      .then((res) => res.json())
      .then((data) => {
        if (data.totalSessions !== undefined) {
          setTotalSessions(data.totalSessions);
        }
      })
      .catch((err) => console.log('Could not log session to backend:', err));
  }, []);

  const handleDownloadStrip = () => {
    if (!stripDataUrl) return;
    const link = document.createElement('a');
    link.href = stripDataUrl;
    link.download = `picpod-strip-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center p-4 lg:p-6 gap-6 relative">
      {flash && (
        <div className="fixed inset-0 bg-white z-50 pointer-events-none transition-opacity duration-100 opacity-90" />
      )}

      <header className="text-center">
        <h1 className="text-3xl lg:text-4xl font-black text-indigo-400 tracking-wider">PicPod</h1>
        <p className="text-slate-400 text-xs lg:text-sm mt-0.5">Web-Based Photo Booth</p>
        {totalSessions > 0 && (
          <span className="inline-block mt-1.5 px-3 py-0.5 bg-slate-900 border border-slate-800 rounded-full text-xs text-indigo-300 font-semibold">
            📸 {totalSessions} total strip{totalSessions > 1 ? 's' : ''} generated
          </span>
        )}
      </header>

      <main className="flex flex-col lg:flex-row gap-6 items-stretch justify-center w-full max-w-5xl">
        {/* Left Column: Camera Feed & Filter Controls */}
        <div className="flex flex-col items-center gap-4 w-full lg:w-1/2">
          <CameraPreview
            videoRef={videoRef}
            isCameraReady={isCameraReady}
            error={error}
            countdown={countdown}
            filterClass={currentFilterObj.css}
            isMirrored={isMirrored}
            onStart={startCamera}
            onStop={stopCamera}
          />

          {/* Symmetrical Camera Effects & Filter Grid */}
          <div className="w-full max-w-md bg-slate-900 p-4 rounded-2xl border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">✨ Real-Time Filters</span>
              
              {/* Mirror Toggle */}
              <button
                onClick={() => setIsMirrored(!isMirrored)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isMirrored
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                🪞 Mirror Mode
              </button>
            </div>

            {/* Symmetrical 4x2 Filter Grid */}
            <div className="grid grid-cols-4 gap-2">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFilter(f.id)}
                  className={`py-2 px-1 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer ${
                    selectedFilter === f.id
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-md scale-105'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleStartSession}
            disabled={!isCameraReady || isSessionActive}
            className="w-full max-w-md py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-base font-bold rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            {isSessionActive ? 'Capturing Session...' : '🚀 Start 4-Photo Session'}
          </button>
        </div>

        {/* Right Column: Dynamic Photo Strip Preview */}
        <div className="flex flex-col items-center justify-between gap-4 w-full lg:w-1/2 bg-slate-900 p-5 rounded-2xl border border-slate-800 lg:sticky lg:top-6 self-start max-h-[85vh]">
          <div className="flex items-center justify-between w-full">
            <h2 className="text-lg font-bold text-slate-200">Your Photo Strip</h2>

            {photos.length === 4 && (
              <div className="flex gap-1.5">
                {['dark', 'classic', 'retro'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize border transition-all ${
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

          {photos.length === 4 ? (
            <div className="flex flex-col items-center gap-3 w-full overflow-hidden">
              <PhotoStripCanvas
                photos={photos}
                theme={theme}
                filter={selectedFilter}
                onCanvasGenerated={handleCanvasGenerated}
              />

              <button
                onClick={handleDownloadStrip}
                disabled={!stripDataUrl}
                className="w-full max-w-64 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white text-sm font-bold rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                📥 Download Photo Strip
              </button>
            </div>
          ) : (
            <div className="w-full max-w-64 h-80 bg-slate-950 rounded-xl border border-dashed border-slate-800 flex flex-col items-center justify-center gap-2 text-slate-600 my-auto">
              <span className="text-2xl">🎞️</span>
              <p className="text-xs font-medium">Complete a session to generate strip</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}