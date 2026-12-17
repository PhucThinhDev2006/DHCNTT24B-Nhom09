import { useEffect, useRef } from 'react'

const GRID_GAP = 28
const INFLUENCE_RADIUS = 195
const BASE_RADIUS = 1.25
const MAX_EXTRA_RADIUS = 2.45
const MAX_DISPLACEMENT = 11

interface DotPoint {
  readonly baseX: number
  readonly baseY: number
}

export function InteractiveOrganicBg() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)')
    if (reducedMotionQuery.matches || coarsePointerQuery.matches) {
      return
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let dots: DotPoint[] = []

    const buildGrid = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const nextDots: DotPoint[] = []
      const cols = Math.ceil(width / GRID_GAP) + 1
      const rows = Math.ceil(height / GRID_GAP) + 1
      const offsetX = (width - (cols - 1) * GRID_GAP) / 2
      const offsetY = (height - (rows - 1) * GRID_GAP) / 2

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          nextDots.push({
            baseX: offsetX + c * GRID_GAP,
            baseY: offsetY + r * GRID_GAP,
          })
        }
      }
      dots = nextDots
    }

    buildGrid()

    const pointer = {
      targetX: width / 2,
      targetY: height / 2,
      smoothX: width / 2,
      smoothY: height / 2,
      active: false,
      intensity: 0,
    }

    const handlePointerMove = (event: PointerEvent) => {
      pointer.targetX = event.clientX
      pointer.targetY = event.clientY
      if (!pointer.active) {
        pointer.smoothX = event.clientX
        pointer.smoothY = event.clientY
        pointer.active = true
      }
    }

    const handlePointerLeave = () => {
      pointer.active = false
    }

    let rafId = 0
    let isHidden = document.hidden
    const startTime = performance.now()

    const renderFrame = (now: number) => {
      if (isHidden) return

      const elapsed = (now - startTime) * 0.001
      const targetIntensity = pointer.active ? 1 : 0
      pointer.intensity += (targetIntensity - pointer.intensity) * 0.08
      pointer.smoothX += (pointer.targetX - pointer.smoothX) * 0.16
      pointer.smoothY += (pointer.targetY - pointer.smoothY) * 0.16

      ctx.clearRect(0, 0, width, height)

      // Subtle botanical spotlight halo under the cursor
      if (pointer.intensity > 0.01) {
        const halo = ctx.createRadialGradient(
          pointer.smoothX,
          pointer.smoothY,
          0,
          pointer.smoothX,
          pointer.smoothY,
          INFLUENCE_RADIUS * 1.15,
        )
        halo.addColorStop(0, `rgba(176, 244, 156, ${0.18 * pointer.intensity})`)
        halo.addColorStop(0.5, `rgba(216, 228, 196, ${0.12 * pointer.intensity})`)
        halo.addColorStop(1, 'rgba(251, 250, 242, 0)')
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(pointer.smoothX, pointer.smoothY, INFLUENCE_RADIUS * 1.15, 0, Math.PI * 2)
        ctx.fill()
      }

      const radiusSq = INFLUENCE_RADIUS * INFLUENCE_RADIUS

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i]
        let drawX = dot.baseX
        let drawY = dot.baseY
        let radius = BASE_RADIUS
        let alpha = 0.16
        let rCol = 87
        let gCol = 98
        let bCol = 73

        if (pointer.intensity > 0.01) {
          const dx = dot.baseX - pointer.smoothX
          const dy = dot.baseY - pointer.smoothY
          const distSq = dx * dx + dy * dy

          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq)
            const t = 1 - dist / INFLUENCE_RADIUS
            const smooth = t * t * (3 - 2 * t) * pointer.intensity

            // Raised dome displacement + subtle living wave ripple
            const domePush = Math.sin(t * Math.PI) * MAX_DISPLACEMENT * pointer.intensity
            const wave = Math.sin(dist * 0.045 - elapsed * 3.2) * 1.6 * smooth
            const totalPush = domePush + wave

            if (dist > 0.001) {
              drawX += (dx / dist) * totalPush
              drawY += (dy / dist) * totalPush
            }

            radius = BASE_RADIUS + MAX_EXTRA_RADIUS * smooth
            alpha = 0.16 + 0.56 * smooth

            // Shift color from warm muted sage (#576249) to deep organic emerald (#15520d)
            rCol = Math.round(87 + (21 - 87) * smooth)
            gCol = Math.round(98 + (82 - 98) * smooth)
            bCol = Math.round(73 + (13 - 73) * smooth)
          }
        }

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(drawX, drawY, radius, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = window.requestAnimationFrame(renderFrame)
    }

    const handleVisibilityChange = () => {
      isHidden = document.hidden
      if (!isHidden) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    window.addEventListener('resize', buildGrid)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('mouseleave', handlePointerLeave)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    rafId = window.requestAnimationFrame(renderFrame)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', buildGrid)
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('mouseleave', handlePointerLeave)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  )
}
