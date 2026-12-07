import ReactECharts from 'echarts-for-react'
import { ACCENT, P2_COLOR } from '../theme'

const TIMES = Array.from({length: 48}, (_, i) => {
  const h = Math.floor(i / 2)
  const m = i % 2 === 0 ? '00' : '30'
  return `${String(h).padStart(2,'0')}:${m}`
})

const P1_DATA = Array.from({length: 48}, (_, i) => {
  const running = (i >= 10 && i <= 24) || (i >= 36 && i <= 44)
  return running ? parseFloat((14.2 + Math.sin(i * 0.6) * 0.9 + (Math.random() - 0.5) * 0.4).toFixed(2)) : 0
})

const P2_DATA = Array.from({length: 48}, (_, i) => {
  const running = (i >= 14 && i <= 30) || (i >= 38 && i <= 46)
  return running ? parseFloat((15.4 + Math.cos(i * 0.5) * 1.1 + (Math.random() - 0.5) * 0.5).toFixed(2)) : 0
})

function makePumpOption(data, label, color) {
  const maxVal = Math.max(...data)
  return {
    backgroundColor: 'transparent',
    animation: false,
    grid: { top: 8, right: 16, bottom: 24, left: 44 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#ffffff',
      borderColor: color,
      borderWidth: 1,
      textStyle: { color: '#1e293b', fontSize: 11 },
      formatter: (p) => p?.[0] ? `${p[0].axisValue}<br/>${label}: <strong style="color:${color}">${p[0].value.toFixed(1)} A</strong>` : ''
    },
    xAxis: {
      type: 'category', data: TIMES, boundaryGap: false,
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
      axisLabel: { color: '#94a3b8', fontSize: 9, interval: 11 },
    },
    yAxis: {
      type: 'value', min: 0, max: Math.ceil(maxVal * 1.25) || 20,
      axisLine: { show: false }, axisTick: { show: false },
      axisLabel: { color: '#94a3b8', fontSize: 9, formatter: '{value}A' },
      splitLine: { lineStyle: { color: '#f1f5f9' } },
    },
    series: [{
      type: 'line', data, smooth: 0.25, showSymbol: false,
      lineStyle: { color, width: 1.5 },
      itemStyle: { color },
      areaStyle: {
        color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: color + '30' }, { offset: 1, color: color + '00' }] }
      }
    }]
  }
}

export default function PumpCharts() {
  return (
    <section className="card pump-charts-card">
      <div className="card-header">
        <h2 className="card-title">Pump Current — 24 hr</h2>
        <div style={{display:'flex', gap: 10, alignItems:'center'}}>
          <span className="pump-legend-dot" style={{background: ACCENT}} /><span className="pump-legend-label">P1</span>
          <span className="pump-legend-dot" style={{background: P2_COLOR}} /><span className="pump-legend-label">P2</span>
        </div>
      </div>
      <div className="pump-chart-grid">
        <div className="pump-chart-wrap">
          <ReactECharts option={makePumpOption(P1_DATA, 'Pump 1', ACCENT)} style={{ height: '100%', width: '100%' }} notMerge />
        </div>
        <div className="pump-chart-wrap">
          <ReactECharts option={makePumpOption(P2_DATA, 'Pump 2', P2_COLOR)} style={{ height: '100%', width: '100%' }} notMerge />
        </div>
      </div>
    </section>
  )
}
