import { useState } from 'react';
import {
  GitHubPixelGrid,
  GITHUB_COLORS,
} from './components/GitHubPixelGrid';
import {
  Sparkles,
  Sliders,
  Code2,
  Layers,
  Eye,
  CheckCircle2,
  ExternalLink,
  Laptop,
} from 'lucide-react';
import './App.css';

export function App() {
  // Live control state
  const [hasMovingStreams, setHasMovingStreams] = useState(true);
  const [hasCursorTrail, setHasCursorTrail] = useState(true);
  const [hasCornerDots, setHasCornerDots] = useState(true);
  const [streamCount, setStreamCount] = useState(7);
  const [speedOption, setSpeedOption] = useState<'normal' | 'fast' | 'slow'>('normal');
  const [targetCellSize, setTargetCellSize] = useState(10);
  const [fadeMask, setFadeMask] = useState<'top' | 'vertical' | 'radial' | 'none'>('top');
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');
  const [forceReducedMotion, setForceReducedMotion] = useState(false);

  const speedMs = speedOption === 'fast' ? 65 : speedOption === 'slow' ? 140 : 90;

  return (
    <div className="app-container">
      {/* Site Header */}
      <header className="site-header">
        <div className="brand-wrapper">
          <svg
            height="24"
            aria-hidden="true"
            viewBox="0 0 16 16"
            version="1.1"
            width="24"
            fill="currentColor"
          >
            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.01-.08-2.1 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.9-.08 2.1-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"></path>
          </svg>
          <span>GitHub Pixel-Grid Visual Effect</span>
          <span className="brand-badge">Official Homepage Reference</span>
        </div>

        <nav className="nav-links">
          <a href="#demo" className="nav-link">Interactive Demo</a>
          <a href="#controls" className="nav-link">Controls</a>
          <a href="#code" className="nav-link">Component Code</a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
            style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
          >
            <span>Visit github.com</span>
            <ExternalLink size={14} />
          </a>
        </nav>
      </header>

      {/* Hero Section with GitHub Pixel Grid Background */}
      <section id="demo" className="hero-section">
        <GitHubPixelGrid
          className="hero-grid-bg"
          theme={themeMode}
          hasCornerDots={hasCornerDots}
          hasCursorTrail={hasCursorTrail}
          hasMovingStreams={hasMovingStreams}
          maxConcurrentStreams={streamCount}
          streamStepMs={speedMs}
          targetCellSize={targetCellSize}
          fadeMask={fadeMask}
          respectReducedMotion={!forceReducedMotion}
        />

        <div className="hero-content">
          <div className="eyebrow-container">
            <span className="eyebrow-dot" />
            <span className="eyebrow-text font-mono">
              Recreated from github.com landing page
            </span>
          </div>

          <h1 className="hero-title">
            Animated Pixel-Grid <br />
            <span className="hero-title-accent">Visual Effect</span>
          </h1>

          <p className="hero-subtitle">
            Subtle graph-paper matrix with small crisp square pixels in green,
            blue, purple, and orange traveling smoothly across the grid lines,
            complemented by real-time interactive pointer trails and corner pulse clusters.
          </p>

          <div className="hero-actions">
            <a href="#controls" className="btn-primary">
              <Sliders size={18} />
              <span>Customize & Tune Effect</span>
            </a>
            <a href="#code" className="btn-secondary">
              <Code2 size={18} />
              <span>Get Component Code</span>
            </a>
          </div>

          <div className="inspection-badge-bar font-mono">
            <span className="feature-pill">
              <span
                className="color-dot-indicator"
                style={{ backgroundColor: GITHUB_COLORS.greenDark }}
              />
              GitHub Green #{GITHUB_COLORS.greenDark.slice(1)}
            </span>
            <span className="feature-pill">
              <span
                className="color-dot-indicator"
                style={{ backgroundColor: GITHUB_COLORS.blue }}
              />
              Electric Blue #{GITHUB_COLORS.blue.slice(1)}
            </span>
            <span className="feature-pill">
              <span
                className="color-dot-indicator"
                style={{ backgroundColor: GITHUB_COLORS.purple }}
              />
              Purple #{GITHUB_COLORS.purple.slice(1)}
            </span>
            <span className="feature-pill">
              <span
                className="color-dot-indicator"
                style={{ backgroundColor: GITHUB_COLORS.orange }}
              />
              Orange #{GITHUB_COLORS.orange.slice(1)}
            </span>
            <span className="feature-pill">
              <Layers size={12} />
              Crisp 10px Unit Squares
            </span>
            <span className="feature-pill">
              <Eye size={12} />
              Hover & Move Cursor Anywhere
            </span>
          </div>
        </div>
      </section>

      {/* Control Panel Section */}
      <section id="controls" className="controls-section">
        <div className="section-header">
          <h2 className="section-title">Visual Effect Controls</h2>
          <p className="section-subtitle">
            Adjust animation behavior, square density, stream speeds, and accessibility in real time.
          </p>
        </div>

        <div className="dashboard-grid">
          {/* Card 1: Animation Toggles */}
          <div className="panel-card">
            <h3 className="panel-card-title">
              <span>Core Animation Layers</span>
              <Sparkles size={18} color="#5FED83" />
            </h3>

            <div className="control-group">
              <div className="control-item">
                <div className="control-label-block">
                  <span className="control-label">Autonomous Moving Streams</span>
                  <span className="control-desc">
                    Small coloured square pixels moving across grid lines
                  </span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={hasMovingStreams}
                    onChange={(e) => setHasMovingStreams(e.target.checked)}
                  />
                  <span className="slider" />
                </label>
              </div>

              <div className="control-item">
                <div className="control-label-block">
                  <span className="control-label">Interactive Cursor Trail</span>
                  <span className="control-desc">
                    Squares illuminate and scale out along mouse track
                  </span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={hasCursorTrail}
                    onChange={(e) => setHasCursorTrail(e.target.checked)}
                  />
                  <span className="slider" />
                </label>
              </div>

              <div className="control-item">
                <div className="control-label-block">
                  <span className="control-label">Corner Pulse Dots</span>
                  <span className="control-desc">
                    GitHub's 2x2 corner dot clusters with staggered chase
                  </span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={hasCornerDots}
                    onChange={(e) => setHasCornerDots(e.target.checked)}
                  />
                  <span className="slider" />
                </label>
              </div>

              <div className="control-item">
                <div className="control-label-block">
                  <span className="control-label">Simulate Reduced Motion</span>
                  <span className="control-desc">
                    Respects OS accessibility preferences (disables motion)
                  </span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={forceReducedMotion}
                    onChange={(e) => setForceReducedMotion(e.target.checked)}
                  />
                  <span className="slider" />
                </label>
              </div>
            </div>
          </div>

          {/* Card 2: Density & Timing Tuning */}
          <div className="panel-card">
            <h3 className="panel-card-title">
              <span>Grid Geometry & Speed</span>
              <Sliders size={18} color="#5FB9FF" />
            </h3>

            <div className="control-group">
              <div className="control-item">
                <div className="control-label-block">
                  <span className="control-label">Stream Speed</span>
                  <span className="control-desc">Hop interval between grid cells</span>
                </div>
                <div className="segment-group">
                  <button
                    className={`segment-btn ${speedOption === 'fast' ? 'active' : ''}`}
                    onClick={() => setSpeedOption('fast')}
                  >
                    Fast (65ms)
                  </button>
                  <button
                    className={`segment-btn ${speedOption === 'normal' ? 'active' : ''}`}
                    onClick={() => setSpeedOption('normal')}
                  >
                    Normal (90ms)
                  </button>
                  <button
                    className={`segment-btn ${speedOption === 'slow' ? 'active' : ''}`}
                    onClick={() => setSpeedOption('slow')}
                  >
                    Relaxed (140ms)
                  </button>
                </div>
              </div>

              <div className="control-item">
                <div className="control-label-block">
                  <span className="control-label">Concurrent Streams</span>
                  <span className="control-desc">Current count: {streamCount}</span>
                </div>
                <div className="segment-group">
                  {[3, 5, 7, 10].map((num) => (
                    <button
                      key={num}
                      className={`segment-btn ${streamCount === num ? 'active' : ''}`}
                      onClick={() => setStreamCount(num)}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-item">
                <div className="control-label-block">
                  <span className="control-label">Grid Cell Size</span>
                  <span className="control-desc">Target square dimension in px</span>
                </div>
                <div className="segment-group">
                  {[8, 10, 12, 16].map((size) => (
                    <button
                      key={size}
                      className={`segment-btn ${targetCellSize === size ? 'active' : ''}`}
                      onClick={() => setTargetCellSize(size)}
                    >
                      {size}px
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-item">
                <div className="control-label-block">
                  <span className="control-label">Fade Mask Gradient</span>
                  <span className="control-desc">Smooth blend at edges</span>
                </div>
                <div className="segment-group">
                  {(['top', 'vertical', 'radial', 'none'] as const).map((mask) => (
                    <button
                      key={mask}
                      className={`segment-btn ${fadeMask === mask ? 'active' : ''}`}
                      onClick={() => setFadeMask(mask)}
                    >
                      {mask}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-item">
                <div className="control-label-block">
                  <span className="control-label">Color Theme</span>
                  <span className="control-desc">Canvas backdrop color mode</span>
                </div>
                <div className="segment-group">
                  <button
                    className={`segment-btn ${themeMode === 'dark' ? 'active' : ''}`}
                    onClick={() => setThemeMode('dark')}
                  >
                    GitHub Dark
                  </button>
                  <button
                    className={`segment-btn ${themeMode === 'light' ? 'active' : ''}`}
                    onClick={() => setThemeMode('light')}
                  >
                    GitHub Light
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Card & Container Showcase */}
      <section className="card-showcase-section">
        <div className="section-header">
          <h2 className="section-title">Component Versatility</h2>
          <p className="section-subtitle">
            Works both as a full-viewport hero backdrop and as individual section & card containers.
          </p>
        </div>

        <div className="cards-container">
          <div className="showcase-card">
            <GitHubPixelGrid
              className="showcase-card-grid"
              fadeMask="radial"
              maxConcurrentStreams={3}
              targetCellSize={12}
              hasCornerDots={true}
              hasCursorTrail={true}
            />
            <div className="showcase-card-content">
              <span className="card-tag card-tag-green">Productivity</span>
              <h3 className="card-title">Accelerate Development</h3>
              <p className="card-description">
                Interactive hover grid responds directly within card boundaries.
              </p>
            </div>
          </div>

          <div className="showcase-card">
            <GitHubPixelGrid
              className="showcase-card-grid"
              fadeMask="vertical"
              maxConcurrentStreams={3}
              targetCellSize={10}
              hasCornerDots={false}
              hasCursorTrail={true}
            />
            <div className="showcase-card-content">
              <span className="card-tag card-tag-blue">Collaboration</span>
              <h3 className="card-title">Pull Requests & Reviews</h3>
              <p className="card-description">
                Staggered autonomous pixel packets flowing across grid lanes.
              </p>
            </div>
          </div>

          <div className="showcase-card">
            <GitHubPixelGrid
              className="showcase-card-grid"
              fadeMask="top"
              maxConcurrentStreams={3}
              targetCellSize={14}
              hasCornerDots={true}
              hasCursorTrail={true}
            />
            <div className="showcase-card-content">
              <span className="card-tag card-tag-purple">Security</span>
              <h3 className="card-title">Dependabot & CodeQL</h3>
              <p className="card-description">
                Crisp square vector edges without any blurred artifacting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Code & Integration Section */}
      <section id="code" className="controls-section">
        <div className="section-header">
          <h2 className="section-title">Usage & Integration</h2>
          <p className="section-subtitle">
            Drop into any React project with zero extra dependencies.
          </p>
        </div>

        <div className="panel-card" style={{ marginBottom: '2rem' }}>
          <h3 className="panel-card-title">
            <span>React Component Snippet</span>
            <Code2 size={18} color="#C898FD" />
          </h3>

          <pre className="code-box font-mono">
{`import { GitHubPixelGrid } from './components/GitHubPixelGrid';

export function MyHeroSection() {
  return (
    <div style={{ position: 'relative', minHeight: '600px', overflow: 'hidden' }}>
      {/* GitHub Animated Pixel Grid Background */}
      <GitHubPixelGrid
        theme="${themeMode}"
        hasCornerDots={${hasCornerDots}}
        hasCursorTrail={${hasCursorTrail}}
        hasMovingStreams={${hasMovingStreams}}
        maxConcurrentStreams={${streamCount}}
        streamStepMs={${speedMs}}
        targetCellSize={${targetCellSize}}
        fadeMask="${fadeMask}"
      />

      {/* Your Foreground Content */}
      <div style={{ position: 'relative', zIndex: 1, padding: '4rem 2rem', textAlign: 'center' }}>
        <h1>Your Portfolio or Landing Page</h1>
        <p>Built with GitHub's signature aesthetic</p>
      </div>
    </div>
  );
}`}
          </pre>
        </div>

        <div className="dashboard-grid">
          <div className="panel-card">
            <h4 style={{ fontWeight: 600, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={16} color="#3fb950" />
              Direct Engineering Equivalences
            </h4>
            <ul style={{ paddingLeft: '1.25rem', fontSize: '0.88rem', color: '#8b949e', lineHeight: 1.8 }}>
              <li><strong>Grid Algorithm:</strong> Implements GitHub's exact <code className="font-mono">da(w, h)</code> column & row subdivision formula.</li>
              <li><strong>Pixel Palette:</strong> Direct extract of GitHub's <code className="font-mono">#08872B</code>, <code className="font-mono">#5FED83</code>, <code className="font-mono">#5FB9FF</code>, <code className="font-mono">#C898FD</code>, <code className="font-mono">#DA7210</code>.</li>
              <li><strong>Corner Dots:</strong> Exact 2x2 clusters with 0.35s staggered chase animation from the hero section.</li>
              <li><strong>Cursor Trail:</strong> Bounded 48-item scale transition trail with sub-pixel coordinate snapping.</li>
            </ul>
          </div>

          <div className="panel-card">
            <h4 style={{ fontWeight: 600, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Laptop size={16} color="#58a6ff" />
              Performance & Accessibility
            </h4>
            <ul style={{ paddingLeft: '1.25rem', fontSize: '0.88rem', color: '#8b949e', lineHeight: 1.8 }}>
              <li><strong>Zero Heavy Libraries:</strong> Pure SVG + CSS animations without Canvas overhead or Three.js bundle weight.</li>
              <li><strong>Reduced Motion:</strong> Fully honors <code className="font-mono">prefers-reduced-motion: reduce</code> via media queries.</li>
              <li><strong>IntersectionObserver:</strong> Automatically halts step interval when scrolled out of view.</li>
              <li><strong>ResizeObserver:</strong> Live responsiveness across all device viewports.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <p>GitHub Animated Pixel-Grid Visual Effect • Recreated for Personal Portfolio</p>
        <div className="footer-links">
          <a href="#demo" className="footer-link">Back to top</a>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="footer-link">Official Reference (github.com)</a>
        </div>
      </footer>
    </div>
  );
}

export default App;
