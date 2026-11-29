import { ComponentType, KeyboardEvent, useEffect, useRef } from 'react';
import { DraggableListItem } from 'shared/drag-and-drop/DraggableListItem';
import { Destination, draggableTypeKey } from 'shared/drag-and-drop/types';
import { MediaDetails } from './types';
import { useMediaStorage } from './MediaStorageContext';
import { Spine, SpineAppearance } from './Spine';
import { SpineCopy } from './SpineCopy';
import { StatusPicker } from './StatusPicker';
import { useFormToggle } from 'shared/controls/useFormToggle';
import { useAnchoredPopover } from 'shared/controls/useAnchoredPopover';

export type MediaEditFormProps<T extends MediaDetails> = {
  item: T;
  isOpen: boolean;
  onCancel: () => void;
};

export type StatusConfig<T extends MediaDetails, S extends string> = {
  nextStatuses: Record<S, readonly [S, ...S[]]>;
  spineStatus: Record<S, 'todo' | 'active' | 'done'>;
  glyph: Record<S, string>;
  getStatus: (item: T) => S;
  setStatus: (item: T, status: S) => T;
  getAuthor?: (item: T) => string | undefined;
};

const SPINE_DRAGGABLE_TYPE = 'spine';

const MOVE_KEYS = 'ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight';

function getMoveDestination(
  event: KeyboardEvent,
  isFirst: boolean,
  isLast: boolean,
): Destination | undefined {
  if (event.key === 'ArrowLeft' && !isFirst) {
    return event.shiftKey ? 'start' : 'previous';
  }
  if (event.key === 'ArrowRight' && !isLast) {
    return event.shiftKey ? 'end' : 'next';
  }
}

function readSpineAppearance(data: Record<string | symbol, unknown>) {
  return data.appearance as SpineAppearance;
}

function getSpineHeight(title: string) {
  return 178 + Math.min(34, Math.round(title.length * 1.5));
}

type MediaSpineProps<T extends MediaDetails, S extends string> = {
  item: T;
  bandHue?: number;
  hue: number;
  config: StatusConfig<T, S>;
  EditForm: ComponentType<MediaEditFormProps<T>>;
  listId?: string;
  isDraggable: boolean;
  isFirst: boolean;
  isLast: boolean;
  onMove: (destination: Destination) => void;
};

export function MediaSpine<T extends MediaDetails, S extends string>({
  item,
  bandHue,
  hue,
  config,
  EditForm,
  listId,
  isDraggable,
  isFirst,
  isLast,
  onMove,
}: MediaSpineProps<T, S>) {
  const { updateMedia } = useMediaStorage();
  const { isFormOpen, triggerRef, openForm, closeForm } = useFormToggle();
  const refocusAfterMoveRef = useRef(false);
  const statusPopover = useAnchoredPopover();

  useEffect(() => {
    if (!refocusAfterMoveRef.current) return;
    refocusAfterMoveRef.current = false;
    triggerRef.current?.focus();
  });

  const moveOnArrowKey = (event: KeyboardEvent) => {
    if (!isDraggable) return;
    const destination = getMoveDestination(event, isFirst, isLast);
    if (!destination) return;

    event.preventDefault();
    refocusAfterMoveRef.current = true;
    onMove(destination);
  };

  const status = config.getStatus(item);
  const nextStatuses = config.nextStatuses[status];
  const hasChoice = nextStatuses.length > 1;
  const author = config.getAuthor?.(item);

  const updateStatus = (nextStatus: S) => {
    updateMedia(config.setStatus(item, nextStatus));
  };

  const appearance: SpineAppearance = {
    status: config.spineStatus[status],
    hue,
    bandHue,
    minHeight: getSpineHeight(item.title),
    title: item.title,
    author,
    glyph: config.glyph[status],
  };

  const spine = (
    <Spine
      {...appearance}
      titleAriaLabel={`${item.title}${author ? `, ${author}` : ''}, ${status}`}
      statusAriaLabel={`${item.title}: ${status}. Change to ${nextStatuses.join(' or ')}`}
      titleRef={triggerRef}
      onTitleClick={openForm}
      onStatusClick={
        hasChoice ? undefined : () => updateStatus(nextStatuses[0])
      }
      statusPopoverTriggerProps={
        hasChoice ? statusPopover.triggerProps : undefined
      }
      onTitleKeyDown={moveOnArrowKey}
      titleKeyShortcuts={isDraggable ? MOVE_KEYS : undefined}
    />
  );
  const editForm = (
    <EditForm item={item} isOpen={isFormOpen} onCancel={closeForm} />
  );
  const statusPicker = hasChoice && (
    <StatusPicker
      popoverProps={statusPopover.popoverProps}
      options={nextStatuses.map((nextStatus) => ({
        status: nextStatus,
        glyph: config.glyph[nextStatus],
      }))}
      onSelect={updateStatus}
      onClose={statusPopover.closePopover}
    />
  );

  if (!isDraggable || !listId) {
    return (
      <li className="spine-item">
        {spine}
        {statusPicker}
        {editForm}
      </li>
    );
  }

  return (
    <DraggableListItem
      className="spine-item"
      getData={() => ({
        [draggableTypeKey]: SPINE_DRAGGABLE_TYPE,
        id: item.id,
        parentId: listId,
        appearance,
      })}
      isDroppable={(data) =>
        data[draggableTypeKey] === SPINE_DRAGGABLE_TYPE &&
        data.parentId === listId
      }
      allowedEdges={['left', 'right']}
      dragHandle={spine}
      dragPreview={
        <SpineCopy appearance={appearance} className="spine-drag-preview" />
      }
      renderDropIndicator={(sourceData, edge) => (
        <SpineCopy
          appearance={readSpineAppearance(sourceData)}
          className={`spine-drop-ghost ${edge}`}
        />
      )}
    >
      {statusPicker}
      {editForm}
    </DraggableListItem>
  );
}
