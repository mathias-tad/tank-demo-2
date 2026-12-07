import { useState, useEffect, useCallback, useRef } from 'react'
import ScadaMap from './components/ScadaMap'
import GraphSection from './components/GraphSection'
import TankGraphic from './components/TankGraphic'
import CommStats from './components/CommStats'
import CycleDiagnostics from './components/CycleDiagnostics'
import AlarmHistory from './components/AlarmHistory'
import PumpCharts from './components/PumpCharts'
import EventsLog from './components/EventsLog'
import UserManagement from './components/UserManagement'
import './App.css'

const NOW_STR = 'Nov 29, 2026 · 10:14 AM'

const EEMACS_LATEST = 'ALM-204 unacknowledged · Fill deviation +43 min'
const EEMACS_SYNC = 'Sync 10:14:02 · 60s interval'

const DEFAULT_CONFIG = (tank) => ({
  startFill: tank ? (tank.height * 0.65).toFixed(1) : '0',
  stopFill: tank ? (tank.height * 0.85).toFixed(1) : '0',
  highAlarm: tank ? (tank.height * 0.90).toFixed(1) : '0',
  lowAlarm: tank ? (tank.height * 0.40).toFixed(1) : '0',
  timeout: '120',
  sensor: 'Radar (0-5V)',
  offset: '0.00',
})

const BOTTOM_TABS = ['Alarms', 'Comms', 'Pump', 'Settings']

export default function App() {
  const [activeView, setActiveView] = useState('map')
  const [selectedTank, setSelectedTank] = useState(null)
  const [configOpen, setConfigOpen] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [lastRefresh, setLastRefresh] = useState(NOW_STR)
  const [configVals, setConfigVals] = useState({})
  const [bottomTab, setBottomTab] = useState('Alarms')
  const [modalClosing, setModalClosing] = useState(false)
  const [modalOrigin, setModalOrigin] = useState('50% 40%')
  const lastClickRef = useRef(null)

  useEffect(() => {
    const onDown = (e) => { lastClickRef.current = { x: e.clientX, y: e.clientY } }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const configRef = useRef(null)
  const configBtnRef = useRef(null)
  const [dropdownPos, setDropdownPos] = useState({ top: 0, right: 0 })
  useEffect(() => {
    if (!configOpen) return
    const handler = (e) => {
      if (configRef.current && !configRef.current.contains(e.target)) setConfigOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [configOpen])

  useEffect(() => {
    if (!configOpen || !configBtnRef.current) return
    const r = configBtnRef.current.getBoundingClientRect()
    setDropdownPos({ top: r.bottom + 10, right: window.innerWidth - r.right })
  }, [configOpen])

  const handleRefresh = useCallback(() => {
    const d = new Date()
    setLastRefresh(
      d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' · ' +
        d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    )
  }, [])

  const openTank = useCallback((tank) => {
    setSelectedTank(tank)
    setModalClosing(false)
    setConfigOpen(false)
    setCameraOpen(false)
    setConfigVals(DEFAULT_CONFIG(tank))
    setBottomTab('Alarms')
    const click = lastClickRef.current
    if (click) {
      setModalOrigin(`${((click.x / window.innerWidth) * 100).toFixed(1)}% ${((click.y / window.innerHeight) * 100).toFixed(1)}%`)
    }
  }, [])

  const closeTank = useCallback(() => {
    setModalClosing(true)
    setConfigOpen(false)
    setCameraOpen(false)
    setTimeout(() => {
      setSelectedTank(null)
      setModalClosing(false)
    }, 310)
  }, [])

  useEffect(() => {
    if (!selectedTank) return
    const onKey = (e) => { if (e.key === 'Escape') closeTank() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedTank, closeTank])

  useEffect(() => {
    const handleNavClick = (e) => {
      const btn = e.target.closest('.nav-btn')
      if (!btn) return
      if (btn.textContent.trim() === 'Users') setActiveView('users')
    }
    document.addEventListener('click', handleNavClick, true)
    return () => document.removeEventListener('click', handleNavClick, true)
  }, [])

  const cfgField = (key, label, type = 'number', options = null) => (
    <div className="cfg-field" key={key}>
      <label className="cfg-label">{label}</label>
      {options ? (
        <select className="cfg-input" value={configVals[key] ?? ''} onChange={e => setConfigVals(v => ({ ...v, [key]: e.target.value }))}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input className="cfg-input" type={type} value={configVals[key] ?? ''} onChange={e => setConfigVals(v => ({ ...v, [key]: e.target.value }))} />
      )}
    </div>
  )

  return (
    <>
      {activeView === 'users' && <UserManagement onNavigate={() => setActiveView('map')} />}
      {activeView === 'map' && <ScadaMap onSelectTank={openTank} lastRefresh={lastRefresh} onRefresh={handleRefresh} />}

      {activeView === 'map' && selectedTank && (
        <div
          className={`modal-backdrop${modalClosing ? ' closing' : ''}`}
          style={{ '--modal-origin': modalOrigin }}
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedTank.name} Detail`}
          onClick={(e) => { if (e.target === e.currentTarget) closeTank() }}
        >
          <div className="modal-anim-wrap" onClick={(e) => { if (e.target === e.currentTarget) closeTank() }}>
            <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-accent-stripe" />

            {/* Header */}
            <div className="modal-header">
              <div className="mh-left">
                <h1 className="tank-name">{selectedTank.name} Storage Tank</h1>
                <div className="stat-chips">
                  <span className="stat-chip"><strong>{selectedTank.level} ft</strong> level</span>
                  <span className="stat-chip"><strong>{(selectedTank.gallons/1000).toFixed(0)}K</strong> gal</span>
                  <span className="stat-chip"><strong>{selectedTank.voltage}V</strong> batt</span>
                  <span className="stat-chip"><strong>{selectedTank.uptime}%</strong> uptime</span>
                  <span className="stat-chip"><strong>{selectedTank.rssi} dBm</strong> RSSI</span>
                  {selectedTank.activeAlarm && <span className="stat-chip stat-chip-alarm">⚠ Alarm</span>}
                </div>
              </div>
              <div className="mh-right">
                <div ref={configRef} className="config-dropdown-wrap" style={configOpen ? { '--cfg-top': `${dropdownPos.top}px`, '--cfg-right': `${dropdownPos.right}px` } : undefined}>
                  <button ref={configBtnRef} type="button" className={`icon-btn${configOpen ? ' icon-btn-active' : ''}`} title="Configuration" onClick={() => setConfigOpen(o => !o)}>⚙</button>
                  {configOpen && (
                    <div className="config-dropdown">
                      <div className="config-panel-header">
                        <span className="config-panel-title">Tank Configuration — {selectedTank.name}</span>
                        <button type="button" className="close-x" style={{ fontSize: 16 }} onClick={() => setConfigOpen(false)}>×</button>
                      </div>
                      <div className="config-grid">
                        <div className="cfg-col">
                          <div className="cfg-col-title">Fill Setpoints</div>
                          {cfgField('startFill', 'Start Fill Level (ft)')}
                          {cfgField('stopFill', 'Stop Fill Level (ft)')}
                          {cfgField('offset', 'Sensor Offset (ft)', 'number')}
                        </div>
                        <div className="cfg-col">
                          <div className="cfg-col-title">Alarm Thresholds</div>
                          {cfgField('highAlarm', 'High Level Alarm (ft)')}
                          {cfgField('lowAlarm', 'Low Level Alarm (ft)')}
                          {cfgField('timeout', 'Comm Timeout (min)')}
                        </div>
                        <div className="cfg-col">
                          <div className="cfg-col-title">Sensor Settings</div>
                          {cfgField('sensor', 'Sensor Type', 'text', ['Radar (0-5V)', 'Pressure Transducer', 'Ultrasonic', 'Float Switch'])}
                          <div className="cfg-checkrow"><input type="checkbox" id="cfg2-high-en" defaultChecked /><label htmlFor="cfg2-high-en">High alarm enabled</label></div>
                          <div className="cfg-checkrow"><input type="checkbox" id="cfg2-low-en" defaultChecked /><label htmlFor="cfg2-low-en">Low alarm enabled</label></div>
                          <div className="cfg-checkrow"><input type="checkbox" id="cfg2-to-en" defaultChecked /><label htmlFor="cfg2-to-en">Timeout alarm enabled</label></div>
                        </div>
                      </div>
                      <div className="config-actions">
                        <button type="button" className="btn-cfg-save">Save Configuration</button>
                        <button type="button" className="btn-cfg-cancel" onClick={() => setConfigOpen(false)}>Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
                <button type="button" className={`icon-btn${cameraOpen ? ' icon-btn-active' : ''}`} title="Camera Snapshot" onClick={() => setCameraOpen(o => !o)}>📷</button>
                <button type="button" className="icon-btn" title="Download Data">⬇</button>
                <button type="button" className="icon-btn" title="Export Chart Image">🖼</button>
                <button type="button" className="close-x" onClick={closeTank} aria-label="Close">×</button>
              </div>
            </div>

            {/* Camera Panel */}
            {cameraOpen && (
              <div className="camera-panel">
                <div className="camera-panel-header">
                  <span className="config-panel-title">Camera Snapshot — {selectedTank.name}</span>
                  <button type="button" className="close-x" style={{ fontSize: 16 }} onClick={() => setCameraOpen(false)}>×</button>
                </div>
                <div className="camera-placeholder">
                  <div className="camera-icon">📷</div>
                  <p>Camera snapshot for <strong>{selectedTank.name}</strong></p>
                  <p className="camera-sub">Last image: Nov 29, 2026 · 10:12 AM</p>
                  <button type="button" className="btn-cfg-save" style={{ marginTop: 12 }}>Request New Snapshot</button>
                </div>
              </div>
            )}

            {/* Main: Chart + TankGraphic side by side */}
            <div className="modal-main">
              <div className="modal-graph-col">
                <GraphSection tank={selectedTank} />
                <div className="modal-status-row">
                  <button type="button" className="act-btn-refresh" onClick={handleRefresh}>↺ Refresh</button>
                  <span className="modal-update">Updated {lastRefresh}</span>
                </div>
              </div>
              <TankGraphic tank={selectedTank} />
            </div>

            {/* Bottom Tabbed Section */}
            <div className="bottom-tabs-section">
              <div className="bottom-tab-bar">
                {BOTTOM_TABS.map(t => (
                  <button
                    key={t}
                    type="button"
                    className={`bottom-tab${bottomTab === t ? ' active' : ''}`}
                    onClick={() => setBottomTab(t)}
                  >{t}</button>
                ))}
              </div>
              <div className="bottom-tab-content">
                {bottomTab === 'Alarms' && <AlarmHistory tank={selectedTank} />}
                {bottomTab === 'Comms' && <CommStats tank={selectedTank} />}
                {bottomTab === 'Pump' && (
                  <>
                    <PumpCharts />
                    <CycleDiagnostics tank={selectedTank} />
                  </>
                )}
                {bottomTab === 'Settings' && (
                  <div className="settings-tab-content">
                    <div className="config-grid">
                      <div className="cfg-col">
                        <div className="cfg-col-title">Fill Setpoints</div>
                        {cfgField('startFill', 'Start Fill Level (ft)')}
                        {cfgField('stopFill', 'Stop Fill Level (ft)')}
                      </div>
                      <div className="cfg-col">
                        <div className="cfg-col-title">Alarm Thresholds</div>
                        {cfgField('highAlarm', 'High Level Alarm (ft)')}
                        {cfgField('lowAlarm', 'Low Level Alarm (ft)')}
                      </div>
                      <div className="cfg-col">
                        <div className="cfg-col-title">Sensor</div>
                        {cfgField('sensor', 'Sensor Type', 'text', ['Radar (0-5V)', 'Pressure Transducer', 'Ultrasonic', 'Float Switch'])}
                        {cfgField('offset', 'Sensor Offset (ft)')}
                      </div>
                    </div>
                    <div className="config-actions">
                      <button type="button" className="btn-cfg-save">Save Configuration</button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Events Log */}
            <div className="events-section-wrap">
              <EventsLog />
            </div>

            {/* Footer */}
            <div className="modal-footer">
              <img src="/images/logo.png" alt="EEMACS" className="footer-logo" onError={(e) => { e.currentTarget.style.display = 'none' }} />
              <div className="eemacs-status">
                <span className="eemacs-dot" />
                <span className="eemacs-line">{EEMACS_LATEST}</span>
                <span className="eemacs-sync">{EEMACS_SYNC}</span>
              </div>
              <button type="button" className="btn-footer-close" onClick={closeTank}>Close</button>
            </div>

          </div>
          </div>
        </div>
      )}
    </>
  )
}
