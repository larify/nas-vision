import { useEffect } from 'react';
import { useDynamicIsland } from '@/hooks/useDynamicIsland';
import { useWindow } from '@/hooks/useWindow';
import MiniPlayer from '../components/Player/MiniPlayer';
import { StoresContext, useStores } from '../stores/context';

export default function useMiniPlayer() {
  const { register, unmount } = useDynamicIsland();
  const { state, restore } = useWindow();
  const stores = useStores();

  useEffect(() => {
    if (state !== 'minimized') {
      unmount('navidrome');

      return;
    }

    const render = (expanded: boolean, onToggle: () => void) => (
      <StoresContext.Provider value={stores}>
        <MiniPlayer expanded={expanded} onToggle={onToggle} onRestore={restore} />
      </StoresContext.Provider>
    );

    register([
      {
        name: 'navidrome',
        mini: ({ activate }) => render(false, activate),
        active: ({ deactivate }) => render(true, deactivate),
      },
    ]);
  }, [register, unmount, state, restore, stores]);
}
