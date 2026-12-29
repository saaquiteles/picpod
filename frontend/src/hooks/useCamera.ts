import { useCallback, useEffect, useRef, useState } from 'react'

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const request = useRef(0)
  const [status, setStatus] = useState<'off' | 'starting' | 'live'>('off')
  const [error, setError] = useState('')

  const stopCamera = useCallback(() => {
    request.current++
    stream.current?.getTracks().forEach((track) => track.stop())
    stream.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setStatus('off')
  }, [])

  useEffect(() => stopCamera, [stopCamera])

  async function startCamera() {
    const id = ++request.current
    setStatus('starting')
    setError('')
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: false,
      })
      if (id !== request.current) {
        media.getTracks().forEach((track) => track.stop())
        return
      }
      const video = videoRef.current
      if (!video) {
        media.getTracks().forEach(track => track.stop())
        return
      }
      stream.current = media
      media.getVideoTracks()[0].onended = () => {
        if (id === request.current) {
          stopCamera()
          setError('Camera disconnected. Reconnect it and try again.')
        }
      }
      video.srcObject = media
      await video.play()
      if (id === request.current) setStatus('live')
    } catch (error) {
      if (id !== request.current) return
      stopCamera()
      setError(
        error instanceof DOMException && error.name === 'NotAllowedError'
          ? 'Allow camera access in your browser settings, then retry.'
          : 'Check your camera and open PicPod on HTTPS or localhost.',
      )
    }
  }

  function capturePhoto(mirror: boolean) {
    const video = videoRef.current
    if (!video?.videoWidth || video.readyState < 2 || !stream.current?.active) return null
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext('2d')
    if (!context) return null
    if (mirror) {
      context.translate(canvas.width, 0)
      context.scale(-1, 1)
    }
    context.drawImage(video, 0, 0)
    return canvas.toDataURL('image/png')
  }

  return { videoRef, status, error, startCamera, stopCamera, capturePhoto }
}
