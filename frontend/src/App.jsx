import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import {
  Camera,
  CircleHelp,
  Volume2,
  VolumeX,
  FlipHorizontal2,
  Download,
  Sparkles,
  LayoutGrid,
  GalleryVertical,
  Check,
  X,
  Heart,
  Images,
  RotateCcw,
  Timer,
  Palette,
  Smile,
} from 'lucide-react'
import { preferencesReducer, readPreferences, savePreferences } from './preferences'
import { useCamera } from './hooks/useCamera'
import { useCountdown } from './hooks/useCountdown'
import { CameraPreview } from './components/CameraPreview'
import { PhotoStripCanvas } from './components/PhotoStripCanvas'
import { filters, themes, stickerPresets } from './presets'
import sample from './assets/filter-sample.jpg'
import './App.css'

const slots = [0, 1, 2, 3]

function shutter() {
  try {
    const audio = new AudioContext()
    const tone = audio.createOscillator()
    const gain = audio.createGain()
    tone.frequency.value = 800
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.15)
    tone.connect(gain).connect(audio.destination)
    tone.onended = () => audio.close()
    tone.start()
    tone.stop(audio.currentTime + 0.15)
  } catch {
    // Capture still works when audio is unavailable.
  }
}

export default function App() {
  const camera = useCamera()
  const timer = useCountdown()
  const [photos, setPhotos] = useState([])
  const [active, setActive] = useState(false)
  const [flash, setFlash] = useState(false)
  const [preferences, updatePreferences] = useReducer(preferencesReducer, undefined, readPreferences)
  const { sound, mirror, layout } = preferences
  useEffect(() => savePreferences(preferences), [preferences])
  const [ready, setReady] = useState(false)
  const [message, setMessage] = useState('')
  const [options, setOptions] = useState({
    theme: 'Classic',
    filter: 'none',
    layout,
    caption: '',
    border: 'Solid',
    date: '',
  })
  const [stickers, setStickers] = useState([])
  const editor = useRef(null)
  const canvas = useRef(null)
  const help = useRef(null)
  const tray = useRef(null)
  const nextId = useRef(0)
  const complete = photos.length === 4
  const live = camera.status === 'live'
  function edit(change) {
    if (change.layout) updatePreferences({ layout: change.layout })
    setOptions((current) => ({ ...current, ...change }))
  }

  const finish = useCallback(() => {
    setReady(true)
    if (window.matchMedia('(max-width: 800px)').matches) {
      editor.current?.scrollIntoView({ block: 'start' })
    }
  }, [])

  function stop() {
    timer.cancel()
    camera.stopCamera()
    if (active && !complete) setPhotos([])
  }

  async function start() {
    if (!live || active) return
    setActive(true)
    setMessage('')
    setPhotos([])
    setStickers([])
    setReady(false)
    edit({
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    })
    try {
      for (const index of slots) {
        if (!(await timer.startCountdown())) return
        const frame = camera.capturePhoto(mirror)
        if (!frame) throw new Error('Missing camera frame')
        setPhotos((current) => [...current, frame])
        if (sound) shutter()
        setFlash(true)
        if (!(await timer.wait(150))) return
        setFlash(false)
        if (index < 3 && !(await timer.wait(650))) return
      }
    } catch {
      setMessage('Capture interrupted. Check the camera and start again.')
      setPhotos([])
    } finally {
      setActive(false)
      setFlash(false)
    }
  }

  function addSticker(emoji) {
    const id = ++nextId.current
    setStickers((items) => [...items, { id, emoji, x: 0.35, y: 0.35, scale: 0.24 }])
    tray.current.close()
  }

  function update(id, change) {
    setStickers((items) =>
      change
        ? items.map((item) => (item.id === id ? { ...item, ...change } : item))
        : items.filter((item) => item.id !== id),
    )
  }

  function download() {
    const output = document.createElement('canvas')
    output.width = canvas.current.width
    output.height = canvas.current.height
    const context = output.getContext('2d')
    context.drawImage(canvas.current, 0, 0)
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    for (const sticker of stickers) {
      const side = sticker.scale * output.width
      context.font = side * 0.76 + 'px sans-serif'
      context.fillText(
        sticker.emoji,
        sticker.x * output.width + side / 2,
        sticker.y * output.height + side / 2,
      )
    }
    const link = document.createElement('a')
    link.href = output.toDataURL('image/png')
    link.download = 'picpod-' + options.layout + '-' + Date.now() + '.png'
    link.click()
  }

  return (
    <>
      <header>
        <div className="nav">
          <div className="brand">
            <img src="/picpod.png" alt="" width="48" height="48" />
            <span>Pic<span className="pod">Pod</span></span>
          </div>
          <div className="actions">
            <button
              aria-label="Shutter sound"
              title="Shutter sound"
              aria-pressed={sound}
              disabled={active}
              onClick={() => updatePreferences({ sound: !sound })}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
            <button onClick={() => help.current.showModal()}>
              <CircleHelp />
              How it works
            </button>
          </div>
        </div>
      </header>
      <main>
        <div className="booth">
          <CameraPreview
            camera={camera}
            stop={stop}
            mirror={mirror}
            filter={options.filter}
            countdown={timer.countdown}
            count={photos.length}
            flash={flash}
          />
          <section className="filters">
            <div className="row">
              <h2>
                <Sparkles />
                Filters
              </h2>
              <button
                className="mirror"
                aria-pressed={mirror}
                disabled={active}
                onClick={() => updatePreferences({ mirror: !mirror })}
              >
                <FlipHorizontal2 size={17} />
                Mirror <span className="toggle" />
              </button>
            </div>
            <div className="samples">
              {filters.map(([name, filter]) => (
                <button
                  key={name}
                  aria-pressed={options.filter === filter}
                  onClick={() => edit({ filter })}
                >
                  <img alt="" src={sample} style={{ filter }} />
                  {name}
                </button>
              ))}
            </div>
          </section>
          <button className="primary" onClick={start} disabled={!live || active}>
            {complete ? <RotateCcw /> : <Camera />}
            {active ? 'Taking photos…' : complete ? 'Start new session' : 'Start photo session'}
          </button>
          {message && <p role="alert">{message}</p>}
          <div className="details">
            <Images />4 photos <span>·</span>
            <Timer />
            3s countdown
          </div>
        </div>

        <aside ref={editor}>
          <div className="row">
            <h2>
              <Images />
              Your strip
            </h2>
            <div className="layouts">
              {['strip', 'grid'].map((layout) => (
                <button
                  key={layout}
                  title={layout}
                  aria-label={layout + ' layout'}
                  aria-pressed={options.layout === layout}
                  onClick={() => edit({ layout })}
                >
                  {layout === 'strip' ? <GalleryVertical /> : <LayoutGrid />}
                </button>
              ))}
            </div>
          </div>
          <div className={'paper-area ' + (complete ? 'finished' : '')}>
            {complete ? (
              <PhotoStripCanvas
                canvasRef={canvas}
                photos={photos}
                options={options}
                stickers={stickers}
                update={update}
                onReady={finish}
              />
            ) : (
              <>
                <Sparkles className="doodle stars" />
                <Heart className="doodle heart" />
                <div
                  className={'paper ' + options.layout}
                  style={{ background: themes[options.theme][0], color: themes[options.theme][1] }}
                >
                  {slots.map((index) => (
                    <div key={index}>
                      {photos[index] ? (
                        <img
                          src={photos[index]}
                          style={{ filter: options.filter }}
                          alt={'Shot ' + (index + 1)}
                        />
                      ) : (
                        index + 1
                      )}
                    </div>
                  ))}
                  <strong>PicPod</strong>
                </div>
              </>
            )}
          </div>
          <div className="colors" aria-label="Strip color">
            {Object.keys(themes).map((theme) => (
              <button
                key={theme}
                title={theme}
                aria-label={theme}
                aria-pressed={theme === options.theme}
                onClick={() => edit({ theme })}
                style={{ background: themes[theme][0], color: themes[theme][1] }}
              >
                {theme === options.theme && <Check size={16} />}
              </button>
            ))}
          </div>
          {complete && (
            <div className="edit">
              <input
                aria-label="Caption"
                placeholder="Add a caption"
                maxLength={25}
                value={options.caption}
                onChange={(event) => edit({ caption: event.target.value })}
              />
              <div className="row">
                <label>
                  <Palette size={16} /> Border
                  <select
                    value={options.border}
                    onChange={(event) => edit({ border: event.target.value })}
                  >
                    <option>Solid</option>
                    <option>Double</option>
                    <option>None</option>
                  </select>
                </label>
                <button onClick={() => tray.current.showModal()}>
                  <Smile size={17} />
                  Stickers
                </button>
              </div>
              <button className="primary" disabled={!ready} onClick={download}>
                <Download />
                Download PNG
              </button>
            </div>
          )}
        </aside>
      </main>
      <dialog ref={help} aria-label="How it works">
        <div className="row">
          <h2>How it works</h2>
          <button aria-label="Close" onClick={() => help.current.close()}>
            <X />
          </button>
        </div>
        <ol>
          <li>Turn on your camera and allow access. Your photos stay in this browser.</li>
          <li>
            Choose a filter and set Mirror. Start a session and pose for four photos, each with a
            three-second countdown.
          </li>
          <li>
            Pick a strip or grid, choose a color and add a caption or stickers. Drag stickers to
            move and resize them.
          </li>
          <li>Download your PNG before starting another session.</li>
        </ol>
      </dialog>
      <dialog ref={tray} aria-label="Stickers">
        <div className="row">
          <h2>Stickers</h2>
          <button aria-label="Close" onClick={() => tray.current.close()}>
            <X />
          </button>
        </div>
        {stickers.length > 0 && <button onClick={() => setStickers([])}>Clear all stickers</button>}
        {stickerPresets.map((group) => (
          <section key={group.category}>
            <h3>{group.category}</h3>
            <div className="emoji">
              {group.items.map((item) => (
                <button key={item} onClick={() => addSticker(item)}>
                  {item}
                </button>
              ))}
            </div>
          </section>
        ))}
      </dialog>
    </>
  )
}
