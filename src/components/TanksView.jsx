import { TANKS_DATA } from '../scadaMapData'

const PALETTE = {
  skilift:  { grad: 'linear-gradient(145deg,#dc2626,#991b1b)', accent: '#dc2626' },
  hill:     { grad: 'linear-gradient(145deg,#16a34a,#14532d)', accent: '#16a34a' },
  boneyard: { grad: 'linear-gradient(145deg,#2563eb,#1e3a8a)', accent: '#2563eb' },
}

export default function TanksView({ onSelectTank, onNavigate }) {
  return (
    <div className="tv-page">
      <nav className="scada-nav">
        <div className="nav-inner">
          <div className="nav-left">
            <button type="button" className="nav-btn" onClick={() => onNavigate('map')}>Levels</button>
            <button type="button" className="nav-btn active">Tanks</button>
            <button type="button" className="nav-btn">Processes</button>
            <button type="button" className="nav-btn">Data</button>
            <button type="button" className="nav-btn" onClick={() => onNavigate('users')}>Users</button>
          </div>
          <div className="nav-right">
            <span className="nav-greeting">Hi <strong>Travis!</strong></span>
            <button type="button" className="nav-logout">↪ Logout</button>
          </div>
        </div>
      </nav>

      <div className="tv-header">
        <h1 className="tv-title">Water Storage Tanks</h1>
        <p className="tv-subtitle">Timberline Water District · Live Monitoring</p>
      </div>

      <div className="tv-grid">
        {TANKS_DATA.map(tank => {
          const pct      = Math.min(100, Math.round((tank.level / tank.height) * 100))
          const p        = PALETTE[tank.id] || { grad: 'linear-gradient(145deg,#6b7280,#374151)', accent: '#6b7280' }
          const stopPct  = 85
          const startPct = 65
          const highPct  = 90
          const lowPct   = 40

          return (
            <button key={tank.id} type="button" className="tkc" onClick={() => onSelectTank(tank)}>

              {/* ── Header ── */}
              <div className="tkc-head" style={{ background: p.grad }}>
                <div className="tkc-name">{tank.name}</div>
                <div className={`tkc-status ${tank.activeAlarm ? 'tkc-status-warn' : 'tkc-status-ok'}`}>
                  {tank.activeAlarm ? '⚠ ' + tank.activeAlarm.split(' — ')[0] : '✓ Normal'}
                </div>
              </div>

              {/* ── Visual ── */}
              <div className="tkc-visual">
                {/* Cylindrical tank */}
                <div className="tkc-cyl-wrap">
                  <div className="tkc-cap tkc-cap-top" />
                  <div className="tkc-body">
                    {/* Water fill */}
                    <div className="tkc-water" style={{ height: `${pct}%` }}>
                      <div className="tkc-wave" />
                    </div>
                    {/* Threshold lines */}
                    <div className="tkc-thr tkc-thr-red"    style={{ bottom: `${highPct}%` }}>
                      <span className="tkc-thr-lbl">H</span>
                    </div>
                    <div className="tkc-thr tkc-thr-yellow" style={{ bottom: `${stopPct}%` }}>
                      <span className="tkc-thr-lbl">S</span>
                    </div>
                    <div className="tkc-thr tkc-thr-yellow" style={{ bottom: `${startPct}%` }}>
                      <span className="tkc-thr-lbl">s</span>
                    </div>
                    <div className="tkc-thr tkc-thr-red"    style={{ bottom: `${lowPct}%` }}>
                      <span className="tkc-thr-lbl">L</span>
                    </div>
                    {/* 3D shade overlays */}
                    <div className="tkc-shade-left" />
                    <div className="tkc-shade-right" />
                  </div>
                  <div className="tkc-cap tkc-cap-bot" />
                </div>

                {/* Percentage + level */}
                <div className="tkc-meter">
                  <span className="tkc-pct-num" style={{ color: p.accent }}>{pct}</span>
                  <span className="tkc-pct-sym">%</span>
                  <div className="tkc-meter-bar-wrap">
                    <div className="tkc-meter-bar" style={{ height: `${pct}%`, background: p.accent }} />
                  </div>
                  <span className="tkc-meter-lbl">{tank.level.toFixed(1)} ft</span>
                </div>
              </div>

              {/* ── Stats ── */}
              <div className="tkc-stats">
                <div className="tkc-stat">
                  <span className="tkc-sv">{tank.height} ft</span>
                  <span className="tkc-sl">height</span>
                </div>
                <div className="tkc-sdiv" />
                <div className="tkc-stat">
                  <span className="tkc-sv">{tank.voltage} V</span>
                  <span className="tkc-sl">battery</span>
                </div>
                <div className="tkc-sdiv" />
                <div className="tkc-stat">
                  <span className="tkc-sv">{tank.uptime}%</span>
                  <span className="tkc-sl">uptime</span>
                </div>
              </div>

            </button>
          )
        })}
      </div>
    </div>
  )
}
