import React, { useEffect, useState } from 'react';

/** Displays live Asia/Kolkata (IST) wall-clock time, updating once per second. */
export default function LiveISTClock() {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });
        setCurrentTime(`${formatter.format(now)} IST`);
      } catch {
        setCurrentTime('IST');
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return <span>{currentTime || 'IST'}</span>;
}
