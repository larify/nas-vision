'use client';

import { useDynamicIslandStore } from '@/stores/dynamic-island';

export function DynamicIsland() {
  const apps = useDynamicIslandStore((state) => state.apps);

  const activeId = useDynamicIslandStore((state) => state.activeId);
  const activate = useDynamicIslandStore((state) => state.activate);
  const deactivate = useDynamicIslandStore((state) => state.deactivate);

  if (!apps.length) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(12px,env(safe-area-inset-top))] z-40 flex flex-col items-center gap-2">
      {apps.map(({ id, app }) => (
        <div
          key={id}
          data-island-app={app.name}
          className="motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-90 motion-safe:slide-in-from-top-4 pointer-events-auto motion-safe:duration-300"
        >
          {activeId === id && app.active
            ? app.active({ deactivate: () => deactivate(id) })
            : app.active
              ? app.mini({ activate: () => activate(id) })
              : app.mini()}
        </div>
      ))}
    </div>
  );
}
