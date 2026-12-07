import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform, MotionValue } from 'motion/react';

interface AnimatedWordProps {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function AnimatedWord({ word, progress, range }: AnimatedWordProps) {
  const opacity = useTransform(progress, range, [0.22, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}
    </motion.span>
  );
}

interface AnimatedTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

export function AnimatedText({ text, className = '', style }: AnimatedTextProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.92', 'center 0.45'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.2,
    restDelta: 0.001,
  });

  const words = text.split(' ');
  const totalWords = words.length;

  return (
    <p
      ref={containerRef}
      className={`transform-gpu ${className}`}
      style={style}
    >
      {words.map((word, idx) => {
        const start = idx / totalWords;
        const end = Math.min(1, (idx + 1.6) / totalWords);
        return (
          <React.Fragment key={`word-${idx}`}>
            <AnimatedWord
              word={word}
              progress={smoothProgress}
              range={[start, end]}
            />
            {idx < totalWords - 1 && ' '}
          </React.Fragment>
        );
      })}
    </p>
  );
}
