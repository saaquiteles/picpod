import { motion, useReducedMotion } from 'motion/react'
import { Camera, Power, Sparkle } from 'lucide-react'

export function CameraPreview({
  camera: { status, videoRef, error, startCamera },
  countdown,
  mirror,
  filter,
  count,
  flash,
  stop,
}) {
  const reduceMotion = useReducedMotion()
  const live = status === 'live'
  const starting = status === 'starting'
  return (
    <section className="viewfinder" aria-label="Camera preview">
      <video
        ref={videoRef}
        muted
        playsInline
        autoPlay
        hidden={!live}
        style={{ filter, transform: mirror ? 'scaleX(-1)' : 'none' }}
      />
      <div className="status">
        <i className={live ? 'live' : ''} />
        {live ? 'Live' : starting ? 'Connecting' : 'Camera off'}
      </div>
      {(live || starting) && (
        <button className="stop" onClick={stop} aria-label="Turn off camera">
          <Power size={18} />
        </button>
      )}
      {!live && (
        <div className="welcome">
          <div className="mascot" aria-hidden="true">
            <Sparkle className="shine" fill="currentColor" />
            <div className="camera-body">
              <i />
              <b />
            </div>
            <Sparkle className="shine small" fill="currentColor" />
          </div>
          <h1>
            {error
              ? 'Camera unavailable'
              : starting
                ? 'Allow camera access'
                : 'Ready for your close-up?'}
          </h1>
          <p>
            {error ||
              (starting
                ? 'Check your browser’s permission prompt.'
                : 'Turn on your camera to get started.')}
          </p>
          {starting ? (
            <button className="enable" onClick={stop}>
              Cancel
            </button>
          ) : (
            <button className="enable" onClick={startCamera}>
              <Camera size={20} />
              {error ? 'Retry camera' : 'Turn on camera'}
            </button>
          )}
        </div>
      )}
      {live && countdown && (
        <motion.div
          key={countdown}
          className="countdown"
          role="status"
          initial={reduceMotion ? false : { opacity: 0.65, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18 }}
        >
          {countdown}
        </motion.div>
      )}
      {flash && <div className="flash" />}
      <div className="progress" aria-label={count + ' of 4 photos taken'}>
        {[0, 1, 2, 3].map((index) => (
          <i key={index} className={index < count ? 'taken' : ''} />
        ))}
      </div>
      <div className="corners" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    </section>
  )
}
