// Deterministic telemetry mock data for Timberline -> Ski Lift Tank

const clamp = (val, min, max) => Math.min(max, Math.max(min, val))
const round1 = (val) => Math.round(val * 10) / 10
const round2 = (val) => Math.round(val * 100) / 100

// 168 points (7 days x 24 hrs): timestamps + values 35-52ft sinusoidal
export const tankLevelData = Array.from({ length: 168 }, (_, idx) => {
  const dayOffset = Math.floor(idx / 24)
  const hour = idx % 24
  const dayNum = 11 + dayOffset // 11/11/26 .. 11/17/26
  const hh = String(hour).padStart(2, '0')
  const timestamp = `11/${String(dayNum).padStart(2, '0')} ${hh}:00`

  // Smooth diurnal sinusoidal cycle between 35.0 and 52.0 ft
  const primary = Math.sin(((hour - 7) / 24) * Math.PI * 2) * 6.8
  const multiDayDrift = Math.sin((idx / 168) * Math.PI * 2.5) * 1.4
  const harmonic = Math.cos(((hour + dayOffset * 2) / 12) * Math.PI * 2) * 0.6
  const raw = idx === 167 ? 42.3 : 43.5 + primary + multiDayDrift + harmonic

  return {
    timestamp,
    day: `11/${String(dayNum).padStart(2, '0')}/26`,
    hour: `${hh}:00`,
    value: round1(clamp(raw, 35, 52)),
  }
})

// 17 objects { date: '11/01/26', values: [24 hourly readings 35-52ft] }
export const ridgelineData = Array.from({ length: 17 }, (_, dayIdx) => {
  const dayStr = String(dayIdx + 1).padStart(2, '0')
  const date = `11/${dayStr}/26`
  const phaseShift = (dayIdx % 5) * 0.45 - 0.9
  const amplitude = 6.2 + Math.sin(dayIdx * 0.6) * 1.6
  const baseMid = 43.2 + Math.cos(dayIdx * 0.4) * 0.9

  const values = Array.from({ length: 24 }, (_, hr) => {
    const wave = Math.sin(((hr - 6.5 + phaseShift) / 24) * Math.PI * 2) * amplitude
    const secondary = Math.sin(((hr + dayIdx) / 8) * Math.PI * 2) * 0.75
    return round1(clamp(baseMid + wave + secondary, 35, 52))
  })

  return { date, values }
})

// 30 daily values -65 to -85 (dBm)
export const rssiData = Array.from({ length: 30 }, (_, i) => {
  if (i === 29) return -72
  const val = -74 + Math.sin(i * 0.45) * 6.5 + Math.cos(i * 0.9) * 2.5
  return Math.round(clamp(val, -85, -65))
})

// 30 daily values 0.8 to 2.1 (seconds)
export const latencyData = Array.from({ length: 30 }, (_, i) => {
  if (i === 29) return 1.2
  const val = 1.32 + Math.sin(i * 0.52) * 0.38 + Math.cos(i * 1.1) * 0.18
  return round2(clamp(val, 0.8, 2.1))
})

// 30 daily values 95 to 100 (%)
export const uptimeData = Array.from({ length: 30 }, (_, i) => {
  if (i === 29) return 98.7
  const val = 98.4 + Math.sin(i * 0.4) * 1.2 + Math.cos(i * 0.85) * 0.5
  return round1(clamp(val, 95, 100))
})

// 30 daily counts 0 to 8
export const alarmData = [
  1, 0, 2, 1, 3, 2, 0, 1, 6, 4,
  2, 1, 0, 3, 5, 7, 2, 1, 0, 2,
  4, 8, 3, 1, 2, 0, 3, 6, 2, 1,
]

export const dailyDateLabels = Array.from({ length: 30 }, (_, i) => {
  // 10/19 through 11/17
  const day = 19 + i
  if (day <= 31) return `10/${day}`
  return `11/${String(day - 31).padStart(2, '0')}`
})
