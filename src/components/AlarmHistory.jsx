import ReactECharts from 'echarts-for-react'
import { alarmData, dailyDateLabels } from '../mockData'

const NORMAL_COLOR = '#6366f1'
const ALARM_COLOR  = '#ef4444'

const ACTIVE = [
  { sev: 'HIGH', name: 'High Level Alarm',   time: 'Nov 17 · 09:41 AM', ack: false },
  { sev: 'WARN', name: 'Fill Rate Degraded', time: 'Nov 15 · 02:14 PM', ack: true  },
]

export default function AlarmHistory() {
  const option = {
    backgroundColor: 'transparent',
    animationDuration: 400,
    grid: { top: 18, right: 16, bottom: 32, left: 48 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#ffffff',
      borderColor: NORMAL_COLOR,
      borderWidth: 1,
      textStyle: { color: '#1e293b', fontSize: 11 },
      formatter: (params) => {
        if (!params?.[0]) return ''
        const { axisValue, value } = params[0]
        return `<div style="padding:2px 4px"><div style="color:#94a3b8;font-size:10px;margin-bottom:2px">${axisValue}</div><strong>${value} alarm${value !== 1 ? 's' : ''}</strong></div>`
      },
    },
    xAxis: {
      type: 'category',
      data: dailyDateLabels,
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
      axisLabel: { color: '#94a3b8', fontSize: 10, interval: 6, rotate: 0 },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value', minInterval: 1,
      axisLine: { show: false }, axisTick: { show: false },
      axisLabel: { color: '#94a3b8', fontSize: 10 },
      splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
    },
    series: [{
      name: 'Alarms',
      type: 'bar',
      data: alarmData.map((v) => ({
        value: v,
        itemStyle: { color: v > 0 ? ALARM_COLOR : NORMAL_COLOR, opacity: v > 0 ? 0.85 : 0.35 },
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
          <div key={i} className="alarm-item">
            <div className="alarm-left">
              <span className="sev-pill">{a.sev}</span>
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
