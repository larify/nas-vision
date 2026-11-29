'use client';

import Image from 'next/image';
import type { Ref } from 'react';
import { useTranslations } from 'next-intl';
import { useSortable } from '@dnd-kit/react/sortable';
import { Eye, KeyRound, Menu, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AppItem } from '@/lib/services/apps';

function AppRowActions({
  name,
  pending,
  removing,
  deleting,
  disabled,
  onDelete,
  handleRef,
}: {
  name: string;
  pending: boolean;
  removing: boolean;
  deleting: boolean;
  disabled: boolean;
  onDelete: () => void;
  handleRef?: Ref<HTMLButtonElement>;
}) {
  const t = useTranslations();

  return pending && removing ? (
    <Button
      variant="ghost"
      disabled={deleting}
      onClick={onDelete}
      aria-label={t('apps.confirmDeleteNamed', { name })}
      className="self-stretch rounded-lg bg-[#ff3b30] px-4 text-white hover:bg-[#ff3b30]/85 hover:text-white"
    >
      {deleting ? t('common.deleting') : t('common.delete')}
    </Button>
  ) : handleRef ? (
    <Button
      variant="ghost"
      size="icon-sm"
      ref={handleRef}
      disabled={disabled}
      title={t('apps.dragHint')}
      aria-label={t('apps.reorderNamed', { name })}
      className="cursor-grab touch-none text-white/55 hover:bg-white/12 hover:text-white active:cursor-grabbing"
    >
      <Menu aria-hidden />
    </Button>
  ) : null;
}

type AppRowProps = {
  app: AppItem;
  disabled: boolean;
  onEdit: (app: AppItem) => void;
  removing: boolean;
  pending: boolean;
  deleting: boolean;
  onRemove: () => void;
  onDelete: () => void;
  onTogglePermission?: () => void;
};

export function SortableAppRow({ index, ...props }: AppRowProps & { index: number }) {
  const { ref, handleRef, isDragging } = useSortable({ id: props.app.id, index, disabled: props.disabled });

  return <AppRow {...props} drag={{ ref, handleRef, isDragging }} />;
}

export function AppRow({
  app,
  disabled,
  onEdit,
  removing,
  pending,
  deleting,
  onRemove,
  onDelete,
  onTogglePermission,
  drag,
}: AppRowProps & {
  drag?: { ref: Ref<HTMLDivElement>; handleRef: Ref<HTMLButtonElement>; isDragging: boolean };
}) {
  const t = useTranslations();
  const isDragging = drag?.isDragging ?? false;
  const isPublic = app.permission === 'public';
  const visibilityLabel = t('apps.toggleVisibilityNamed', {
    name: app.name,
    permission: t(isPublic ? 'apps.signedInOnly' : 'apps.public'),
  });

  return (
    <div
      ref={drag?.ref}
      className={`flex items-center gap-3.5 px-4 py-2.5 transition-colors hover:bg-white/6 ${isDragging ? 'relative z-10 rounded-xl bg-white/15 shadow-xl' : ''}`}
    >
      <div
        className={`shrink-0 overflow-hidden transition-[width,margin,opacity] duration-200 motion-reduce:transition-none ${removing ? 'w-6 opacity-100' : '-mr-3.5 w-0 opacity-0'}`}
      >
        {removing ? (
          <button
            type="button"
            aria-label={t('apps.deleteNamed', { name: app.name })}
            aria-expanded={pending}
            disabled={deleting}
            onClick={onRemove}
            className="flex size-6 cursor-pointer items-center justify-center rounded-full bg-[#ff3b30] text-white outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-50"
          >
            <Minus aria-hidden className="size-4" strokeWidth={3} />
          </button>
        ) : null}
      </div>
      <button
        type="button"
        disabled={removing || disabled}
        onClick={() => onEdit(app)}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
      >
        {app.image ? (
          <Image
            src={app.image}
            alt=""
            width={40}
            height={40}
            unoptimized
            loading="eager"
            className="size-10 shrink-0 rounded-md object-cover"
          />
        ) : (
          <span aria-hidden className="size-10 shrink-0 rounded-md bg-white/10" />
        )}

        <span className="min-w-0 flex-1 truncate text-sm">{app.name}</span>
      </button>

      {onTogglePermission ? (
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={disabled || removing || isDragging}
          onClick={onTogglePermission}
          title={`${t(isPublic ? 'apps.public' : 'apps.signedInOnly')} · ${visibilityLabel}`}
          aria-label={visibilityLabel}
          aria-pressed={isPublic}
          className="shrink-0 text-white/55 hover:bg-white/12 hover:text-white"
        >
          {isPublic ? <Eye aria-hidden /> : <KeyRound aria-hidden />}
        </Button>
      ) : null}

      <AppRowActions
        name={app.name}
        pending={pending}
        removing={removing}
        deleting={deleting}
        disabled={disabled}
        onDelete={onDelete}
        handleRef={drag?.handleRef}
      />
    </div>
  );
}
