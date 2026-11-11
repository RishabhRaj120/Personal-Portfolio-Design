# GitHub Homepage Animated Pixel-Grid Effect (Recreated)

A lightweight, pixel-perfect recreation of the animated pixel-grid visual effect seen on the official [GitHub Homepage](https://github.com), built as a reusable React component with TypeScript, SVG, and CSS animations.

---

## 🎯 Visual & Architectural Analysis

Inspected directly from GitHub's production assets (`landing-pages.js`, `landing-pages.module.css`, and SVG assets):

1. **Graph-Paper Matrix**:
   - Built with an inline responsive SVG using `<pattern id="gh-grid-pattern">` with `<path d="M 1 0 H 0 V 1" stroke="#262C28" strokeWidth="0.094px" />`.
   - Uses GitHub's exact cell sizing logic (`da(width, height)`): calculates whole-number columns (~10px each) to guarantee grid squares tile seamlessly without clipping.
   - Dark background base: `#0F1511` (GitHub's dark hero canvas) or `#040d21` / `#0d1117`.

2. **Official Color Palette**:
   - `Green Dark (#08872B)`: Characteristic GitHub primary dark green.
   - `Green Medium (#0FBF3E)`: Vivid mid green.
   - `Green Light (#5FED83)`: Electric neon green.
   - `Blue (#5FB9FF)` & `Light Blue (#8DD6FF)`: High-tech accents.
   - `Purple (#C898FD)`: Lavender accent.
   - `Orange (#DA7210)` & `Amber (#F0883E)`: Warm highlight accents.

3. **Pixel Movement & Animation Layers**:
   - **Autonomous Moving Streams**: Crisp $1 \times 1$ colored squares that travel along horizontal and vertical grid tracks in smooth, staggered steps, turning corners and fading out.
   - **Interactive Pointer Trail**: Direct extraction of GitHub's cursor trail; moving your mouse illuminates grid cells that smoothly scale in (`scale(1)`) and exit (`scale(0)`) after $120\text{ms} - 240\text{ms}$ with `cubic-bezier(.3, .41, .04, 1.01)`.
   - **Corner Pulse Clusters**: GitHub's signature $2 \times 2$ colored dot clusters in the top corners with staggered $0.35\text{s}$ chasing animations (`@keyframes cornerDotChase`).

4. **Performance & Accessibility**:
   - **Zero Heavy Dependencies**: Pure React + SVG + CSS. No heavy WebGL/Three.js or Canvas overhead.
   - **Reduced Motion**: Automatically honors `prefers-reduced-motion: reduce`.
   - **Observer Optimizations**: Uses `ResizeObserver` for dynamic container resizing and `IntersectionObserver` to halt animation loops when offscreen.

---

## 🚀 Quick Start

### 1. Run Development Server
```bash
npm run dev
```

### 2. Build for Production
```bash
npm run build
```

---

## 📦 Component Usage

### Basic Hero Section
```tsx
import { GitHubPixelGrid } from './components/GitHubPixelGrid';

export function Hero() {
  return (
    <div style={{ position: 'relative', minHeight: '600px', overflow: 'hidden' }}>
      {/* Background Pixel Grid */}
      <GitHubPixelGrid
        theme="dark"
        hasCornerDots={true}
        hasCursorTrail={true}
        hasMovingStreams={true}
        maxConcurrentStreams={6}
        streamStepMs={90}
        targetCellSize={10}
        fadeMask="top"
      />

      {/* Foreground Content */}
      <div style={{ position: 'relative', zIndex: 10, padding: '4rem 2rem', textAlign: 'center' }}>
        <h1 style={{ color: '#fff', fontSize: '3rem', fontWeight: 800 }}>
          Welcome to My Portfolio
        </h1>
        <p style={{ color: '#8b949e', fontSize: '1.25rem' }}>
          Building digital experiences with craft & precision.
        </p>
      </div>
    </div>
  );
}
```

### Card or Feature Container
```tsx
import { GitHubPixelGrid } from './components/GitHubPixelGrid';

export function FeatureCard() {
  return (
    <div style={{ position: 'relative', height: '280px', borderRadius: '8px', overflow: 'hidden' }}>
      <GitHubPixelGrid
        fadeMask="radial"
        maxConcurrentStreams={3}
        targetCellSize={12}
        hasCornerDots={false}
        hasCursorTrail={true}
      />
      <div style={{ position: 'relative', zIndex: 2, padding: '1.5rem' }}>
        <h3>Interactive Feature</h3>
        <p>Hover anywhere inside this card to trigger the pixel grid.</p>
      </div>
    </div>
  );
}
```

---

## ⚙️ Component Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `theme` | `'dark' \| 'light'` | `'dark'` | Overall color mode. |
| `backgroundColor` | `string` | `'#0F1511'` | Base canvas background color. |
| `gridLineColor` | `string` | `'#262C28'` | Grid stroke color. |
| `pixelPalette` | `string[]` | *GitHub 7-color palette* | Array of hex/rgb strings for pixels. |
| `targetCellSize` | `number` | `10` | Approximate grid cell size in px (defaults to 10px). |
| `hasCornerDots` | `boolean` | `true` | Enables GitHub's 2x2 corner dot clusters. |
| `hasCursorTrail` | `boolean` | `true` | Enables mouse interactive trailing squares. |
| `hasMovingStreams`| `boolean` | `true` | Enables autonomous staggered moving pixels. |
| `maxConcurrentStreams` | `number` | `6` | Maximum number of simultaneous moving packets. |
| `streamStepMs` | `number` | `90` | Speed of moving streams (ms per grid cell). |
| `fadeMask` | `'top' \| 'vertical' \| 'radial' \| 'none'` | `'top'` | Gradient blend mask style. |
| `respectReducedMotion` | `boolean` | `true` | Respects user's OS reduced-motion preference. |
| `className` | `string` | `''` | Custom wrapper class. |
| `style` | `React.CSSProperties` | `{}` | Inline styles for wrapper. |
| `children` | `React.ReactNode` | `undefined` | Foreground elements rendered on top. |
