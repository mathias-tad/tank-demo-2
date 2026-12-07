import { TANKS_DATA, STATIONS_DATA } from '../scadaMapData'
import './ScadaMap.css'

export default function ScadaMap({ onSelectTank, lastRefresh, onRefresh }) {
  return (
    <div className="scada-page">
      <nav className="scada-nav">
        <div className="nav-inner">
          <div className="nav-left">
            <button type="button" className="nav-btn active">Levels</button>
            <button type="button" className="nav-btn">Tanks</button>
            <button type="button" className="nav-btn">Processes</button>
            <button type="button" className="nav-btn">Data</button>
            <button type="button" className="nav-btn">Users</button>
          </div>
          <div className="nav-right">
            <span className="nav-greeting">Hi <strong>Travis!</strong></span>
            <button type="button" className="nav-logout">↪ Logout</button>
          </div>
        </div>
      </nav>

      <div className="map-wrap">
        <div className="map-canvas">
          <img src="/images/bg1800.jpg" alt="Timberline Site Map" className="map-bg" />
          <img src="/images/logo.png" alt="Extreme Endeavors" className="map-logo" onError={(e) => { e.currentTarget.style.display = 'none' }} />

          {TANKS_DATA.map((tank) => (
            <button
              key={tank.id}
              type="button"
              className={`tank-node${tank.activeAlarm ? ' tank-alarm' : ''}`}
              style={{ left: tank.left, top: tank.top }}
              onClick={() => onSelectTank(tank)}
              aria-label={`Open ${tank.name} detail`}
            >
              <div className="tank-node-row">
                <img
                  src={tank.img}
                  alt={tank.name}
                  className="tank-node-img"
                  onError={(e) => { e.currentTarget.style.display = 'none' }}
                />
                <div className="node-icons">
                  <div className="node-comms">
                    <img src="/images/comms-green.png" alt="" className="node-icon" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                    <span className="node-uptime">{Math.round(tank.uptime)}%</span>
                  </div>
                  <img
                    src={tank.activeAlarm ? '/images/alarm-message.png' : '/images/alarm-none.png'}
                    alt="Alarm"
                    className="node-icon"
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                  />
                  <img src="/images/power-solar.png" alt="Solar" className="node-icon" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                </div>
              </div>
              <div className="node-label">
                <span className="node-name">{tank.shortName}</span>
                <span className="node-level">{tank.level.toFixed(1)} ft</span>
              </div>
            </button>
          ))}

          {STATIONS_DATA.map((st) => (
            <div
              key={st.id}
              className="station-node"
              style={{ left: st.left, top: st.top }}
            >
              <div className="station-row">
                <div className="station-pumps">
                  {st.pumps.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`Pump ${i + 1}`}
                      className="station-pump"
                      onError={(e) => { e.currentTarget.style.display = 'none' }}
                    />
                  ))}
                </div>
                <div className="node-icons">
                  <div className="node-comms">
                    <img src="/images/comms-green.png" alt="" className="node-icon" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                    <span className="node-uptime">{st.uptime}</span>
                  </div>
                  <img src="/images/p1-ctrl-auto.png" alt="P1" className="node-icon" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  <img src="/images/p2-ctrl-hand-off.png" alt="P2" className="node-icon" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  <img src="/images/power-grid.png" alt="Grid" className="node-icon" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                </div>
              </div>
              <div className="node-label">
                <span className="node-name">{st.name}</span>
                <span className="node-level">{st.flow}</span>
              </div>
            </div>
          ))}

          <div className="map-bottom-bar">
            <button type="button" className="map-refresh" onClick={onRefresh}>↺ Refresh</button>
            <img src="/images/Update-Icon.png" alt="" className="map-update-icon" onError={(e) => { e.currentTarget.style.display = 'none' }} />
            <span className="map-timestamp">{lastRefresh}</span>
          </div>

          <div className="map-copyright">
            © 2026 <img src="/images/logo-single.png" alt="Extreme Endeavors" className="map-copy-logo" onError={(e) => { e.currentTarget.style.display = 'none' }} />
          </div>
        </div>
      </div>
    </div>
  )
}
