
import { useEffect, useRef } from 'react'

export default function UnderwaterScene() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const gaugeRef = useRef(null)

  useEffect(() => {
    const sec = sectionRef.current
    const cv = canvasRef.current
    const gaugeNum = gaugeRef.current

    if (!sec || !cv || !gaugeNum) return

    const ctx = cv.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const rand = (a, b) => a + Math.random() * (b - a)
    const TAU = Math.PI * 2

    let W = 0
    let H = 0
    let dpr = 1

    let bubbles = []
    let schools = []
    let kelp = []

    let animationId
    let running = false
    let inView = false
    let last = performance.now()

    function newBubble(anywhere) {
      return {
        x: rand(0, W),
        y: anywhere ? rand(0.08, 1) * H : H + 10,
        r: rand(1.5, 6),
        v: rand(18, 46),
        ph: rand(0, 6),
        a: rand(0.25, 0.6),
      }
    }

    function setup() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)

      W = sec.clientWidth
      H = sec.clientHeight

      cv.width = W * dpr
      cv.height = H * dpr
      cv.style.width = `${W}px`
      cv.style.height = `${H}px`

      bubbles = Array.from(
        { length: W < 700 ? 22 : 42 },
        () => newBubble(true)
      )

      schools = Array.from(
        { length: W < 700 ? 3 : 5 },
        () => {
          const dir = Math.random() < 0.5 ? 1 : -1
          const n = Math.floor(rand(3, 6))

          return {
            dir,
            x: rand(0, W),
            y: rand(0.3, 0.82) * H,
            v: rand(14, 30),
            s: rand(7, 13),
            ph: rand(0, 9),
            dark: Math.random() < 0.4,
            fish: Array.from({ length: n }, () => ({
              dx: rand(-60, 60),
              dy: rand(-26, 26),
              k: rand(0.8, 1.2),
              ph: rand(0, 6),
            })),
          }
        }
      )

      kelp = Array.from(
        { length: W < 700 ? 9 : 18 },
        () => ({
          x: rand(0, W),
          h: rand(110, 260),
          ph: rand(0, 6),
          w: rand(4, 8),
          a: rand(0.55, 0.9),
        })
      )
    }

    function fish(x, y, s, dir, wag, col) {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(dir, 1)

      ctx.fillStyle = col

      ctx.beginPath()
      ctx.ellipse(0, 0, s, s * 0.38, 0, 0, TAU)
      ctx.fill()

      ctx.beginPath()
      ctx.moveTo(-s * 0.85, 0)
      ctx.lineTo(-s * 1.65, -s * 0.5 + wag)
      ctx.lineTo(-s * 1.65, s * 0.5 + wag)
      ctx.closePath()
      ctx.fill()

      ctx.restore()
    }

    function draw(t, dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)

      // Sunlight rays
      ctx.filter = 'blur(10px)'

      for (let i = 0; i < 7; i++) {
        const x0 =
          ((i + 0.4) / 7) * W * 1.15 -
          W * 0.05 +
          Math.sin(t * 0.25 + i * 1.7) * 36

        const w0 = 30 + (i % 3) * 22
        const bot = H * 0.62

        const g = ctx.createLinearGradient(0, 0, 0, bot)
        g.addColorStop(0, 'rgba(210,250,255,.16)')
        g.addColorStop(1, 'rgba(210,250,255,0)')

        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(x0, 0)
        ctx.lineTo(x0 + w0, 0)
        ctx.lineTo(x0 + w0 + 230, bot)
        ctx.lineTo(x0 + 70, bot)
        ctx.closePath()
        ctx.fill()
      }

      ctx.filter = 'none'

      // Ocean surface waves
      const waves = [
        { y: 0.035, a: 9, l: 260, s: 0.6, c: 'rgba(170,228,240,.6)' },
        { y: 0.052, a: 12, l: 340, s: -0.45, c: 'rgba(60,170,200,.5)' },
        { y: 0.072, a: 10, l: 430, s: 0.35, c: 'rgba(20,110,150,.45)' },
      ]

      waves.forEach((w, wi) => {
        const g = ctx.createLinearGradient(
          0,
          H * w.y - w.a,
          0,
          H * w.y + H * 0.16
        )

        g.addColorStop(0, w.c)
        g.addColorStop(1, 'rgba(10,90,130,0)')

        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(0, H * w.y + H * 0.16)

        const pts = []

        for (let x = 0; x <= W + 8; x += 8) {
          const y =
            H * w.y +
            Math.sin((x / w.l + t * w.s) * TAU) * w.a +
            Math.sin((x / (w.l * 0.47) - t * w.s * 1.3) * TAU) *
              w.a *
              0.35

          pts.push([x, y])
          ctx.lineTo(x, y)
        }

        ctx.lineTo(W + 8, H * w.y + H * 0.16)
        ctx.closePath()
        ctx.fill()

        if (wi === 0) {
          ctx.strokeStyle = 'rgba(255,255,255,.6)'
          ctx.lineWidth = 1.6
          ctx.beginPath()

          pts.forEach(([x, y], i) => {
            if (i) ctx.lineTo(x, y)
            else ctx.moveTo(x, y)
          })

          ctx.stroke()
        }
      })

      // Swimming fish
      for (const sc of schools) {
        if (!reduced) {
          sc.x += sc.dir * sc.v * dt
          sc.ph += dt

          if (sc.x > W + 160 && sc.dir > 0) {
            sc.x = -160
            sc.y = rand(0.3, 0.82) * H
          }

          if (sc.x < -160 && sc.dir < 0) {
            sc.x = W + 160
            sc.y = rand(0.3, 0.82) * H
          }
        }

        const col = sc.dark
          ? 'rgba(4,38,60,.55)'
          : 'rgba(190,235,245,.3)'

        for (const f of sc.fish) {
          fish(
            sc.x + f.dx,
            sc.y + f.dy + Math.sin(sc.ph * 1.2 + f.ph) * 8,
            sc.s * f.k,
            sc.dir,
            Math.sin(t * 7 + f.ph) * sc.s * 0.22,
            col
          )
        }
      }

      // Floating bubbles
      ctx.lineWidth = 1

      for (const b of bubbles) {
        if (!reduced) {
          b.y -= b.v * dt
          b.ph += dt * 2

          if (b.y < H * 0.06) {
            Object.assign(b, newBubble(false))
          }
        }

        const x = b.x + Math.sin(b.ph) * 7

        ctx.strokeStyle = `rgba(220,248,255,${b.a})`
        ctx.fillStyle = `rgba(220,248,255,${b.a * 0.18})`

        ctx.beginPath()
        ctx.arc(x, b.y, b.r, 0, TAU)
        ctx.fill()
        ctx.stroke()

        ctx.fillStyle = `rgba(255,255,255,${b.a})`
        ctx.beginPath()
        ctx.arc(
          x - b.r * 0.35,
          b.y - b.r * 0.35,
          b.r * 0.22,
          0,
          TAU
        )
        ctx.fill()
      }

      // Swaying kelp
      ctx.lineCap = 'round'

      for (const k of kelp) {
        const seg = 9
        const step = k.h / seg

        ctx.strokeStyle =
          `rgba(10,${70 + k.w * 6},${60 + k.w * 4},${k.a})`

        ctx.lineWidth = k.w
        ctx.beginPath()
        ctx.moveTo(k.x, H)

        let px = k.x
        let py = H

        for (let i = 1; i <= seg; i++) {
          const sway = Math.sin(t * 0.9 + k.ph + i * 0.55) * (i * 2.6)
          const nx = k.x + sway
          const ny = H - i * step

          ctx.quadraticCurveTo(px, (py + ny) / 2, nx, ny)

          px = nx
          py = ny
        }

        ctx.stroke()
      }
    }

    function gauge() {
      const p =
        (window.scrollY + window.innerHeight * 0.4 - sec.offsetTop) /
        sec.offsetHeight

      gaugeNum.textContent = Math.max(
        0,
        Math.min(40, Math.round(p * 40))
      )
    }

    function loop(now) {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      draw(now / 1000, dt)

      if (inView && !reduced) {
        animationId = requestAnimationFrame(loop)
      } else {
        running = false
      }
    }

    function run() {
      if (running || reduced) return

      running = true
      last = performance.now()
      animationId = requestAnimationFrame(loop)
    }

    setup()
    draw(0, 0)
    gauge()

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting

        if (inView) run()
        else {
          cancelAnimationFrame(animationId)
          running = false
        }
      },
      { rootMargin: '100px' }
    )

    observer.observe(sec)

    window.addEventListener('resize', setup)
    window.addEventListener('scroll', gauge, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', setup)
      window.removeEventListener('scroll', gauge)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return (
    <div className="underwater-scene" ref={sectionRef}>
      <canvas className="sea" ref={canvasRef} />

      <div className="depth-gauge">
        <div className="gauge-in">
          <b ref={gaugeRef}>0</b>
          <span>m</span>
        </div>
        <span className="gauge-label">OCEAN DEPTH</span>
      </div>
    </div>
  )
}
