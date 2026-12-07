import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  disabled?: boolean;
  magnetStrength?: number;
  wrapperClassName?: string;
  innerClassName?: string;
}

export function Magnet({
  children,
  padding = 80,
  disabled = false,
  magnetStrength = 2.8,
  wrapperClassName = '',
  innerClassName = '',
}: MagnetProps) {
  const magnetRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDisabled = disabled || Boolean(prefersReducedMotion);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 20, mass: 0.32 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  useEffect(() => {
    if (isDisabled) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    let cachedRect: DOMRect | null = null;
    let rectStale = true;

    const invalidateRect = () => {
      rectStale = true;
    };

    const getRect = () => {
      if (rectStale || !cachedRect) {
        const el = magnetRef.current;
        if (!el) return null;
        cachedRect = el.getBoundingClientRect();
        rectStale = false;
      }
      return cachedRect;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = getRect();
      if (!rect) return;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const distX = Math.abs(centerX - e.clientX);
      const distY = Math.abs(centerY - e.clientY);

      if (distX < rect.width / 2 + padding && distY < rect.height / 2 + padding) {
        rawX.set((e.clientX - centerX) / magnetStrength);
        rawY.set((e.clientY - centerY) / magnetStrength);
      } else if (rawX.get() !== 0 || rawY.get() !== 0) {
        rawX.set(0);
        rawY.set(0);
      }
    };

    const handlePointerLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', invalidateRect, { passive: true });
    window.addEventListener('resize', invalidateRect, { passive: true });
    window.addEventListener('blur', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', invalidateRect);
      window.removeEventListener('resize', invalidateRect);
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, [padding, isDisabled, magnetStrength, rawX, rawY]);

  return (
    <div ref={magnetRef} className={`relative inline-block ${wrapperClassName}`}>
      <motion.div
        className={innerClassName}
        style={{ x, y, willChange: 'transform' }}
      >
        {children}
      </motion.div>
    </div>
  );
}
