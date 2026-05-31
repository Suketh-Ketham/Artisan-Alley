import React, { useState, useEffect } from 'react';
import { Flower2 } from 'lucide-react';

const Loader = ({ message }) => {
  const messages = [
    "Gathering hand-thrown masterpieces...",
    "Connecting with heritage Indian studios...",
    "Securing direct-artisan certification...",
    "Curating time-honored slow crafts..."
  ];

  const [displayMessage, setDisplayMessage] = useState(message || messages[0]);

  useEffect(() => {
    if (message) return; // Keep custom message if provided

    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % messages.length;
      setDisplayMessage(messages[idx]);
    }, 2500);

    return () => clearInterval(interval);
  }, [message]);

  return (
    <div class="flex flex-col items-center justify-center py-24 px-6 animate-fade-up">
      <div class="relative flex items-center justify-center">
        {/* Outer Halo Spinner */}
        <div class="w-20 h-20 rounded-full border-[3px] border-terracotta-100/40 dark:border-craft-800/40 border-t-terracotta-600 dark:border-t-terracotta-400 animate-spin" />
        
        {/* Inner Floating Branded Flower Emblem */}
        <div class="absolute w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-500 to-yellow-500 flex items-center justify-center shadow-xl shadow-amber-600/20">
          <Flower2 class="w-6 h-6 text-white animate-spin-slow" />
        </div>
      </div>
      
      <p class="mt-8 text-base text-craft-500 dark:text-craft-400 font-light tracking-widest uppercase text-center max-w-xs sm:max-w-md animate-pulse duration-1000">
        {displayMessage}
      </p>
    </div>
  );
};

export default Loader;
