import { useEffect, useRef, type PointerEvent } from 'react'
import { steering } from '../../scene/explore/flight'

/** How far the knob travels from the centre, in CSS pixels (full speed at the rim). */
const RANGE = 44

/**
 * The on-screen joystick for touch screens: drag the knob and the comet flies
 * that way, faster the further you drag. Hidden from screen readers; the
 * arrow keys do the same.
 */
export function Joystick() {
  const knob = useRef<HTMLDivElement>(null)
  const finger = useRef<number | null>(null)

  const release = () => {
    finger.current = null
    steering.stick.x = steering.stick.y = 0
    if (knob.current) knob.current.style.transform = ''
  }

  // Let go when the joystick goes away.
  useEffect(() => release, [])

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    let dx = event.clientX - (rect.left + rect.width / 2)
    let dy = event.clientY - (rect.top + rect.height / 2)
    const length = Math.hypot(dx, dy)
    if (length > RANGE) {
      dx *= RANGE / length
      dy *= RANGE / length
    }
    steering.stick.x = dx / RANGE
    steering.stick.y = -dy / RANGE
    if (knob.current) knob.current.style.transform = `translate(${dx}px, ${dy}px)`
  }

  return (
    <div
      data-ui
      aria-hidden="true"
      className="joystick pointer-events-auto fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-5"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        finger.current = event.pointerId
        move(event)
      }}
      onPointerMove={(event) => {
        if (finger.current === event.pointerId) move(event)
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div ref={knob} className="joystick-knob" />
    </div>
  )
}
