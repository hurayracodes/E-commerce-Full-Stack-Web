import { useEffect, useState } from "react";

const getRemaining = (date, now) => {
  const seconds = Math.max(0, Math.floor((new Date(date).getTime() - now) / 1000));
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
    done: seconds === 0,
  };
};

function useCountdown(date) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!date) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [date]);

  return date ? getRemaining(date, now) : null;
}

export default useCountdown;