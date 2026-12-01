import { clamp, stageAt } from './content'
import { attachRotation } from './rotation'
import type { DirectVeneerAnimationProps, SceneStatus } from './types'
import type { createDentalRenderer } from './renderer'

type Renderer = ReturnType<typeof createDentalRenderer>
type Host = {
  root: HTMLElement; panel: HTMLElement; canvas: HTMLCanvasElement
  read: () => DirectVeneerAnimationProps
  progressChanged: (value: number) => void; stage: (value: number) => void; status: (value: SceneStatus) => void
  playing: (value: boolean) => void; endCompare: () => void
}
export function attachTimeline(host: Host) {
  const { root, panel, canvas, read } = host
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const narrow = window.matchMedia('(max-width: 700px)')
  const reduced = () => read().reducedMotion === 'always' || (read().reducedMotion !== 'never' && motion.matches)
  const mode = read().mode ?? (read().progress === undefined ? 'scroll' : 'controlled')
  let target = mode === 'manual' ? 0 : clamp(read().progress ?? 0)
  let progress = target
  let stage = -1
  let playing = false
  let active = false
  let destroyed = false
  let init = 0
  let pending: AbortController | undefined
  let loading = false
  let failed = false
  let renderer: Renderer | undefined
  let rotation = 0
  let frame = 0
  let stamp = 0
  let compare: number | null = null
  let dirty = true
  let width = 0, height = 0
  let trackTop = 0, trackDistance = 1, drivenScroll = NaN
  let lastEncoded = ''
  let autoStart = mode === 'autoplay'
  const visible = () => active && !document.hidden && !destroyed
  let stickyTop = 0
  let pinned = false
  let manualAtY: number | null = null
  const measureTrack = () => {
    const sectionTop = root.getBoundingClientRect().top + window.scrollY
    trackTop = sectionTop - (pinned ? stickyTop : window.innerHeight * 0.48)
    trackDistance = Math.max(1, pinned ? root.offsetHeight - panel.offsetHeight : root.offsetHeight)
  }
  function mark() {
    const encoded = progress.toFixed(4)
    if (encoded === lastEncoded) return
    lastEncoded = encoded
    root.dataset.progress = encoded
    const next = stageAt(progress)
    if (stage !== next) { stage = next; host.stage(stage) }
    host.progressChanged(progress)
  }
  function pause() {
    autoStart = false
    if (!playing) return
    playing = false
    host.playing(false)
  }
  function stopFrame() {
    cancelAnimationFrame(frame)
    frame = 0
    stamp = 0
  }
  function schedule() {
    if (!frame && visible()) frame = requestAnimationFrame(tick)
  }
  function tick(time: number) {
    frame = 0
    if (!visible()) return
    const dt = stamp ? Math.min((time - stamp) / 1000, 0.1) : 1 / 60
    stamp = time
    if (playing) {
      const o = read()
      const rate = Math.max(0.01, o.speed ?? 1) / Math.max(1, o.duration ?? 17.5)
      target = clamp(target + dt * rate)
      if (mode === 'scroll' && pinned) {
        drivenScroll = Math.round(trackTop + trackDistance * target)
        window.scrollTo({ top: drivenScroll, behavior: 'instant' })
      }
      if (target === 1) pause()
    }
    const before = progress
    if (mode === 'manual' || mode === 'controlled' || playing || reduced() || Math.abs(target - progress) < 0.00035) progress = target
    else progress += (target - progress) * (1 - Math.exp(-13 * dt))
    if (dirty || before !== progress) {
      mark()
      if (renderer && width && height) {
        try {
          renderer.render(progress, compare)
        } catch { failure() }
      }
      dirty = false
    }
    if (playing || progress !== target) schedule()
    else stamp = 0
  }
  function sought(value: number, notify: boolean) {
    if (mode === 'manual') return
    const p = clamp(value)
    if (compare !== null) { compare = null; host.endCompare() }
    pause()
    if (notify && mode === 'controlled') { read().onSeek?.(p); return }
    target = p
    measureTrack()
    if (mode === 'scroll') {
      if (pinned) window.scrollTo({ top: trackTop + trackDistance * p, behavior: 'instant' })
      else manualAtY = window.scrollY
    }
    dirty = true
    schedule()
  }
  function play() {
    if (read().disabled || mode === 'controlled') return
    if (reduced() || failed) {
      if (mode === 'manual') {
        target = progress = target >= .999 ? 0 : 1
        mark()
      }
      return
    }
    if (mode === 'manual' && !renderer) return
    if (compare !== null) { compare = null; host.endCompare() }
    if (target >= 0.999) { target = 0; progress = 0 }
    if (mode === 'scroll') {
      measureTrack()
      if (!pinned) manualAtY = window.scrollY
    }
    playing = true
    host.playing(true)
    stamp = 0
    schedule()
  }
  function onScroll() {
    if (mode !== 'scroll') return
    // On touch layouts playback and chapter selection control only the model.
    // Keep that choice across resize/visibility callbacks until the page actually moves.
    if (!pinned && manualAtY !== null) {
      if (Math.abs(window.scrollY - manualAtY) < 1) return
      manualAtY = null
    }
    if (playing) {
      if (pinned && (!Number.isFinite(drivenScroll) || Math.abs(window.scrollY - drivenScroll) <= 1)) return
      pause()
    }
    if (!active && !playing) return
    measureTrack()
    target = clamp((window.scrollY - trackTop) / trackDistance)
    schedule()
  }
  function interrupt(event: Event) {
    if (event instanceof KeyboardEvent) {
      if (event.target instanceof Element && event.target.closest('button,input,textarea,select,[contenteditable="true"]')) return
      if (!['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)) return
    }
    pause()
  }
  function detachRenderer() {
    if (renderer) {
      renderer.dispose()
      renderer = undefined
    }
    delete canvas.dataset.veneerStats
  }
  function failure() {
    ++init
    pending?.abort()
    loading = false
    failed = true
    pause()
    detachRenderer()
    host.status('fallback')
  }
  function sampleStats() { if (renderer) canvas.dataset.veneerStats = JSON.stringify(renderer.stats()) }
  function contextLost(e: Event) {
    e.preventDefault()
    if (!destroyed) failure()
  }
  function resize() {
    if (mode === 'scroll') {
      const style = getComputedStyle(panel)
      pinned = style.position === 'sticky'
      stickyTop = parseFloat(style.top) || 0
      measureTrack()
    }
    const box = canvas.getBoundingClientRect()
    width = Math.round(box.width)
    height = Math.round(box.height)
    if (visible() && renderer && width && height) renderer.resize(width, height)
    dirty = true
    onScroll()
    schedule()
  }
  async function activate() {
    if (!visible() || read().disabled || reduced() || failed || loading || renderer) return
    loading = true
    const controller = new AbortController()
    pending = controller
    const token = ++init
    try {
      // Probe the actual presentation canvas first. An unavailable context can show
      // its still immediately without transferring an engine or any model data.
      const context = canvas.getContext('webgl2', { alpha:true, antialias:true, stencil:false, powerPreference:'low-power' })
      if (!context) { failure(); return }
      const { loadDentalAssets, createDentalRenderer } = await import('./renderer')
      if (destroyed || token !== init || !visible()) return
      const o = read()
      const quality = (narrow.matches ? o.mobile?.quality : undefined) ?? o.quality ?? 'auto'
      const low = quality === 'low' || (quality === 'auto' && narrow.matches)
      const model = await loadDentalAssets(o.assetBase ?? '/images/veneer-study', low, controller.signal)
      if (destroyed || token !== init || !visible()) {
        model.enamel.dispose(); model.gingiva.dispose(); model.texture.dispose()
        return
      }
      renderer = createDentalRenderer(canvas, {
        quality, context,
        maxDpr: narrow.matches ? o.mobile?.maxDpr : undefined, mobile: narrow.matches,
        camera: o.camera, reducedMotion: reduced()
      }, model)
      renderer.setRotation(rotation)
      resize()
      if (width && height) renderer.render(progress, compare)
      canvas.dataset.veneerStats = JSON.stringify(renderer.stats())
      host.status('ready')
      if (autoStart) { autoStart = false; play() }
    } catch { if (token === init && !destroyed) failure() }
    finally { if (token === init) { loading = false; pending = undefined } }
  }
  function visibility() {
    if (visible()) { void activate(); resize(); schedule() }
    else {
      if (mode === 'manual') pause()
      stopFrame()
      if (loading) {
        ++init
        pending?.abort()
        loading = false
      }
    }
  }
  function reconfigure() {
    ++init
    pending?.abort()
    loading = false
    detachRenderer()
    failed = false
    const resumePlayback = mode !== 'manual' && (playing || autoStart)
    pause()
    autoStart = resumePlayback
    host.status(read().disabled ? 'disabled' : reduced() ? 'reduced' : 'loading')
    void activate()
    dirty = true
    schedule()
  }
  const intersection = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; visibility() })
  const detachRotation = mode === 'manual' ? attachRotation(canvas, degrees => {
    rotation = degrees
    renderer?.setRotation(degrees)
    dirty = true
    schedule()
  }) : undefined
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  observer.observe(panel)
  observer.observe(root)
  canvas.addEventListener('veneer-stats', sampleStats)
  canvas.addEventListener('webglcontextrestored', reconfigure)
  canvas.addEventListener('webglcontextlost', contextLost)
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('resize', resize)
  if (mode !== 'manual') {
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', interrupt, { passive: true })
    window.addEventListener('touchmove', interrupt, { passive: true })
    window.addEventListener('keydown', interrupt)
  }
  motion.addEventListener('change', reconfigure)
  narrow.addEventListener('change', reconfigure)
  if (mode === 'scroll') measureTrack()
  onScroll()
  mark()
  host.status(read().disabled ? 'disabled' : reduced() ? 'reduced' : 'loading')
  intersection.observe(panel)
  return {
    seek: (p: number) => sought(p, true), play, pause, getProgress: () => progress,
    controlled: (p: number) => { if (mode === 'controlled') { target = clamp(p); dirty = true; schedule() } },
    compare: (p: number | null) => {
      if (mode === 'manual') return
      pause(); compare = p === null ? p : clamp(p); dirty = true; schedule()
    },
    dispose: () => {
      destroyed = true
      pending?.abort()
      ++init
      stopFrame()
      detachRotation?.()
      intersection.disconnect()
      observer.disconnect()
      canvas.removeEventListener('veneer-stats', sampleStats)
      canvas.removeEventListener('webglcontextrestored', reconfigure)
      canvas.removeEventListener('webglcontextlost', contextLost)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', resize)
      window.removeEventListener('wheel', interrupt)
      window.removeEventListener('touchmove', interrupt)
      window.removeEventListener('keydown', interrupt)
      motion.removeEventListener('change', reconfigure)
      narrow.removeEventListener('change', reconfigure)
      detachRenderer()
    }
  }
}
