'use client';

import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useWindow } from '@/hooks/useWindow';

export function WindowMinimizedView({ children }: { children: ReactNode }) {
  const { state } = useWindow();

  return state === 'minimized' ? createPortal(children, document.body) : null;
}
