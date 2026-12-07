import React from 'react';
import { motion } from 'motion/react';

type HtmlTag = 'div' | 'section' | 'header' | 'nav' | 'article' | 'p' | 'h1' | 'h2' | 'h3' | 'span';

const motionTagCache = new Map<HtmlTag, React.ElementType>();

function getMotionComponent(tag: HtmlTag): React.ElementType {
  let cached = motionTagCache.get(tag);
  if (!cached) {
    cached = motion.create(tag);
    motionTagCache.set(tag, cached);
  }
  return cached;
}

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  as?: HtmlTag;
  immediate?: boolean;
  active?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 32,
  as = 'div',
  immediate = false,
  active = true,
  className = '',
  style,
}: FadeInProps) {
  const MotionTag = getMotionComponent(as);

  const transition = {
    duration,
    delay,
    ease: [0.16, 1, 0.3, 1] as const,
  };

  if (immediate) {
    return (
      <MotionTag
        initial={{ opacity: 0, x, y }}
        animate={active ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x, y }}
        transition={transition}
        className={className}
        style={style}
      >
        {children}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={transition}
      className={className}
      style={style}
    >
      {children}
    </MotionTag>
  );
}
