import { RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { PileBall } from './pileBalls';
import { BowlWorld, PlacedBall, createSettledBowlWorld } from './bowlWorld';
import { BALL_SIZE, SMALL_SCREEN_BALL_SIZE } from './drawPile';
import { SMALL_SCREEN_QUERY, useMediaQuery } from 'shared/useMediaQuery';
import { YarnPileCanvas } from './YarnPileCanvas';
import {
  advanceTween,
  createTween,
  getTweenValue,
  isTweenRunning,
  retargetTween,
} from './tween';

const BOWL_MARGIN = 0.3;
const RIM_DEPTH_TO_RADIUS = 0.12;
const HEADROOM_DURATION = 0.5;

function useElementWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measureWidth = () => setWidth(element.getBoundingClientRect().width);
    measureWidth();

    const observer = new ResizeObserver(measureWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

const isReducedMotionPreferred = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function createPouringBowlWorld(balls: PileBall[]) {
  const world = new BowlWorld(balls);
  world.pourBalls(balls);
  return world;
}

function getTopOfPouredPile(balls: PileBall[]) {
  const world = createPouringBowlWorld(balls);
  world.settle();
  return world.getTopOfPile();
}

function createBowlWorld(balls: PileBall[]) {
  if (isReducedMotionPreferred()) {
    const world = createSettledBowlWorld(balls);
    return { world, restingPileTop: world.getTopOfPile() };
  }

  return {
    world: createPouringBowlWorld(balls),
    restingPileTop: getTopOfPouredPile(balls),
  };
}

function useAnimatedBalls(
  world: BowlWorld,
  balls: PileBall[],
  restingPileTop: number,
) {
  const [frame, setFrame] = useState(() => ({
    balls: world.getBalls(),
    pileTop: restingPileTop,
  }));
  const pileTopRef = useRef(createTween(frame.pileTop, HEADROOM_DURATION));

  useEffect(() => {
    world.syncBalls(balls);

    let frameId = 0;
    let lastTime = performance.now();
    const showNextFrame = (time: number) => {
      const seconds = (time - lastTime) / 1000;
      lastTime = time;
      world.advance(seconds);

      const pileTop = pileTopRef.current;
      const restingTop = world.isAtRest()
        ? Math.min(pileTop.to, world.getTopOfPile())
        : pileTop.to;
      pileTopRef.current = advanceTween(
        retargetTween(pileTop, restingTop),
        seconds,
      );

      setFrame({
        balls: world.getBalls(),
        pileTop: getTweenValue(pileTopRef.current),
      });
      if (!world.isAtRest() || isTweenRunning(pileTopRef.current)) {
        frameId = requestAnimationFrame(showNextFrame);
      }
    };
    frameId = requestAnimationFrame(showNextFrame);

    return () => cancelAnimationFrame(frameId);
  }, [world, balls]);

  return frame;
}

function placeBowlScene(
  world: BowlWorld,
  balls: PlacedBall[],
  pileTop: number,
  width: number,
  maxUnitSize: number,
) {
  const rimDepth = world.radius * RIM_DEPTH_TO_RADIUS;
  const top = Math.min(pileTop, -rimDepth) - BOWL_MARGIN;
  const unitSize = Math.min(maxUnitSize, width / (2 * world.tableHalfWidth));
  const originX = width / 2;
  const originY = -top * unitSize;

  return {
    balls: balls.map((ball) => ({
      ...ball,
      x: originX + ball.x * unitSize,
      y: originY + ball.y * unitSize,
      size: ball.size * unitSize,
    })),
    bowl: {
      x: originX,
      y: originY,
      radius: world.radius * unitSize,
      baseRadius: world.baseRadius * unitSize,
      depth: world.depth * unitSize,
      rimDepth: rimDepth * unitSize,
      tableHalfWidth: world.tableHalfWidth * unitSize,
    },
    height: (world.depth + BOWL_MARGIN - top) * unitSize,
  };
}

type YarnPileProps = { balls: PileBall[] };

export function YarnPile({ balls }: YarnPileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(containerRef);
  const isSmallScreen = useMediaQuery(SMALL_SCREEN_QUERY);
  const maxUnitSize = isSmallScreen ? SMALL_SCREEN_BALL_SIZE : BALL_SIZE;
  const [{ world, restingPileTop }] = useState(() => createBowlWorld(balls));
  const frame = useAnimatedBalls(world, balls, restingPileTop);
  const scene = useMemo(
    () => placeBowlScene(world, frame.balls, frame.pileTop, width, maxUnitSize),
    [world, frame, width, maxUnitSize],
  );

  return (
    <div ref={containerRef} className="yarn-pile">
      <YarnPileCanvas
        balls={scene.balls}
        bowl={scene.bowl}
        width={width}
        height={scene.height}
      />
    </div>
  );
}
