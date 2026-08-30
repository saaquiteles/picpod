import { useState, useCallback } from 'react';

export const useCountdown = (initialSeconds = 3) => {
  const [countdown, setCountdown] = useState(null);

  // Helper function that returns a Promise resolving after the countdown completes
  const startCountdown = useCallback(() => {
    return new Promise((resolve) => {
      let current = initialSeconds;
      setCountdown(current);

      const timer = setInterval(() => {
        current -= 1;
        if (current > 0) {
          setCountdown(current);
        } else {
          clearInterval(timer);
          setCountdown(null);
          resolve(); // Countdown finished!
        }
      }, 1000);
    });
  }, [initialSeconds]);

  return { countdown, startCountdown };
};