import { useEffect, useRef } from 'react'

const NEBULAE = [
  { color: [168, 136, 224], x: 0.15, y: 0.25, r: 320 },
  { color: [45,  144,  96],  x: 0.72, y: 0.65, r: 280 },
  { color: [196, 146,  42],  x: 0.45, y: 0.85, r: 240 },
  { color: [74,  120, 208],  x: 0.85, y: 0.15, r: 300 },
  { color: [196,  80, 112],  x: 0.30, y: 0.55, r: 260 },
]

export default function Starfield() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let raf

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const stars = Array.from({ length: 260 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.4 + 0.2,
      speed: Math.random() * 0.004 + 0.0008,
      phase: Math.random() * Math.PI * 2,
    }))

    let t = 0

    const draw = () => {
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      NEBULAE.forEach(n => {
        const gx = n.x * w
        const gy = n.y * h
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, n.r)
        const [r, g, b] = n.color
        grad.addColorStop(0, `rgba(${r},${g},${b},0.10)`)
        grad.addColorStop(0.5, `rgba(${r},${g},${b},0.04)`)
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, w, h)
      })

      stars.forEach(s => {
        const alpha = 0.25 + 0.75 * Math.abs(Math.sin(t * s.speed + s.phase))
        ctx.beginPath()
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`
        ctx.fill()
      })

      t++
      raf = requestAnimationFrame(draw)
    }

    draw()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}
