'use client';

import type { ReactNode } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { usePathname } from '@/i18n/routing';

export const GALLERY_EASE = [0.22, 1, 0.36, 1] as const;

export const PAGE_TRANSITION = {
  duration: 0.44,
  ease: GALLERY_EASE,
} as const;

export const PANEL_ENTER_TRANSITION = {
  duration: 0.4,
  ease: GALLERY_EASE,
} as const;

export const PANEL_EXIT_TRANSITION = {
  duration: 0.28,
  ease: GALLERY_EASE,
} as const;

export function ShowroomMotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/**
 * Unifies the gentle editorial page-entrance settle across every route in the showroom
 * when navigating via the main menu or links.
 */
export function PageEntranceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      key={pathname}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={PAGE_TRANSITION}
    >
      {children}
    </motion.div>
  );
}

/**
 * Gentle viewport-triggered vertical settle for below-the-fold gallery bands.
 */
export function GalleryReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.46, delay, ease: GALLERY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
