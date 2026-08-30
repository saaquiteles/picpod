import { useState, useRef, useCallback } from 'react';

export const useCamera = () => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [error, setError] = useState(null);

  // Start the video stream from webcam
  const startCamera = useCallback(async () => {
    setError(null);
    try {
      // Request video access from browser
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: false,
      });

      streamRef.current = mediaStream;

      // Connect video element to live stream
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          setIsCameraReady(true);
        };
      }
    } catch (err) {
      console.error('Camera access error:', err);
      if (err.name === 'NotAllowedError') {
        setError('Camera permission denied. Please allow camera access in your browser settings.');
      } else {
        setError('Unable to access webcam. Please check your hardware.');
      }
      setIsCameraReady(false);
    }
  }, []);

  // Stop the stream tracks cleanly
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraReady(false);
  }, []);

  // Capture current video frame to base64 PNG using a hidden Canvas
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !isCameraReady) return null;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const context = canvas.getContext('2d');
    
    // Mirror the capture horizontally so it matches the mirrored preview
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Export captured image as base64 data URL
    return canvas.toDataURL('image/png');
  }, [isCameraReady]);

  return {
    videoRef,
    isCameraReady,
    error,
    startCamera,
    stopCamera,
    capturePhoto,
  };
};