import React, { useLayoutEffect, useRef } from 'react'

// A stack of phase-shifted wavetable frames drawn at display resolution.
export default function Wave({ chapter }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const canvas = ref.current
    const paint = () => {
      const scale = Math.min(devicePixelRatio, 2)
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      canvas.width = w * scale
      canvas.height = h * scale
      const ctx = canvas.getContext('2d')
      ctx.scale(scale, scale)
      let seed = 72
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < 450; i++) {
        ctx.fillStyle = 'rgba(183,163,255,' + random() * 0.55 + ')'
        const size = random() ** 4 * 1.7 + 0.35
        ctx.fillRect(random() * w, random() * h, size, size)
      }
      const { sin, cos, exp } = Math
      const line = (t) => {
        const path = new Path2D()
        for (let x = 0; x < w + 2; x += 1.2) {
          const u = x / w
          const v = u - 0.54 + 0.19 * (t - 0.5)
          const peak = exp(-v * v * 13)
          const a = v * 17 + 0.6 * sin(t * 4.4) + (chapter - 1) * 0.8
          const y =
            0.53 +
            (t - 0.5) * 0.38 -
            peak * (0.316 * cos(a) + 0.084 * sin(a * 1.81 + t * 3.5)) +
            0.08 * cos(13 * u - t * 4.2) +
            0.11 * sin(18 * u - 2 * t + 1)
          path.lineTo(x, (0.51 + (y - 0.5) * 0.8) * h)
        }
        return path
      }
      ctx.globalCompositeOperation = 'lighter'
      const gradient = ctx.createLinearGradient(0, 0, w, 0)
      ;[
        '#4b3599',
        '#8653ff',
        '#b396ff',
        '#9b5bff',
        '#6668fb',
        '#484dc0',
      ].forEach((c, i) => gradient.addColorStop(i / 5, c))
      ctx.strokeStyle = gradient
      for (let i = 0; i <= 56; i++) {
        const t = i / 56,
          path = line(t)
        ctx.lineWidth = i % 14 === 0 ? 1.35 : 0.82
        ctx.globalAlpha = 0.18 + 0.4 * t
        ctx.stroke(path)
        ctx.globalAlpha = 0.025
        ctx.lineWidth = 7
        ctx.stroke(path)
      }
      ctx.globalAlpha = 0.8
      ctx.lineWidth = 1.55
      ctx.shadowBlur = 9
      ctx.shadowColor = '#b977ff'
      ctx.stroke(line(1))
    }
    const observer = new ResizeObserver(paint)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [chapter])
  return <canvas aria-hidden ref={ref} />
}
