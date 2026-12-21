'use client';

import { useEffect, useId, useMemo, useRef } from 'react';
import { useDynamicIslandStore, type DynamicIslandApp } from '@/stores/dynamic-island';

export type { DynamicIslandApp } from '@/stores/dynamic-island';

export function useDynamicIsland() {
  const owner = useId();
  const mounted = useRef(false);
  const register = useDynamicIslandStore((state) => state.register);
  const unmount = useDynamicIslandStore((state) => state.unmount);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      unmount(owner);
    };
  }, [owner, unmount]);

  return useMemo(
    () => ({
      register: (apps: DynamicIslandApp[]) => {
        if (mounted.current) {
          register(owner, apps);
        }
      },
      unmount: (name: string) => unmount(owner, name),
    }),
    [owner, register, unmount],
  );
}
