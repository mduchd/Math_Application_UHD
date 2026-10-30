'use client';

import React from 'react';
import Image from 'next/image';
import { m, useReducedMotion } from 'framer-motion';
import { gentleSpring } from '@/lib/motion';

const MASCOT_ASSET = '/assets/mascot/owl-pastel.png';

interface MascotOwlProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mood?: 'happy' | 'waving' | 'thinking' | 'celebrating';
  speechBubble?: string;
  className?: string;
}

export const MascotOwl: React.FC<MascotOwlProps> = ({
  size = 'md',
  mood = 'waving',
  speechBubble,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const sizeDims = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-36 h-36',
    xl: 'w-48 h-48',
  }[size];
  const imageSizes = {
    sm: '64px',
    md: '96px',
    lg: '144px',
    xl: '192px',
  }[size];

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Optional Speech Bubble */}
      {speechBubble && (
        <m.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={gentleSpring}
          className="relative mb-3 max-w-xs bg-white border-2 border-amber-200 px-4 py-2.5 rounded-2xl shadow-sm text-xs md:text-sm font-extrabold text-slate-800 text-center"
        >
          <span>{speechBubble}</span>
          {/* Tail of speech bubble */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b-2 border-r-2 border-amber-200 rotate-45" />
        </m.div>
      )}

      {/* Raster mascot asset with the existing motion API preserved. */}
      <m.div
        className={`relative shrink-0 ${sizeDims}`}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.04, rotate: 1 }}
        animate={
          shouldReduceMotion
            ? undefined
            : mood === 'thinking'
              ? { rotate: [-1, 1, -1] }
              : mood === 'celebrating'
                ? { y: [0, -7, 0], rotate: [0, -2, 2, 0] }
                : { y: [0, -2, 0] }
        }
        transition={
          mood === 'celebrating'
            ? { duration: 0.65, ease: 'easeOut' }
            : { duration: 2.4, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut' }
        }
      >
        <Image
          src={MASCOT_ASSET}
          alt=""
          aria-hidden="true"
          width={192}
          height={192}
          sizes={imageSizes}
          className="h-full w-full object-contain drop-shadow-md"
        />
      </m.div>
    </div>
  );
};
