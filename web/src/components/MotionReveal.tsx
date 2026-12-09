'use client';

import { ReactNode } from 'react';
import { motion, MotionConfig } from 'framer-motion';

export function MotionReveal({
  children,
  delay = 0,
  className = ''
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{
          type: 'spring',
          stiffness: 260,
          damping: 22,
          delay
        }}
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
