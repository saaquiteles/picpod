import { useCallback, useEffect, useRef, useState } from 'react'

export function useCountdown() {
  const pending = useRef<((completed: boolean) => void) | null>(null)
  const [countdown, setCountdown] = useState<number | null>(null)

  const cancel = useCallback(() => {
    pending.current?.(false)
    setCountdown(null)
  }, [])

  useEffect(() => cancel, [cancel])

  function wait(ms: number) {
    return new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => finish(true), ms)
      function finish(completed: boolean) {
        clearTimeout(timer)
        pending.current = null
        resolve(completed)
      }
      pending.current = finish
    })
  }

  async function startCountdown() {
    for (let seconds = 3; seconds > 0; seconds--) {
      setCountdown(seconds)
      if (!(await wait(1000))) return false
    }
    setCountdown(null)
    return true
  }

  return { countdown, startCountdown, wait, cancel }
}
