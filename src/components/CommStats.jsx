import ReactECharts from 'echarts-for-react'
import { rssiData, latencyData, uptimeData, dailyDateLabels } from '../mockData'

const PRIMARY_BLUE = '#0284c7'

function statusColor(metric, val) {
  if (metric === 'uptime') return val >= 95 ? '#16a34a' : val >= 88 ? '#eab308' : '#ef4444'
  if (metric === 'rssi') return val >= -78 ? '#16a34a' : val >= -95 ? '#eab308' : '#ef4444'
  // latency (0-6s, lower is better)
  return val <= 2.0 ? '#16a34a' : val <= 4.0 ? '#eab308' : '#ef4444'
}

function buildChartOption(data, min, max, unit) {
  return {
    backgroundColor: 'transparent',
    animation: false,
    grid: { top: 8, right: 8, bottom: 20, left: 40 },
    xAxis: {
      type: 'category',
      data: dailyDateLabels,
      axisLine: { lineStyle: { color: '#cbd5e1' } },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 9, interval: 9 },
    },
    yAxis: {
      type: 'value',
      min,
      max,
      splitNumber: 2,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 9, formatter: `{value}${unit}` },
      splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } },
    },
    series: [{
      type: 'line',
      data,
      smooth: 0.35,
      showSymbol: false,
      lineStyle: { color: PRIMARY_BLUE, width: 2 },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(2, 132, 199, 0.25)' },
            { offset: 1, color: 'rgba(2, 132, 199, 0.02)' },
          ],
        },
      },
    }],
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#ffffff',
      borderColor: PRIMARY_BLUE,
      borderWidth: 1,
      textStyle: { color: '#0f172a', fontSize: 11 },
      formatter: (p) => (p?.[0] ? `${p[0].axisValue}: <strong>${p[0].value}${unit}</strong>` : ''),
    },
  }
}

export default function CommStats({ tank }) {
  const uptimeVal = tank?.uptime ?? uptimeData[uptimeData.length - 1]
  const rssiVal = tank?.rssi ?? rssiData[rssiData.length - 1]
  const latencyVal = tank?.latency ?? Number((latencyData[latencyData.length - 1] / 1000 || 1.2).toFixed(1))

  // Ensure latency series is in seconds (0 - 6s)
  const latencySecData = latencyData.map((v) => (v > 10 ? Number((v / 1000).toFixed(2)) : Number(v.toFixed(2))))

  const rows = [
    {
      key: 'uptime',
      label: 'Uptime',
      valText: `${uptimeVal}%`,
      min: 80,
      max: 100,
      unit: '%',
      data: uptimeData,
      pctFill: Math.max(5, Math.min(100, ((uptimeVal - 80) / 20) * 100)),
      barColor: statusColor('uptime', uptimeVal),
    },
    {
      key: 'rssi',
      label: 'RSSI',
      valText: `${rssiVal} dBm`,
      min: -120,
      max: -50,
      unit: '',
      data: rssiData,
      pctFill: Math.max(5, Math.min(100, ((rssiVal - -120) / 70) * 100)),
      barColor: statusColor('rssi', rssiVal),
    },
    {
      key: 'latency',
      label: 'Latency',
      valText: `${latencyVal} s`,
      min: 0,
      max: 6,
      unit: 's',
      data: latencySecData,
      pctFill: Math.max(5, Math.min(100, (latencyVal / 6) * 100)),
      barColor: statusColor('latency', latencyVal),
    },
  ]

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Comm &amp; Signal Stats</h2>
          <p className="card-sub">30-day telemetry · labeled axes &amp; status bar</p>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {rows.map((row) => (
          <div
            key={row.key}
            style={{
              display: 'grid',
              gridTemplateColumns: '92px 1fr 16px',
              alignItems: 'center',
              gap: 8,
              padding: '6px 8px',
              borderRadius: 8,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>{row.label}</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>{row.valText}</div>
              <div style={{ fontSize: 9.5, color: '#64748b' }}>
                {row.min}{row.unit} to {row.max}{row.unit}
              </div>
            </div>

            <ReactECharts
              option={buildChartOption(row.data, row.min, row.max, row.unit)}
              style={{ height: '74px', width: '100%' }}
              notMerge
            />

            {/* Narrow right-hand status bar (Green = Good, Yellow = Marginal, Red = Bad) */}
            <div
              title={`${row.label}: ${row.valText}`}
              style={{
                width: 12,
                height: 64,
                borderRadius: 4,
                background: '#e2e8f0',
                display: 'flex',
                alignItems: 'flex-end',
                overflow: 'hidden',
                border: '1px solid #cbd5e1',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: `${row.pctFill}%`,
                  background: row.barColor,
                  transition: 'height 0.3s ease',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
