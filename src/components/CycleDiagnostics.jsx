import { useMemo } from 'react'

export default function CycleDiagnostics() {
  const fillPct = useMemo(() => Math.round((295 / 340) * 100), [])
  const fillBasePct = useMemo(() => Math.round((252 / 340) * 100), [])
  const dischargePct = useMemo(() => Math.round((400 / 450) * 100), [])
  const dischargeBasePct = useMemo(() => Math.round((405 / 450) * 100), [])

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Cycle Diagnostics</h2>
          <p className="card-sub">Hydraulic cycle profiling · 17-day model</p>
        </div>
        <span className="chip">BASELINE LEARNED</span>
      </div>

      <div className="diag-list">
        <div className="diag-item warn">
          <div className="diag-head">
            <span className="diag-name">Last Fill Duration</span>
            <span className="diag-badge warn">SLOW FILL +17.1%</span>
          </div>
          <div className="diag-vals">
            <span className="diag-actual warn">4h 55m</span>
            <span className="diag-vs">vs</span>
            <span className="diag-base">4h 12m baseline</span>
            <span className="diag-delta warn">(+43m)</span>
          </div>
          <div className="bar-track">
            <div className="bar-base" style={{ width: `${fillBasePct}%` }} />
            <div className="bar-fill warn" style={{ width: `${fillPct}%` }} />
          </div>
        </div>

        <div className="diag-item ok">
          <div className="diag-head">
            <span className="diag-name">Last Discharge Duration</span>
            <span className="diag-badge ok">ON TARGET</span>
          </div>
          <div className="diag-vals">
            <span className="diag-actual ok">6h 40m</span>
            <span className="diag-vs">vs</span>
            <span className="diag-base">6h 45m baseline</span>
            <span className="diag-delta ok">(-5m)</span>
          </div>
          <div className="bar-track">
            <div className="bar-base" style={{ width: `${dischargeBasePct}%` }} />
            <div className="bar-fill ok" style={{ width: `${dischargePct}%` }} />
          </div>
        </div>
      </div>

      <div className="diag-alert">
        <span className="diag-alert-icon" aria-hidden="true">&#9888;</span>
        <div>
          <strong>Fill Rate Degradation Detected:</strong> Current cycle took <code>43m</code> longer than baseline.
          Check Pump 1 intake strainer or suction valve position.
        </div>
      </div>
    </section>
  )
}
