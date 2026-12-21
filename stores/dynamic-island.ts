import type { ReactNode } from 'react';
import { create } from 'zustand';

export type DynamicIslandApp = { name: string } & (
  | { mini: () => ReactNode; active?: never }
  | {
      mini: (actions: { activate: () => void }) => ReactNode;
      active: (actions: { deactivate: () => void }) => ReactNode;
    }
);

type IslandEntry = { id: string; owner: string; app: DynamicIslandApp };

type DynamicIslandStore = {
  apps: IslandEntry[];
  activeId: string | null;
  register: (owner: string, apps: DynamicIslandApp[]) => void;
  unmount: (owner: string, name?: string) => void;
  activate: (id: string) => void;
  deactivate: (id: string) => void;
};

function reconcile(apps: IslandEntry[], activeId: string | null) {
  return { apps, activeId: apps.some((entry) => entry.id === activeId && entry.app.active) ? activeId : null };
}

export const useDynamicIslandStore = create<DynamicIslandStore>((set) => ({
  apps: [],
  activeId: null,
  register: (owner, apps) =>
    set((state) => {
      const entries = new Map(state.apps.map((entry) => [entry.id, entry]));

      for (const app of apps) {
        const id = `${owner}:${app.name}`;

        entries.set(id, { id, owner, app });
      }

      return reconcile([...entries.values()], state.activeId);
    }),
  unmount: (owner, name) =>
    set((state) => {
      const apps = state.apps.filter(
        (entry) => entry.owner !== owner || (name !== undefined && entry.app.name !== name),
      );

      return apps.length === state.apps.length ? state : reconcile(apps, state.activeId);
    }),
  activate: (id) =>
    set((state) => (state.apps.some((entry) => entry.id === id && entry.app.active) ? { activeId: id } : state)),
  deactivate: (id) => set((state) => (state.activeId === id ? { activeId: null } : state)),
}));
