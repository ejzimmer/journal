const TILE_SIZE = 8;
const PIXEL_SIZE = 6;
const TILE_DURATION = 1100;
const SWEEP_DURATION = 900;
const PIXELATE_DELAY = 310;
const FILTER_ID = 'pixel-dissolve-filter';

// Keeps one source pixel per PIXEL_SIZE block, then dilates it to fill the block.
const PIXELATE_FILTER = `<svg width="0" height="0">
  <filter id="${FILTER_ID}" x="0" y="0" width="1" height="1">
    <feFlood x="${PIXEL_SIZE / 2}" y="${PIXEL_SIZE / 2}" width="1" height="1" />
    <feComposite width="${PIXEL_SIZE}" height="${PIXEL_SIZE}" />
    <feTile result="grid" />
    <feComposite in="SourceGraphic" in2="grid" operator="in" />
    <feMorphology operator="dilate" radius="${PIXEL_SIZE / 2}" />
  </filter>
</svg>`;

export type Dissolve = {
  finished: Promise<void>;
  cancel: () => void;
};

function createSnapshot(element: HTMLElement) {
  const snapshot = element.cloneNode(true) as HTMLElement;
  const originalInputs = element.querySelectorAll('input');
  snapshot.querySelectorAll('input').forEach((input, index) => {
    input.setAttribute('value', originalInputs[index].value);
  });
  snapshot.removeAttribute('id');
  snapshot
    .querySelectorAll('[id]')
    .forEach((node) => node.removeAttribute('id'));
  // Every tile holds a copy of the snapshot, and hundreds of copies of the
  // same anchor names make each frame's layout take tens of milliseconds.
  snapshot.querySelectorAll('[popover]').forEach((node) => node.remove());
  snapshot
    .querySelectorAll<HTMLElement>('[style*="anchor"]')
    .forEach((node) => {
      node.style.removeProperty('anchor-name');
      node.style.removeProperty('position-anchor');
    });
  snapshot.style.margin = '0';
  return snapshot;
}

function createTileContents(
  snapshot: HTMLElement,
  left: number,
  top: number,
  width: number,
  height: number,
) {
  const contents = document.createElement('div');
  contents.className = 'pixel-dissolve-tile-contents';
  Object.assign(contents.style, {
    left: `${-left}px`,
    top: `${-top}px`,
    width: `${width}px`,
    height: `${height}px`,
  });
  contents.append(snapshot.cloneNode(true));
  return contents;
}

// The pixelated copy is filtered from the start and swapped in by visibility,
// so the browser rasterises the filter once per tile instead of every frame.
function createTile(
  snapshot: HTMLElement,
  left: number,
  top: number,
  width: number,
  height: number,
) {
  const tile = document.createElement('div');
  tile.className = 'pixel-dissolve-tile';
  Object.assign(tile.style, {
    left: `${left}px`,
    top: `${top}px`,
    width: `${TILE_SIZE}px`,
    height: `${TILE_SIZE}px`,
    transformOrigin: `${width / 2 - left}px ${height / 2 - top}px`,
  });
  const pixelated = createTileContents(snapshot, left, top, width, height);
  pixelated.style.filter = `url(#${FILTER_ID})`;
  pixelated.style.visibility = 'hidden';
  const crisp = createTileContents(snapshot, left, top, width, height);
  tile.append(pixelated, crisp);
  return tile;
}

function animateTile(
  tile: HTMLElement,
  column: number,
  row: number,
  columns: number,
  rows: number,
) {
  const sweepDelay = (column / columns) * SWEEP_DURATION;
  const jitter = Math.random() * SWEEP_DURATION * 0.45;
  const centreDelay = (Math.abs(row - rows / 2) / rows) * 80;
  const delay = sweepDelay + jitter + centreDelay;
  const driftX = 40 + Math.random() * 110;
  const driftY = -10 - Math.random() * 45;
  const spin = (Math.random() - 0.5) * 40;
  const shrink = 0.6 + Math.random() * 0.3;

  const [pixelated, crisp] = tile.children as HTMLCollectionOf<HTMLElement>;
  const swap = {
    delay: delay + PIXELATE_DELAY,
    duration: 1,
    fill: 'forwards',
  } as const;
  const showPixelated = pixelated.animate({ visibility: 'visible' }, swap);
  const hideCrisp = crisp.animate({ visibility: 'hidden' }, swap);
  const drift = tile.animate(
    [
      { transform: 'none', opacity: 1, offset: 0 },
      { transform: 'none', opacity: 1, offset: 0.18 },
      {
        transform: `translate(${driftX}px, ${driftY}px) rotate(${spin}deg) scale(${shrink})`,
        opacity: 0,
        offset: 1,
      },
    ],
    {
      duration: TILE_DURATION,
      delay,
      easing: 'cubic-bezier(0.4, 0, 0.8, 0.6)',
      fill: 'both',
    },
  );
  return [showPixelated, hideCrisp, drift];
}

export function dissolveElement(element: HTMLElement): Dissolve {
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = element;
  const layer = document.createElement('div');
  layer.className = 'pixel-dissolve';
  layer.inert = true;
  layer.innerHTML = PIXELATE_FILTER;
  Object.assign(layer.style, {
    left: `${offsetLeft}px`,
    top: `${offsetTop}px`,
    width: `${offsetWidth}px`,
    height: `${offsetHeight}px`,
  });

  const snapshot = createSnapshot(element);
  const columns = Math.ceil(offsetWidth / TILE_SIZE);
  const rows = Math.ceil(offsetHeight / TILE_SIZE);
  const tiles: HTMLElement[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      tiles.push(
        createTile(
          snapshot,
          column * TILE_SIZE,
          row * TILE_SIZE,
          offsetWidth,
          offsetHeight,
        ),
      );
    }
  }
  layer.append(...tiles);
  element.after(layer);
  element.style.visibility = 'hidden';

  const animations = tiles.flatMap((tile, index) =>
    animateTile(
      tile,
      index % columns,
      Math.floor(index / columns),
      columns,
      rows,
    ),
  );

  return {
    finished: Promise.all(animations.map(({ finished }) => finished)).then(() =>
      layer.remove(),
    ),
    cancel: () => {
      animations.forEach((animation) => animation.cancel());
      layer.remove();
      element.style.visibility = '';
    },
  };
}
