import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { LiquidGlass } from '@/components/common/LiquidGlass';
import { MarqueeText } from '@/components/common/MarqueeText';
import { cn } from '@/lib/utils';
import vinyl from '../../assets/vinyl.svg';
import { useNavidromeTranslations } from '../../i18n/useTranslations';
import { usePlaybackStore } from '../../stores/context';
import Cover from '../Cover';
import PlayerControls from './PlayerControls';
import ProgressControl from './ProgressControl';

function MiniProgress() {
  const { playback, time, duration, seek, disabled } = usePlaybackStore(
    useShallow((state) => ({
      playback: state.playback,
      time: state.time,
      duration: state.duration,
      seek: state.seek,
      disabled: !state.queue[state.index],
    })),
  );

  return <ProgressControl key={playback} time={time} length={duration} disabled={disabled} onSeek={seek} fullWidth />;
}

type MiniPlayerProps = {
  expanded: boolean;
  onToggle: () => void;
  onRestore: () => void;
};

export default function MiniPlayer({ expanded, onToggle, onRestore }: MiniPlayerProps) {
  const t = useNavidromeTranslations();
  const insidePress = useRef<PointerEvent | null>(null);

  useEffect(() => {
    if (!expanded) {
      return;
    }

    const collapseOutside = (event: PointerEvent) => {
      if (event !== insidePress.current) {
        onToggle();
      }
    };

    document.addEventListener('pointerdown', collapseOutside);

    return () => document.removeEventListener('pointerdown', collapseOutside);
  }, [expanded, onToggle]);

  const { song, playing, toggle, error } = usePlaybackStore(
    useShallow((state) => ({
      song: state.queue[state.index],
      playing: state.playing,
      toggle: state.toggle,
      error: state.error,
    })),
  );
  const title = song ? song.name || t('common.unnamed') : t('player.chooseSong');
  const fallback = <Image src={vinyl} alt="" fill unoptimized draggable={false} className="object-contain" />;
  const Icon = playing ? Pause : Play;

  return (
    <div
      onPointerDownCapture={(event) => {
        // 音量面板通过 Portal 渲染，仍属于播放器内部。
        insidePress.current = event.nativeEvent;
      }}
      className="w-max max-w-[min(280px,calc(100vw-24px))] min-w-[min(144px,calc(100vw-24px))]"
    >
      {/* 保留收起时的自然宽度，让面板能在两个确定宽度之间过渡。 */}
      <span
        aria-hidden
        className="invisible block h-0 overflow-hidden pr-[4.125rem] text-sm font-medium whitespace-nowrap"
      >
        {title}
      </span>
      <div className="w-0 min-w-full">
        <LiquidGlass
          className={cn(
            'left-1/2 -translate-x-1/2 motion-safe:transition-[width,border-radius] motion-safe:duration-400 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]',
            expanded ? 'w-[min(360px,calc(100vw-24px))] rounded-[34px]' : 'w-full rounded-[22px]',
          )}
          contentClassName="flex flex-col items-center"
        >
          <div
            className={cn(
              'relative w-full motion-safe:transition-[padding] motion-safe:duration-300 motion-safe:ease-out',
              expanded ? 'px-5 pt-4' : 'p-1 pr-4',
            )}
          >
            <button
              type="button"
              className="absolute inset-0 cursor-pointer rounded-[inherit] focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none focus-visible:ring-inset"
              aria-label={t(expanded ? 'common.restore' : 'player.expand')}
              aria-expanded={expanded ? undefined : false}
              onClick={expanded ? onRestore : onToggle}
            />
            <div
              className={cn(
                'pointer-events-none relative flex w-full items-center motion-safe:transition-[gap] motion-safe:duration-300',
                expanded ? 'gap-3' : 'gap-2.5',
              )}
            >
              <span
                className={cn(
                  'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full motion-safe:transition-[width,height] motion-safe:duration-300 motion-safe:ease-out',
                  expanded ? 'size-13' : 'size-9',
                )}
              >
                <span
                  data-playing={playing}
                  className="relative size-full animate-spin rounded-full [animation-duration:20s] [animation-play-state:paused] data-[playing=true]:[animation-play-state:running] motion-reduce:animate-none"
                >
                  {song ? (
                    <Cover key={song.coverArt ?? song.id} item={song} className="rounded-full" fallback={fallback} />
                  ) : (
                    fallback
                  )}
                </span>
                {!expanded && song ? (
                  <button
                    type="button"
                    className="pointer-events-auto absolute grid size-6 cursor-pointer place-items-center rounded-full bg-transparent text-white/75 hover:text-white focus-visible:ring-2 focus-visible:ring-white"
                    aria-label={t(playing ? 'player.pause' : 'player.play')}
                    onClick={toggle}
                  >
                    <Icon aria-hidden className="size-4 drop-shadow-sm" fill="currentColor" />
                  </button>
                ) : null}
              </span>
              <div className="min-w-0 grow">
                <MarqueeText
                  key={title}
                  text={title}
                  className="text-sm font-medium"
                  animationClassName="animate-marquee [animation-iteration-count:infinite]"
                />
                <span
                  aria-hidden={!expanded}
                  className={cn(
                    'block truncate text-xs text-white/65 motion-safe:transition-[height,opacity,margin] motion-safe:duration-200',
                    expanded ? 'mt-1 h-4 opacity-100' : 'h-0 opacity-0',
                  )}
                  role={error ? 'alert' : undefined}
                >
                  {error ? t(`player.${error}`) : song?.artist || t('player.idle')}
                </span>
              </div>
            </div>
          </div>
          <div
            inert={!expanded}
            className={cn(
              'relative grid w-full grid-cols-1 motion-safe:transition-[grid-template-rows,opacity,translate] motion-safe:duration-300 motion-safe:ease-out',
              expanded ? 'translate-y-0 grid-rows-[1fr] opacity-100' : '-translate-y-2 grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="flex min-h-0 min-w-0 flex-col items-center overflow-hidden px-5">
              <div className="w-full shrink-0">
                <MiniProgress />
              </div>
              <div className="shrink-0 pb-3">
                <PlayerControls />
              </div>
            </div>
          </div>
        </LiquidGlass>
      </div>
    </div>
  );
}
