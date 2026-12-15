import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'

export interface TypewriterTextProps {
  readonly text: string
  readonly startDelayMs?: number
  readonly charDelayMs?: number
  readonly className?: string
}

export function TypewriterText({
  text,
  startDelayMs = 700,
  charDelayMs = 22,
  className = '',
}: TypewriterTextProps) {
  const prefersReducedMotion = useReducedMotion()
  const characters = useMemo(() => Array.from(text), [text])
  const [visibleCount, setVisibleCount] = useState(0)
  const [hideCursor, setHideCursor] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion) return

    let currentIndex = 0
    let timerId: number | undefined

    const step = () => {
      currentIndex += 1
      setVisibleCount(currentIndex)

      if (currentIndex < characters.length) {
        const lastChar = characters[currentIndex - 1]
        const pauseExtra = lastChar === '.' ? 180 : lastChar === ',' ? 110 : 0
        timerId = window.setTimeout(step, charDelayMs + pauseExtra)
      } else {
        timerId = window.setTimeout(() => {
          setHideCursor(true)
        }, 1200)
      }
    }

    timerId = window.setTimeout(step, startDelayMs)

    return () => {
      if (timerId !== undefined) {
        window.clearTimeout(timerId)
      }
    }
  }, [characters, charDelayMs, prefersReducedMotion, startDelayMs])

  const renderedText = prefersReducedMotion
    ? text
    : characters.slice(0, visibleCount).join('')
  const showCursor = !prefersReducedMotion && !hideCursor

  return (
    <p className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {renderedText}
        {showCursor && (
          <motion.span
            aria-hidden="true"
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{
              duration: 0.85,
              repeat: Infinity,
              times: [0, 0.49, 0.5, 1],
              ease: 'linear',
            }}
            className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.14em] rounded-full bg-current align-baseline"
          />
        )}
      </span>
    </p>
  )
}
