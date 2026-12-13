import { useMemo, useState } from 'react'

const TOTAL_H = 340
const TANK_W  = 120
const TANK_X  = 40
const CAP_H   = 14
const BASE_H  = 10
const INNER_W = TANK_W - 8

export default function TankGraphic({ tank }) {
  const [hovered, setHovered] = useState(null)
  const [alarmPreview, setAlarmPreview] = useState('normal')

  const stateColor = alarmPreview === 'alarm' ? '#ef4444' : alarmPreview === 'warn' ? '#eab308' : '#16a34a'
  const stateBg = alarmPreview === 'alarm' ? 'rgba(239,68,68,0.08)' : alarmPreview === 'warn' ? 'rgba(234,179,8,0.1)' : 'transparent'

  const fillPct    = tank ? Math.round((tank.level  / tank.height) * 100) : 0
  const highSetPct = 85
  const lowSetPct  = 65

  const svgH    = 260
  const bodyTop = 24
  const bodyBot = svgH - 22
  const bodyH   = bodyBot - bodyTop
  const waterH  = Math.round((fillPct / 100) * bodyH)
  const waterY  = bodyBot - waterH

  const highY = Math.round(bodyBot - (highSetPct / 100) * bodyH)
  const lowY  = Math.round(bodyBot - (lowSetPct  / 100) * bodyH)

  const volumeGal = tank ? Math.round(fillPct * tank.capacity / 100) : 0

  const labels = useMemo(() => [
    { y: highY, text: `HIGH SET — ${(tank?.height * 0.85 || 0).toFixed(1)} ft`, color: '#dc2626', dash: '4 3' },
    { y: lowY,  text: `LOW SET — ${(tank?.height * 0.65 || 0).toFixed(1)} ft`,  color: 'var(--accent)', dash: '3 3' },
  ], [highY, lowY, tank])

  return (
    <section className="card vessel-card" style={{ borderColor: alarmPreview === 'normal' ? undefined : stateColor, background: stateBg || undefined }}>
      <div className="vessel-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Diego Artwork Slot</span>
        <div style={{ display: 'inline-flex', gap: 4 }}>
          {['normal', 'warn', 'alarm'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setAlarmPreview(s)}
              style={{
                fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 999, cursor: 'pointer',
                border: '1px solid ' + (alarmPreview === s ? stateColor : '#cbd5e1'),
                background: alarmPreview === s ? stateColor : '#fff',
                color: alarmPreview === s ? '#fff' : '#475569',
                textTransform: 'capitalize',
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <span className={`chip${fillPct >= highSetPct || fillPct <= lowSetPct ? ' chip-warn' : ''}`}>
          {fillPct}% Full
        </span>
      </div>

      <div className="vessel-wrap">
        <svg viewBox={`0 0 200 ${svgH}`} className="vessel-svg" aria-label="Tank fill level diagram">
          <defs>
            <linearGradient id="d2ShellGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#eef2ff" />
              <stop offset="100%" stopColor="#c7d2fe" />
            </linearGradient>
            <linearGradient id="d2WaterGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#a5b4fc" stopOpacity="0.9" />
              <stop offset="50%"  stopColor="#6366f1" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#3730a3" stopOpacity="1" />
            </linearGradient>
            <clipPath id="d2BodyClip">
              <rect x={TANK_X + 4} y={bodyTop} width={INNER_W} height={bodyH} rx="3" />
            </clipPath>
          </defs>

          {/* Tank shell */}
          <rect x={TANK_X} y={bodyTop - CAP_H} width={TANK_W} height={CAP_H} rx="4" ry="4"
            fill="url(#d2ShellGrad)" stroke="var(--border)" strokeWidth="1" />
          <rect x={TANK_X} y={bodyTop} width={TANK_W} height={bodyH}
            fill="var(--surface-2)" stroke="var(--border)" strokeWidth="1.5" />
          <rect x={TANK_X} y={bodyBot} width={TANK_W} height={BASE_H} rx="2" ry="2"
            fill="url(#d2ShellGrad)" stroke="var(--border)" strokeWidth="1" />

          {/* Water fill */}
          {waterH > 0 && (
            <g clipPath="url(#d2BodyClip)">
              <rect x={TANK_X + 4} y={waterY} width={INNER_W} height={waterH}
                fill="url(#d2WaterGrad)" opacity="0.92" />
              <ellipse cx={TANK_X + 4 + INNER_W / 2} cy={waterY + 2} rx={INNER_W / 2 - 2} ry="3"
                fill="rgba(255,255,255,0.28)" />
            </g>
          )}

          {/* Set-point lines */}
          {labels.map((lb, idx) => (
            <line key={idx}
              x1={TANK_X - 12} y1={lb.y} x2={TANK_X + TANK_W + 12} y2={lb.y}
              stroke={lb.color} strokeWidth="1.2" strokeDasharray={lb.dash} opacity="0.75" />
          ))}

          {/* Ruler ticks */}
          {[0, 25, 50, 75, 100].map((pct) => {
            const ty = Math.round(bodyBot - (pct / 100) * bodyH)
            return (
              <g key={pct}>
                <line x1={TANK_X + TANK_W} y1={ty} x2={TANK_X + TANK_W + 5} y2={ty}
                  stroke="var(--border)" strokeWidth="1" />
                <text x={TANK_X + TANK_W + 8} y={ty + 4} fontSize="8.5" fill="var(--t3)" fontFamily="var(--mono)">
                  {pct}%
                </text>
              </g>
            )
          })}

          {/* Fill % label */}
          {waterH > 28 && (
            <text
              x={TANK_X + 4 + INNER_W / 2} y={waterY + waterH / 2 + 6}
              textAnchor="middle" fontSize="17" fontWeight="700"
              fill="#ffffff" opacity="0.85" fontFamily="var(--mono)"
            >
              {fillPct}%
            </text>
          )}
        </svg>
      </div>

      <div className="status-row">
        {[
          { label: 'Level',  value: `${tank?.level ?? '--'} ft`,          dot: stateColor,     tip: `Sensor: Radar (${alarmPreview.toUpperCase()})\nRange: 0–${tank?.height} ft` },
          { label: 'Battery', value: `${tank?.voltage ?? '12.8'} V`,      dot: stateColor,     tip: `Battery Box Overlay\nTurns red when voltage is low` },
          { label: 'Height', value: `${tank?.height ?? '--'} ft`,         dot: '#3b82f6',      tip: 'Nominal tank height\nHover items show docs' },
        ].map((item) => (
          <div
            key={item.label}
            className="status-box"
            onMouseEnter={() => setHovered(item.label)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="status-box-top">
              <span className="status-dot" style={{ background: item.dot }} />
              <span className="status-label">{item.label}</span>
            </div>
            <div className="status-value">{item.value}</div>
            {hovered === item.label && (
              <div className="status-tooltip" style={{ whiteSpace: 'pre-line' }}>{item.tip}</div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
