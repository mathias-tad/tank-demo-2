import { useState } from 'react'
import ReactECharts from 'echarts-for-react'

// Historical cycle durations (hours) in chronological order -> last 3 highlighted:
// 3rd last = Lighter Blue (#60a5fa), 2nd last = Dark Blue (#1e3a8a), Last = Black (#0f172a)
const FILL_HOURS = [4.1, 4.3, 4.0, 4.2, 4.4, 4.1, 4.2, 4.3, 4.5, 4.9]
const DRAIN_HOURS = [6.9, 6.7, 6.8, 6.6, 6.9, 6.8, 6.7, 6.8, 6.7, 6.65]

function buildStemOption(values, label) {
  const n = values.length
  const categories = values.map((_, i) => `C${i + 1}`)
  const seriesData = values.map((v, i) => {
    let color = '#93c5fd' // older baseline samples = light blue
    if (i === n - 1) color = '#0f172a' // last = black
    else if (i === n - 2) color = '#1e3a8a' // 2nd = dark blue
    else if (i === n - 3) color = '#3b82f6' // 3rd = lighter blue
    return {
      value: v,
      itemStyle: { color, borderRadius: [2, 2, 0, 0] },
    }
  })

  return {
    backgroundColor: 'transparent',
    animation: false,
    grid: { top: 14, right: 10, bottom: 24, left: 36 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#ffffff',
      borderColor: '#0284c7',
      borderWidth: 1,
      textStyle: { color: '#0f172a', fontSize: 11 },
      formatter: (p) => (p?.[0] ? `${label} (${p[0].axisValue}): <strong>${p[0].value} hrs</strong>` : ''),
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLine: { lineStyle: { color: '#cbd5e1' } },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 9 },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 8,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 9, formatter: '{value}h' },
      splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } },
    },
    series: [{
      type: 'bar',
      barWidth: 4, // crisp vertical line pointing straight up
      data: seriesData,
    }],
  }
}

export default function CycleDiagnostics() {
  const [mode, setMode] = useState('fill') // 'fill' | 'drain'
  const values = mode === 'fill' ? FILL_HOURS : DRAIN_HOURS

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Cycle Diagnostics</h2>
          <p className="card-sub">Baseline hours · fill &amp; drainage patterns</p>
        </div>
        <div style={{ display: 'inline-flex', gap: 4, background: '#eff6ff', padding: 3, borderRadius: 8, border: '1px solid #bfdbfe' }}>
          <button
            type="button"
            onClick={() => setMode('fill')}
            style={{
              border: 'none', borderRadius: 6, padding: '3px 9px', fontSize: 11, fontWeight: 700, cursor: 'pointer',
              background: mode === 'fill' ? '#0284c7' : 'transparent',
              color: mode === 'fill' ? '#fff' : '#1e40af',
            }}
          >
            Fill Times
          </button>
          <button
            type="button"
            onClick={() => setMode('drain')}
            style={{
              border: 'none', borderRadius: 6, padding: '3px 9px', fontSize: 11, fontWeight: 700, cursor: 'pointer',
              background: mode === 'drain' ? '#0284c7' : 'transparent',
              color: mode === 'drain' ? '#fff' : '#1e40af',
            }}
          >
            Drainage
          </button>
        </div>
      </div>

      {/* Light blue shaded baseline chart with vertical lines pointing straight up */}
      <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 10, padding: '8px 6px 4px' }}>
        <ReactECharts
          option={buildStemOption(values, mode === 'fill' ? 'Fill Time' : 'Drainage Time')}
          style={{ height: '148px', width: '100%' }}
          notMerge
        />
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', fontSize: 10, color: '#334155', paddingBottom: 4 }}>
          <span><strong style={{ color: '#0f172a' }}>■</strong> Last ({values[values.length - 1]}h)</span>
          <span><strong style={{ color: '#1e3a8a' }}>■</strong> 2nd ({values[values.length - 2]}h)</span>
          <span><strong style={{ color: '#3b82f6' }}>■</strong> 3rd ({values[values.length - 3]}h)</span>
          <span><strong style={{ color: '#93c5fd' }}>■</strong> Baseline</span>
        </div>
      </div>

      <div className="diag-alert" style={{ background: '#eff6ff', borderColor: '#bfdbfe', color: '#1e3a8a' }}>
        <span className="diag-alert-icon" aria-hidden="true">&#9888;</span>
        <div>
          <strong>Fill Rate Degradation:</strong> Last fill (4.9h) is slower than 4.2h baseline — check Pump 1 intake.
        </div>
      </div>
    </section>
  )
}
