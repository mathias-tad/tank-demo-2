import ReactECharts from 'echarts-for-react'
import { alarmData, dailyDateLabels } from '../mockData'

const PRIMARY_BLUE = '#0284c7'
const LIGHT_BLUE   = '#93c5fd'

const ACTIVE = [
  { sev: 'HIGH', name: 'High Level Alarm',   time: 'Nov 17 · 09:41 AM', ack: false },
  { sev: 'WARN', name: 'Fill Rate Degraded', time: 'Nov 15 · 02:14 PM', ack: true  },
]

export default function AlarmHistory() {
  const option = {
    backgroundColor: 'transparent',
    animationDuration: 400,
    grid: { top: 18, right: 16, bottom: 32, left: 40 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#ffffff',
      borderColor: PRIMARY_BLUE,
      borderWidth: 1,
      textStyle: { color: '#1e293b', fontSize: 11 },
      formatter: (params) => {
        if (!params?.[0]) return ''
        const { axisValue, value } = params[0]
        return `<div style="padding:2px 4px"><div style="color:#64748b;font-size:10px;margin-bottom:2px">${axisValue}</div><strong style="color:${PRIMARY_BLUE}">${value} alarm${value !== 1 ? 's' : ''}</strong></div>`
      },
    },
    xAxis: {
      type: 'category',
      data: dailyDateLabels,
      axisLine: { lineStyle: { color: '#cbd5e1' } },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 10, interval: 6, rotate: 0 },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value', minInterval: 1,
      axisLine: { show: false }, axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 10 },
      splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } },
    },
    series: [{
      name: 'Alarms',
      type: 'bar',
      data: alarmData.map((v) => ({
        value: v,
        itemStyle: { color: v > 0 ? PRIMARY_BLUE : LIGHT_BLUE, opacity: v > 0 ? 0.88 : 0.45 },
      })),
      barMaxWidth: 14,
    }],
  }

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Alarm History</h2>
          <p className="card-sub">30-day event log · active &amp; acknowledged</p>
        </div>
      </div>

      <div className="active-alarms">
        {ACTIVE.map((a, i) => (
          <div key={i} className="alarm-item" style={{ background: '#f0f9ff', borderColor: '#bae6fd' }}>
            <div className="alarm-left">
              <span className="sev-pill" style={{ background: '#0284c7', color: '#fff' }}>{a.sev}</span>
              <span className="alarm-name">{a.name}</span>
            </div>
            <span className="alarm-time">{a.time}</span>
            {a.ack && <span className="ack-tag">ACK</span>}
          </div>
        ))}
      </div>

      <div className="alarm-chart">
        <ReactECharts option={option} notMerge lazyUpdate style={{ height: '100%', width: '100%' }} />
      </div>
    </section>
  )
}
