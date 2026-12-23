import { useEffect, useRef } from 'react'

const DEFAULT_PALETTE = ['#FABEFF', '#0b0b0f', '#2B75FF']

const BAYER_4 = [
  0, 8, 2, 12,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
]

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

/**
 * Full-screen animated Bayer-dither field.
 * Renders into a tiny backing canvas and lets CSS scale it up with hard pixels,
 * so the whole effect costs a few hundred thousand cell writes per frame.
 */
const DitherBody = ({
  palette = DEFAULT_PALETTE,
  speed = 0.3,
  cellSize = 2,
  dimmed = false,
  className = '',
  style,
}) => {
  const canvasRef = useRef(null)
  const speedRef = useRef(speed)

  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const colors = palette.map((hex) => [
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16),
    ])
    const nColors = colors.length

    const state = { mx: 0.5, my: 0.42, time: 0 }
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let cols = 0
    let rows = 0
    let image = null
    let data = null
    let rafId = 0
    let lastDraw = 0
    let lastStamp = 0

    const resize = () => {
      const W = window.innerWidth
      const H = window.innerHeight
      const cs = Math.max(1, cellSize)
      const nextCols = Math.ceil(W / cs)
      const nextRows = Math.ceil(H / cs)
      if (nextCols === cols && nextRows === rows) return false
      cols = nextCols
      rows = nextRows
      canvas.width = cols
      canvas.height = rows
      image = ctx.createImageData(cols, rows)
      data = image.data
      return true
    }

    const paint = () => {
      if (!data) return
      const { mx, my, time } = state
      const invCols = 1 / cols
      const invRows = 1 / rows
      const aspect = Math.min(2.4, Math.max(1, cols / rows))
      const lastColor = nColors - 1

      for (let row = 0; row < rows; row++) {
        const ny = (row + 0.5) * invRows
        const rowBase = row * cols
        const bayerRow = (row & 3) * 4
        const dy = ny - my

        for (let col = 0; col < cols; col++) {
          const nx = (col + 0.5) * invCols
          const dx = (nx - mx) * aspect
          const dist = Math.sqrt(dx * dx + dy * dy)

          const wave =
            Math.sin(nx * 5.2 + ny * 3.4 + Math.sin(ny * 4.2 - time * 0.75) * 1.45 + time) * 0.52 +
            Math.sin(nx * 2.25 - ny * 5.4 - time * 0.55 + Math.sin(nx * 3.6 + time * 0.45) * 1.25) * 0.34 +
            Math.sin(dist * 15 - time * 2.4) * 0.42 * Math.exp(-dist * 4.2)

          let u = clamp01(wave * 0.5 + 0.5)
          u = clamp01((u - 0.5) * 1.3 + 0.5)

          // A pinch of hash noise keeps the dithered edges from looking like a grid.
          const hash = Math.sin(col * 127.1 + row * 311.7) * 43758.5453
          u = clamp01(u + (hash - Math.floor(hash) - 0.5) * 0.055)

          const scaled = u * lastColor
          let idx = Math.floor(scaled)
          let colorIndex
          if (idx >= lastColor) {
            colorIndex = lastColor
          } else {
            const frac = scaled - idx
            const threshold = 0.5 + (BAYER_4[bayerRow + (col & 3)] / 16 - 0.5) * 0.94
            colorIndex = frac > threshold ? idx + 1 : idx
          }

          const rgb = colors[colorIndex]
          const pi = (rowBase + col) * 4
          data[pi] = rgb[0]
          data[pi + 1] = rgb[1]
          data[pi + 2] = rgb[2]
          data[pi + 3] = 255
        }
      }

      ctx.putImageData(image, 0, 0)
    }

    const frame = (now) => {
      rafId = requestAnimationFrame(frame)
      // 30fps is plenty for a slow-moving field and halves the battery cost.
      if (now - lastDraw < 1000 / 30) return
      const dt = lastStamp ? Math.min(0.1, (now - lastStamp) / 1000) : 0.033
      lastDraw = now
      lastStamp = now
      state.time += speedRef.current * dt * 0.96
      paint()
    }

    const boot = () => {
      if (resize()) {
        lastStamp = 0
        paint()
      }
    }

    const onMouse = (e) => {
      state.mx = e.clientX / window.innerWidth
      state.my = e.clientY / window.innerHeight
    }
    const onTouch = (e) => {
      const touch = e.touches[0]
      if (!touch) return
      state.mx = touch.clientX / window.innerWidth
      state.my = touch.clientY / window.innerHeight
    }
    const onResize = () => {
      if (resize()) paint()
    }

    boot()
    window.addEventListener('resize', onResize)
    window.addEventListener('mousemove', onMouse, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })

    if (!reduceMotion) {
      rafId = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('touchmove', onTouch)
    }
  }, [palette, cellSize])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`dither-canvas ${dimmed ? 'is-dimmed' : ''} ${className}`}
      style={style}
    />
  )
}

export default DitherBody
