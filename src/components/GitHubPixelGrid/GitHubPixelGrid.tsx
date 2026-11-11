import React, {
  useEffect,
  useId,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import styles from './GitHubPixelGrid.module.css';

/**
 * Characteristic GitHub Homepage Color Palette
 * Direct extraction from github.com marketing assets
 */
export const GITHUB_COLORS = {
  // Characteristic GitHub Green Accent
  greenDark: '#08872B',
  greenMedium: '#0FBF3E',
  greenLight: '#5FED83',
  // Blues
  blue: '#5FB9FF',
  blueLight: '#8DD6FF',
  // Purple
  purple: '#C898FD',
  // Orange & Amber
  orange: '#DA7210',
  amber: '#F0883E',
  // Backgrounds & Grid
  bgDark: '#0F1511',
  bgDarkAlt: '#040d21',
  gridDark: '#262C28',
  gridDarkSubtle: 'rgba(255, 255, 255, 0.08)',
} as const;

export const DEFAULT_PIXEL_PALETTE: readonly string[] = [
  GITHUB_COLORS.greenLight,
  GITHUB_COLORS.purple,
  GITHUB_COLORS.orange,
  GITHUB_COLORS.blueLight,
  GITHUB_COLORS.greenMedium,
  GITHUB_COLORS.blue,
  GITHUB_COLORS.greenDark,
];

// 2x2 Corner Dots Pattern from github.com
const CORNER_DOTS_DEF = {
  left: [
    { x: 0, y: 0, color: '#5FED83' }, // greenLight
    { x: 1, y: 0, color: '#08872B' }, // greenDark
    { x: 1, y: 1, color: '#C898FD' }, // purple
    { x: 0, y: 1, color: '#5FB9FF' }, // blue
  ],
  right: [
    { x: 0, y: 0, color: '#DA7210' }, // orange
    { x: 0, y: 1, color: '#08872B' }, // greenDark
    { x: 1, y: 1, color: '#5FB9FF' }, // blue
    { x: 1, y: 0, color: '#F0883E' }, // amber
  ],
};

export interface GitHubPixelGridProps {
  /**
   * Theme mode: 'dark' (GitHub deep background) or 'light'
   * @default 'dark'
   */
  theme?: 'dark' | 'light';

  /**
   * Custom background color. Defaults to GitHub's #0F1511 (dark) or transparent
   */
  backgroundColor?: string;

  /**
   * Custom grid line color. Defaults to GitHub's #262C28
   */
  gridLineColor?: string;

  /**
   * Color palette used for animated pixels (green, blue, purple, orange, etc.)
   */
  pixelPalette?: string[];

  /**
   * Approximate grid cell size in pixels. GitHub targets ~10px.
   * @default 10
   */
  targetCellSize?: number;

  /**
   * Enable the signature 2x2 pulsing corner dot clusters
   * @default true
   */
  hasCornerDots?: boolean;

  /**
   * Enable interactive cursor trail that lights up pixels under the pointer
   * @default true
   */
  hasCursorTrail?: boolean;

  /**
   * Enable autonomous small colored pixels/packets moving across the grid
   * @default true
   */
  hasMovingStreams?: boolean;

  /**
   * Maximum number of concurrent moving pixel streams
   * @default 6
   */
  maxConcurrentStreams?: number;

  /**
   * Speed of moving streams in milliseconds per grid step
   * @default 100
   */
  streamStepMs?: number;

  /**
   * Blend gradient fade style: 'top' (fades in at top), 'vertical', 'radial', or 'none'
   * @default 'top'
   */
  fadeMask?: 'top' | 'vertical' | 'radial' | 'none';

  /**
   * Respect user prefers-reduced-motion OS accessibility setting
   * @default true
   */
  respectReducedMotion?: boolean;

  /**
   * Optional custom className for outer wrapper
   */
  className?: string;

  /**
   * Optional inline styles for outer wrapper
   */
  style?: React.CSSProperties;

  /**
   * Optional children content to display on top of the grid
   */
  children?: React.ReactNode;
}

interface CursorPixel {
  id: number;
  x: number;
  y: number;
  color: string;
  exiting: boolean;
}

interface StreamParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  trailLength: number;
  history: Array<{ x: number; y: number; opacity: number }>;
  stepsRemaining: number;
  turnAtStep: number;
  stepCount: number;
}

/**
 * Calculates optimal whole-number column and row counts to fit the container seamlessly
 * Recreated from GitHub's internal `da(width, height)` algorithm
 */
function calculateGridDimensions(
  width: number,
  height: number,
  targetCellSize = 10
) {
  if (width <= 0 || height <= 0) {
    return { cellSizePx: 0, colCount: 0, rowCount: 0 };
  }
  const colCount = Math.max(1, Math.ceil(width / targetCellSize));
  const cellSizePx = width / colCount;
  const rowCount = Math.max(1, Math.ceil(height / cellSizePx));

  return { cellSizePx, colCount, rowCount };
}

export const GitHubPixelGrid: React.FC<GitHubPixelGridProps> = ({
  theme = 'dark',
  backgroundColor,
  gridLineColor,
  pixelPalette = DEFAULT_PIXEL_PALETTE,
  targetCellSize = 10,
  hasCornerDots = true,
  hasCursorTrail = true,
  hasMovingStreams = true,
  maxConcurrentStreams = 6,
  streamStepMs = 90,
  fadeMask = 'top',
  respectReducedMotion = true,
  className = '',
  style = {},
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rawId = useId();
  const cleanId = useMemo(() => rawId.replace(/[:]/g, ''), [rawId]);
  const patternId = `gh-grid-pattern-${cleanId}`;
  const gradientId = `gh-grid-gradient-${cleanId}`;

  // Theme defaults
  const resolvedBg =
    backgroundColor || (theme === 'dark' ? GITHUB_COLORS.bgDark : '#f6f8fa');
  const resolvedGrid =
    gridLineColor ||
    (theme === 'dark' ? GITHUB_COLORS.gridDark : 'rgba(0, 0, 0, 0.08)');

  // Dimensions
  const [dimensions, setDimensions] = useState({
    cellSizePx: 0,
    colCount: 0,
    rowCount: 0,
  });
  const { cellSizePx, colCount, rowCount } = dimensions;

  // Accessibility: prefers-reduced-motion
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  useEffect(() => {
    if (!respectReducedMotion || typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [respectReducedMotion]);

  const animationsEnabled = !prefersReducedMotion;

  // IntersectionObserver to pause when offscreen (power efficiency)
  const [isVisible, setIsVisible] = useState(true);
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Responsive ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateDimensions = (rect: { width: number; height: number }) => {
      const { width, height } = rect;
      const next = calculateGridDimensions(width, height, targetCellSize);
      setDimensions((prev) =>
        prev.colCount === next.colCount &&
        prev.rowCount === next.rowCount &&
        prev.cellSizePx === next.cellSizePx
          ? prev
          : next
      );
    };

    updateDimensions(el.getBoundingClientRect());

    const ro = new ResizeObserver(([entry]) => {
      if (entry) {
        updateDimensions(entry.contentRect);
      }
    });
    ro.observe(el);

    return () => ro.disconnect();
  }, [targetCellSize]);

  // ----------------------------------------------------
  // INTERACTIVE CURSOR TRAIL (Reversed from GitHub's dc)
  // ----------------------------------------------------
  const [trailPixels, setTrailPixels] = useState<CursorPixel[]>([]);
  const trailIdCounter = useRef(0);
  const activeTrailIds = useRef<number[]>([]);
  const activePositions = useRef<Set<number>>(new Set());
  const timerMap = useRef<Map<number, { exit: number; removal: number }>>(
    new Map()
  );
  const lastHoveredCell = useRef<{ x: number; y: number } | null>(null);

  const cleanupPixel = useCallback((id: number) => {
    const timers = timerMap.current.get(id);
    if (timers) {
      window.clearTimeout(timers.exit);
      window.clearTimeout(timers.removal);
      timerMap.current.delete(id);
    }
  }, []);

  const removePixel = useCallback(
    (id: number, posIndex: number) => {
      cleanupPixel(id);
      activePositions.current.delete(posIndex);
      activeTrailIds.current = activeTrailIds.current.filter((item) => item !== id);
      setTrailPixels((prev) => prev.filter((item) => item.id !== id));
    },
    [cleanupPixel]
  );

  const spawnCursorPixel = useCallback(
    (x: number, y: number) => {
      if (colCount <= 0 || rowCount <= 0) return;
      const posIndex = y * colCount + x;
      if (activePositions.current.has(posIndex)) return;

      trailIdCounter.current += 1;
      const id = trailIdCounter.current;
      const duration = 120 + Math.random() * 120; // 120ms - 240ms duration

      activePositions.current.add(posIndex);

      const exitTimer = window.setTimeout(() => {
        setTrailPixels((prev) =>
          prev.map((p) => (p.id === id ? { ...p, exiting: true } : p))
        );
      }, duration);

      const removalTimer = window.setTimeout(() => {
        removePixel(id, posIndex);
      }, duration + 150);

      timerMap.current.set(id, { exit: exitTimer, removal: removalTimer });
      activeTrailIds.current.push(id);

      // Enforce max active trail length (GitHub defaults to 48)
      const overflow = activeTrailIds.current.slice(
        0,
        Math.max(0, activeTrailIds.current.length - 48)
      );
      if (overflow.length > 0) {
        activeTrailIds.current = activeTrailIds.current.slice(overflow.length);
        overflow.forEach((overflowId) => cleanupPixel(overflowId));
      }

      const randomColor =
        pixelPalette[Math.floor(Math.random() * pixelPalette.length)] ||
        GITHUB_COLORS.greenLight;

      setTrailPixels((prev) => [
        ...(overflow.length
          ? prev.filter((p) => !overflow.includes(p.id))
          : prev),
        { id, x, y, color: randomColor, exiting: false },
      ]);
    },
    [colCount, rowCount, pixelPalette, cleanupPixel, removePixel]
  );

  // Pointer move handler
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!hasCursorTrail || !animationsEnabled || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (
        clientX < rect.left ||
        clientX >= rect.right ||
        clientY < rect.top ||
        clientY >= rect.bottom
      ) {
        return;
      }

      // Exact offset calculation matching GitHub's SVG centering
      const offsetX = rect.left + (rect.width - colCount * cellSizePx) / 2;
      const offsetY = rect.top + (rect.height - rowCount * cellSizePx) / 2;

      const col = Math.floor((clientX - offsetX) / cellSizePx);
      const row = Math.floor((clientY - offsetY) / cellSizePx);

      if (col < 0 || col >= colCount || row < 0 || row >= rowCount) {
        return;
      }

      if (lastHoveredCell.current?.x !== col || lastHoveredCell.current?.y !== row) {
        lastHoveredCell.current = { x: col, y: row };
        spawnCursorPixel(col, row);
      }
    },
    [
      hasCursorTrail,
      animationsEnabled,
      colCount,
      rowCount,
      cellSizePx,
      spawnCursorPixel,
    ]
  );

  const handlePointerLeave = useCallback(() => {
    lastHoveredCell.current = null;
  }, []);

  // Clean up all trail timers on unmount
  useEffect(() => {
    const currentTimerMap = timerMap.current;
    return () => {
      currentTimerMap.forEach((timers) => {
        window.clearTimeout(timers.exit);
        window.clearTimeout(timers.removal);
      });
      currentTimerMap.clear();
      activePositions.current.clear();
      activeTrailIds.current = [];
    };
  }, []);

  // ----------------------------------------------------
  // AUTONOMOUS MOVING PIXEL STREAMS (Traveling Packets)
  // ----------------------------------------------------
  const [streams, setStreams] = useState<StreamParticle[]>([]);
  const streamIdCounter = useRef(0);

  // Helper to spawn a new pixel packet traveling along grid lines
  const createNewStream = useCallback((): StreamParticle | null => {
    if (colCount <= 6 || rowCount <= 6) return null;

    streamIdCounter.current += 1;
    const id = streamIdCounter.current;

    // Pick edge or random coordinate
    const isHorizontal = Math.random() > 0.45;
    let x = 0;
    let y = 0;
    let dx = 0;
    let dy = 0;

    if (isHorizontal) {
      // Moves left-to-right or right-to-left
      dx = Math.random() > 0.5 ? 1 : -1;
      dy = 0;
      x = dx === 1 ? Math.floor(Math.random() * 4) : colCount - 1 - Math.floor(Math.random() * 4);
      y = Math.floor(Math.random() * rowCount);
    } else {
      // Moves top-to-bottom or bottom-to-top
      dx = 0;
      dy = Math.random() > 0.5 ? 1 : -1;
      x = Math.floor(Math.random() * colCount);
      y = dy === 1 ? Math.floor(Math.random() * 4) : rowCount - 1 - Math.floor(Math.random() * 4);
    }

    const color =
      pixelPalette[Math.floor(Math.random() * pixelPalette.length)] ||
      GITHUB_COLORS.greenLight;

    const trailLength = Math.floor(Math.random() * 3) + 1; // 1 to 3 trailing blocks
    const totalSteps = Math.floor(Math.random() * 25) + 18; // travel 18-42 steps
    const turnAtStep = Math.random() > 0.4 ? Math.floor(totalSteps * (0.3 + Math.random() * 0.4)) : -1;

    return {
      id,
      x,
      y,
      dx,
      dy,
      color,
      trailLength,
      history: [{ x, y, opacity: 1 }],
      stepsRemaining: totalSteps,
      turnAtStep,
      stepCount: 0,
    };
  }, [colCount, rowCount, pixelPalette]);

  // Autonomous stream step loop
  useEffect(() => {
    if (!hasMovingStreams || !animationsEnabled || !isVisible || colCount <= 0 || rowCount <= 0) {
      setStreams([]);
      return;
    }

    // Seed initial streams
    setStreams((prev) => {
      if (prev.length >= maxConcurrentStreams) return prev;
      const initial: StreamParticle[] = [];
      const count = Math.min(maxConcurrentStreams, 4);
      for (let i = 0; i < count; i++) {
        const stream = createNewStream();
        if (stream) {
          // Stagger initial progress
          stream.stepCount = Math.floor(Math.random() * 10);
          initial.push(stream);
        }
      }
      return initial;
    });

    const interval = window.setInterval(() => {
      setStreams((prevStreams) => {
        const updated: StreamParticle[] = [];

        for (const stream of prevStreams) {
          let { x, y, dx, dy, stepCount, stepsRemaining, turnAtStep } = stream;
          stepCount += 1;
          stepsRemaining -= 1;

          // Check for 90-degree turn
          if (stepCount === turnAtStep) {
            if (dx !== 0) {
              // Was horizontal, turn vertical
              dx = 0;
              dy = y > rowCount / 2 ? -1 : 1;
            } else {
              // Was vertical, turn horizontal
              dy = 0;
              dx = x > colCount / 2 ? -1 : 1;
            }
          }

          const nextX = x + dx;
          const nextY = y + dy;

          // Bounds check: if out of bounds or out of steps, stream dissolves
          if (
            nextX < 0 ||
            nextX >= colCount ||
            nextY < 0 ||
            nextY >= rowCount ||
            stepsRemaining <= 0
          ) {
            continue;
          }

          // Build history with trail opacities
          const newHistory = [
            { x: nextX, y: nextY, opacity: 1 },
            ...stream.history
              .slice(0, stream.trailLength)
              .map((h, idx) => ({
                ...h,
                opacity: Math.max(0.2, 0.7 - idx * 0.25),
              })),
          ];

          updated.push({
            ...stream,
            x: nextX,
            y: nextY,
            dx,
            dy,
            history: newHistory,
            stepCount,
            stepsRemaining,
          });
        }

        // Replenish streams if below max
        while (updated.length < maxConcurrentStreams && Math.random() > 0.3) {
          const newStream = createNewStream();
          if (newStream) {
            updated.push(newStream);
          }
        }

        return updated;
      });
    }, streamStepMs);

    return () => window.clearInterval(interval);
  }, [
    hasMovingStreams,
    animationsEnabled,
    isVisible,
    colCount,
    rowCount,
    maxConcurrentStreams,
    streamStepMs,
    createNewStream,
  ]);

  return (
    <div
      ref={containerRef}
      className={`${styles.wrapper} ${className}`}
      data-color-mode={theme}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {colCount > 0 && rowCount > 0 && (
        <svg
          aria-hidden="true"
          className={styles.svg}
          width={colCount * cellSizePx}
          height={rowCount * cellSizePx}
          viewBox={`0 0 ${colCount} ${rowCount}`}
          preserveAspectRatio="none"
        >
          <defs>
            {/* Minimalist graph-paper square pattern */}
            <pattern
              id={patternId}
              width="1"
              height="1"
              patternUnits="userSpaceOnUse"
            >
              <path
                className={styles.gridLine}
                d="M 1 0 H 0 V 1"
                stroke={resolvedGrid}
              />
            </pattern>

            {/* Gradient Fading Mask */}
            {fadeMask === 'top' && (
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={resolvedBg} stopOpacity="1" />
                <stop offset="35%" stopColor={resolvedBg} stopOpacity="0" />
                <stop offset="100%" stopColor={resolvedBg} stopOpacity="0" />
              </linearGradient>
            )}

            {fadeMask === 'vertical' && (
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={resolvedBg} stopOpacity="1" />
                <stop offset="25%" stopColor={resolvedBg} stopOpacity="0" />
                <stop offset="75%" stopColor={resolvedBg} stopOpacity="0" />
                <stop offset="100%" stopColor={resolvedBg} stopOpacity="1" />
              </linearGradient>
            )}

            {fadeMask === 'radial' && (
              <radialGradient id={gradientId} cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor={resolvedBg} stopOpacity="0" />
                <stop offset="80%" stopColor={resolvedBg} stopOpacity="0.4" />
                <stop offset="100%" stopColor={resolvedBg} stopOpacity="1" />
              </radialGradient>
            )}
          </defs>

          {/* Base Background Solid */}
          <rect width={colCount} height={rowCount} fill={resolvedBg} />

          {/* Graph-Paper Grid Lines */}
          <rect width={colCount} height={rowCount} fill={`url(#${patternId})`} />

          {/* Outer Grid Edge Border */}
          <path
            className={styles.gridLine}
            d={`M ${colCount} 0 V ${rowCount} H 0`}
            stroke={resolvedGrid}
          />

          {/* Soft Edge Fade Gradient */}
          {fadeMask !== 'none' && (
            <rect width={colCount} height={rowCount} fill={`url(#${gradientId})`} />
          )}

          {/* Characteristic GitHub Corner Dots (2x2 clusters) */}
          {hasCornerDots &&
            colCount > 4 &&
            rowCount > 4 &&
            Object.entries(CORNER_DOTS_DEF).map(([side, dots]) => (
              <g
                key={side}
                className={styles.cornerDots}
                data-animate={animationsEnabled}
                transform={`translate(${side === 'left' ? 2 : colCount - 4} 2)`}
              >
                {dots.map((dot, index) => {
                  const isStatic =
                    side === 'left' ? dot.x === dot.y : dot.x !== dot.y;
                  return (
                    <rect
                      key={`${side}-${dot.x}-${dot.y}`}
                      className={styles.cornerDot}
                      data-static={isStatic}
                      style={
                        {
                          '--corner-dot-index': index,
                        } as React.CSSProperties
                      }
                      fill={dot.color}
                      x={dot.x}
                      y={dot.y}
                      width={1}
                      height={1}
                    />
                  );
                })}
              </g>
            ))}

          {/* Autonomous Moving Pixel Streams (Staggered colored squares) */}
          {hasMovingStreams && (
            <g className={styles.movingStream}>
              {streams.map((stream) =>
                stream.history.map((hist, idx) => (
                  <rect
                    key={`stream-${stream.id}-${hist.x}-${hist.y}-${idx}`}
                    className={`${styles.streamPixel} ${styles.streamPixelActive}`}
                    fill={stream.color}
                    opacity={hist.opacity}
                    x={hist.x}
                    y={hist.y}
                    width={1}
                    height={1}
                  />
                ))
              )}
            </g>
          )}

          {/* Interactive Cursor Trail Pixels */}
          {hasCursorTrail && (
            <g className={styles.trail}>
              {trailPixels.map((pixel) => (
                <rect
                  key={`trail-${pixel.id}`}
                  className={`${styles.trailPixel} ${
                    pixel.exiting ? styles.trailPixelExiting : ''
                  }`}
                  fill={pixel.color}
                  x={pixel.x}
                  y={pixel.y}
                  width={1}
                  height={1}
                />
              ))}
            </g>
          )}
        </svg>
      )}

      {/* Foreground Content */}
      {children}
    </div>
  );
};

export default GitHubPixelGrid;
