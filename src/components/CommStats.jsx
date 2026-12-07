import ReactECharts from 'echarts-for-react'
import { rssiData, latencyData, uptimeData, dailyDateLabels } from '../mockData'

const C_UPTIME  = '#22c55e'
const C_RSSI    = '#6366f1'
const C_LATENCY = '#818cf8'

function sparkOption(data, color, unit) {
  return {
    backgroundColor: 'transparent',
    animation: false,
    grid: { top: 2, right: 2, bottom: 2, left: 2 },
    xAxis: { type: 'category', show: false, data: data.map((_, i) => i) },
    yAxis: { type: 'value', show: false },
    series: [{
      type: 'line', data, smooth: 0.4, showSymbol: false,
      lineStyle: { color, width: 1.6 },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [{ offset: 0, color: color + '33' }, { offset: 1, color: color + '00' }] } },
    }],
    tooltip: {
      trigger: 'axis', backgroundColor: '#ffffff', borderColor: color, borderWidth: 1,
      textStyle: { color: '#1e293b', fontSize: 11 },
      formatter: (p) => p?.[0] ? `${p[0].value}${unit}` : '',
    },
  }
}

export default function CommStats({ tank }) {
  const rows = [
    {
      label: 'Uptime',   color: C_UPTIME,  badge: 'ok',     badgeText: 'Excellent',
      val: `${uptimeData[uptimeData.length - 1]}%`,
      meta: `30-day avg · ${dailyDateLabels[0]} – ${dailyDateLabels[dailyDateLabels.length - 1]}`,
      data: uptimeData, unit: '%',
    },
    {
      label: 'RSSI',     color: C_RSSI,    badge: 'strong',  badgeText: 'Strong',
      val: `${rssiData[rssiData.length - 1]} dBm`,
      meta: `30-day signal · Last: ${dailyDateLabels[dailyDateLabels.length - 1]}`,
      data: rssiData, unit: ' dBm',
    },
    {
      label: 'Latency',  color: C_LATENCY, badge: 'stable',  badgeText: 'Stable',
      val: `${latencyData[latencyData.length - 1]} ms`,
      meta: `30-day avg round-trip · RTU poll interval 5 s`,
      data: latencyData, unit: ' ms',
    },
  ]

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Comm &amp; Signal Stats</h2>
          <p className="card-sub">30-day rolling window · RTU radio telemetry</p>
        </div>
      </div>
      <div className="spark-list">
        {rows.map((row) => (
          <div key={row.label} className="spark-row">
            <div className="spark-info">
              <div className="spark-top">
                <span className="spark-label">{row.label}</span>
                <span className={`spark-badge ${row.badge}`}>{row.badgeText}</span>
              </div>
              <div className="spark-val">{row.val}</div>
              <div className="spark-meta">{row.meta}</div>
            </div>
            <div className="spark-chart">
              <ReactECharts
                option={sparkOption(row.data, row.color, row.unit)}
                style={{ height: '52px', width: '100%' }}
                notMerge
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
