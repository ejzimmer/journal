const TILE_SIZE = 8;
const PIXEL_SIZE = 6;
const TILE_DURATION = 1100;
const SWEEP_DURATION = 900;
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
  snapshot.style.margin = '0';
  return snapshot;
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
  const driftX = 40 + Math.random() * 110;
  const driftY = -10 - Math.random() * 45;
  const spin = (Math.random() - 0.5) * 40;
  const shrink = 0.6 + Math.random() * 0.3;

  return tile.animate(
    [
      { filter: 'none', transform: 'none', opacity: 1, offset: 0 },
      {
        filter: `url(#${FILTER_ID})`,
        transform: 'none',
        opacity: 1,
        offset: 0.18,
      },
      {
        filter: `url(#${FILTER_ID})`,
        transform: `translate(${driftX}px, ${driftY}px) rotate(${spin}deg) scale(${shrink})`,
        opacity: 0,
        offset: 1,
      },
    ],
    {
      duration: TILE_DURATION,
      delay: sweepDelay + jitter + centreDelay,
      easing: 'cubic-bezier(0.4, 0, 0.8, 0.6)',
      fill: 'both',
    },
  );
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
      const tile = document.createElement('div');
      tile.className = 'pixel-dissolve-tile';
      const left = column * TILE_SIZE;
      const top = row * TILE_SIZE;
      tile.style.clipPath = `inset(${top}px ${offsetWidth - left - TILE_SIZE}px ${offsetHeight - top - TILE_SIZE}px ${left}px)`;
      tile.append(snapshot.cloneNode(true));
      tiles.push(tile);
    }
  }
  layer.append(...tiles);
  element.after(layer);
  element.style.visibility = 'hidden';

  const animations = tiles.map((tile, index) =>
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
