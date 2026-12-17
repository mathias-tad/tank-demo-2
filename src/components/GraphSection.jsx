import { useState, useMemo } from 'react'
import ReactECharts from 'echarts-for-react'
import { tankLevelData, ridgelineData } from '../mockData'
import { ACCENT } from '../theme'

// Ridgeline palette: purple → indigo → violet → pink → amber (bottom to top = oldest to newest)
const RIDGE_PALETTE = [
  '#312e81','#3730a3','#4338ca','#4f46e5','#6366f1',
  '#7c3aed','#8b5cf6','#a78bfa','#c084fc','#e879f9',
  '#f472b6','#fb7185','#f97316','#fb923c','#fbbf24',
  '#fcd34d','#fde68a',
]

// Smooth-step helper: S-curve from lo→hi, returns 0..1
function sm(x, lo, hi) {
  const t = Math.max(0, Math.min(1, (x - lo) / (hi - lo)))
  return t * t * (3 - 2 * t)
}

// Realistic tank level profiles — each reflects a different fill/drain pattern
// h = hour 0-23, return 0..1  (0=empty, 1=full)
const DAY_SHAPES = [
  // Single morning fill 5–8am, then consumption all day
  h => Math.max(0, Math.min(1, 0.1 + 0.9 * sm(h, 5, 8) - 0.85 * sm(h, 8, 23))),

  // Two fills: dawn (4–7am) + evening (17–20), consumption between
  h => Math.max(0, Math.min(1,
    0.1 + 0.8 * sm(h, 4, 7) - 0.65 * sm(h, 7, 17) + 0.65 * sm(h, 17, 20) - 0.5 * sm(h, 20, 24))),

  // Overnight fill (10pm–5am), tanks run low during working hours
  h => Math.max(0, Math.min(1,
    h >= 22 ? 0.3 + 0.65 * sm(h, 22, 24) : 0.9 * (1 - sm(h, 5, 22)))),

  // Three short fills: 4am, 11am, 7pm — high-demand day
  h => Math.max(0, Math.min(1,
    0.08
    + 0.32 * sm(h, 3.5, 5.5) - 0.32 * sm(h, 5.5, 10.5)
    + 0.32 * sm(h, 10.5, 12.5) - 0.32 * sm(h, 12.5, 17.5)
    + 0.32 * sm(h, 17.5, 19.5) - 0.22 * sm(h, 19.5, 23))),

  // High level overnight, sharp demand drop 7–11am, partial refill afternoon
  h => Math.max(0, Math.min(1,
    h < 7 ? 0.95 : 0.95 - 0.72 * sm(h, 7, 11) + 0.42 * sm(h, 14, 21))),

  // Low all day (heavy demand), emergency overnight fill starting 10pm
  h => Math.max(0, Math.min(1,
    h < 22 ? 0.42 - 0.32 * sm(h, 0, 21) : 0.1 + 0.88 * sm(h, 22, 24))),

  // Slow continuous pump all day, brief evening demand drop
  h => Math.max(0, Math.min(1,
    0.2 + 0.72 * sm(h, 1, 15) - 0.48 * sm(h, 15, 22) + 0.18 * sm(h, 22, 24))),
]

const RIDGE_MEAN = 45
const RIDGE_AMP  = 9

function shapedRow(h7index) {
  const fn = DAY_SHAPES[h7index % DAY_SHAPES.length]
  return Array.from({ length: 24 }, (_, h) => {
    const s = Math.min(1, Math.max(0, fn(h)))
    return +(RIDGE_MEAN - RIDGE_AMP + s * RIDGE_AMP * 2).toFixed(1)
  })
}

const RIDGE_ROW_H  = 38
const RIDGE_OVERLAP = 8
const RIDGE_STEP   = RIDGE_ROW_H - RIDGE_OVERLAP   // 30

export default function GraphSection({ tank }) {
  const [view, setView] = useState('trend')
  const [domain, setDomain] = useState(() => localStorage.getItem('ee_saved_duration') || '7D')
  const [promptDuration, setPromptDuration] = useState(null)

  const handleSelectDuration = (d) => {
    setDomain(d)
    setPromptDuration(d)
  }

  const saveDuration = () => {
    if (promptDuration) localStorage.setItem('ee_saved_duration', promptDuration)
    setPromptDuration(null)
  }

  const trendOption = useMemo(() => {
    const pts = domain === '1D' ? tankLevelData.slice(-24) : domain === '3D' ? tankLevelData.slice(-72) : tankLevelData
    const scale = (tank?.height || 57) / 57
    const levels = pts.map(d => Number((d.value * scale).toFixed(2)))
    // Derive pump current (Amps) when tank level is rising
    const pumpAmps = levels.map((v, i) => (i > 0 && v > levels[i - 1] + 0.1 ? 28.5 : 0))
    return {
      backgroundColor: 'transparent',
      grid: { left: 52, right: 50, top: 28, bottom: 36 },
      legend: {
        top: 0,
        right: 10,
        textStyle: { color: '#475569', fontSize: 11 },
        data: ['Tank Level', 'Pump Current (A)'],
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#fff',
        borderColor: '#0284c7',
        textStyle: { color: '#1e293b', fontSize: 12 },
      },
      xAxis: {
        type: 'category',
        data: pts.map(d => d.timestamp),
        axisLabel: { color: '#64748b', fontSize: 10, interval: 'auto' },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Level (ft)',
          nameTextStyle: { color: '#64748b', fontSize: 10 },
          min: 0,
          max: Math.ceil((tank?.height || 57) * 1.05),
          axisLabel: { color: '#64748b', fontSize: 10, formatter: '{value} ft' },
          splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        },
        {
          type: 'value',
          name: 'Current (A)',
          nameTextStyle: { color: '#64748b', fontSize: 10 },
          min: 0,
          max: 50,
          axisLabel: { color: '#64748b', fontSize: 10, formatter: '{value} A' },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: 'Pump Current (A)',
          type: 'bar',
          yAxisIndex: 1,
          data: pumpAmps,
          barWidth: '75%',
          itemStyle: { color: 'rgba(125, 211, 252, 0.45)', borderRadius: [2, 2, 0, 0] },
        },
        {
          name: 'Tank Level',
          type: 'line',
          yAxisIndex: 0,
          data: levels,
          smooth: 0.25,
          symbol: 'none',
          lineStyle: { color: ACCENT, width: 2.6 },
        },
      ],
    }
  }, [tank, domain])

  const patternOption = useMemo(() => {
    const dayCount = domain === '7D' ? 7 : domain === '14D' ? 14 : ridgelineData.length
    const daysData = ridgelineData.slice(0, dayCount)
    const N = daysData.length
    const hours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2,'0')}:00`)

    // Ridgeline layout: each row is RIDGE_ROW_H px tall, rows overlap by RIDGE_OVERLAP px
    const ROW_H = RIDGE_ROW_H
    const STEP = RIDGE_STEP
    const LEFT = 68
    const RIGHT = 16
    const TOP_PAD = 10
    const BOT_PAD = 28
    const totalH = (N - 1) * STEP + ROW_H + TOP_PAD + BOT_PAD

    // Build grids, axes, series — row 0 = oldest day at BOTTOM, row N-1 = newest at TOP
    const grids = daysData.map((_, i) => ({
      left: LEFT,
      right: RIGHT,
      // bottom row (oldest) has highest top pixel value; newer days stack upward
      top: TOP_PAD + (N - 1 - i) * STEP,
      height: ROW_H,
      show: false,
    }))

    const xAxes = daysData.map((_, i) => ({
      type: 'category',
      gridIndex: i,
      data: hours,
      boundaryGap: false,
      // Only show x-axis labels on the bottom-most row (oldest day)
      axisLabel: i === 0
        ? { color: '#94a3b8', fontSize: 9, interval: 3 }
        : { show: false },
      axisLine: i === 0
        ? { lineStyle: { color: '#e2e8f0' } }
        : { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
    }))

    const yAxes = daysData.map((_, i) => ({
      type: 'value',
      gridIndex: i,
      min: RIDGE_MEAN - RIDGE_AMP - 4,
      max: RIDGE_MEAN + RIDGE_AMP + 4,
      axisLabel: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
    }))

    const series = daysData.map((dayObj, i) => {
      const color = RIDGE_PALETTE[Math.round(i * (RIDGE_PALETTE.length - 1) / Math.max(N - 1, 1))]
      return {
        type: 'line',
        name: dayObj.date,
        xAxisIndex: i,
        yAxisIndex: i,
        data: shapedRow(i),
        smooth: 0.45,
        symbol: 'none',
        z: i + 1,
        lineStyle: { color: 'rgba(255,255,255,0.85)', width: 1.5 },
        areaStyle: { color, opacity: 0.88 },
      }
    })

    // Y-axis date labels rendered as graphic elements on the left
    const graphic = daysData.map((dayObj, i) => ({
      type: 'text',
      left: 4,
      top: TOP_PAD + (N - 1 - i) * STEP + ROW_H * 0.3,
      style: {
        text: dayObj.date,
        fontSize: 9,
        fill: '#64748b',
        textAlign: 'left',
      },
      silent: true,
    }))

    return {
      backgroundColor: 'transparent',
      grid: grids,
      xAxis: xAxes,
      yAxis: yAxes,
      series,
      graphic,
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#fff',
        borderColor: '#e2e8f0',
        textStyle: { color: '#1e293b', fontSize: 11 },
        axisPointer: { type: 'line' },
        formatter: (params) => {
          if (!params.length) return ''
          const hour = params[0]?.axisValue
          const lines = params.slice().reverse().map(p =>
            `<span style="color:${p.color};font-size:9px">■</span> ${p.seriesName}: <b>${typeof p.value === 'number' ? p.value.toFixed(1) : '—'} ft</b>`
          ).join('<br/>')
          return `<b>Hour ${hour}</b><br/>${lines}`
        }
      },
    }
  }, [domain])

  // Height in px for the ridgeline chart based on day count
  const ridgelineHeight = useMemo(() => {
    const N = domain === '7D' ? 7 : domain === '14D' ? 14 : ridgelineData.length
    return (N - 1) * RIDGE_STEP + RIDGE_ROW_H + 38
  }, [domain])

  return (
    <div className="graph-section">
      <div className="graph-card">
        <div className="graph-card-header">
          <div className="view-toggle">
            <button
              type="button"
              className={`view-btn${view === 'trend' ? ' active' : ''}`}
              onClick={() => setView('trend')}
              title="Standard time-series level graph"
            >
              Level Graph
            </button>
            <button
              type="button"
              className={`view-btn${view === 'pattern' ? ' active' : ''}`}
              onClick={() => setView('pattern')}
              title="Daily pattern ridgeline — each day as a separate row"
            >
              Ridgeline
            </button>
          </div>
          <div className="domain-toggle">
            {(view === 'pattern' ? ['7D','14D','All'] : ['1D','3D','7D','30D']).map(d => (
              <button
                key={d}
                type="button"
                className={`domain-btn${domain === d ? ' active' : ''}`}
                onClick={() => handleSelectDuration(d)}
              >{d}</button>
            ))}
          </div>
        </div>
        {promptDuration && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '6px 12px', margin: '8px 0', borderRadius: 8, background: '#eff6ff', border: '1px solid #bfdbfe', fontSize: 12, color: '#1e3a8a' }}>
            <span>Set <strong>{promptDuration}</strong> duration for the next time you open the program?</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" onClick={saveDuration} style={{ background: '#0284c7', color: '#fff', border: 'none', borderRadius: 6, padding: '3px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>Yes</button>
              <button type="button" onClick={() => setPromptDuration(null)} style={{ background: '#fff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: 6, padding: '3px 9px', fontSize: 11, cursor: 'pointer' }}>No</button>
            </div>
          </div>
        )}
        <div className="graph-view-label">
          {view === 'pattern'
            ? 'Ridgeline — each row = one day, overlapping fills. x = hour of day, color = date order.'
            : '← Continuous level history over selected period →'
          }
        </div>
        <ReactECharts
          option={view === 'pattern' ? patternOption : trendOption}
          style={{ height: view === 'pattern' ? `${ridgelineHeight}px` : '210px' }}
          notMerge
          key={`${view}-${domain}`}
        />
      </div>
    </div>
  )
}
