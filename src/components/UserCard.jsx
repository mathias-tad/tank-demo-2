import { isWaterRole, isActiveLast20Mins } from '../usersData'

const ROLE_COLORS = {
  Administrator: { bg: '#ede9fe', color: '#5b21b6' },
  Operator:      { bg: '#e0f2fe', color: '#0369a1' },
  Control:       { bg: '#cffafe', color: '#0e7490' },
  Monitor:       { bg: '#d1fae5', color: '#065f46' },
  Auditor:       { bg: '#fef3c7', color: '#92400e' },
  None:          { bg: '#f1f5f9', color: '#64748b' },
}

export default function UserCard({ user, onOpenDetail, onQuickTestAlert }) {
  const isWater = isWaterRole(user.selectedRole)
  const activeNow = isActiveLast20Mins(user.lastActivity)
  const roleStyle = ROLE_COLORS[user.selectedRole] || ROLE_COLORS.None
  const shortId = user.userId.slice(0, 8).toUpperCase()

  return (
    <div
      className="ue-card"
      onClick={() => onOpenDetail(user)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onOpenDetail(user)}
    >
      <div className="ue-header">
        <span className="ue-uid">{shortId}</span>
        <span className={`ue-status ${activeNow ? 'ue-status-on' : ''}`}>
          <span className="ue-status-dot" />
          {activeNow ? 'Active' : 'Standby'}
        </span>
      </div>

      <div className="ue-body">
        <div className="ue-avatar-wrap">
          <img src={user.avatar} alt={user.firstName} className="ue-avatar" />
        </div>
        <div className="ue-identity">
          <div className="ue-name">{user.firstName} {user.lastName}</div>
          <div className="ue-org">{user.organization}</div>
          <div className="ue-pills">
            <span className="ue-role-pill" style={{ background: roleStyle.bg, color: roleStyle.color }}>
              {user.selectedRole}
            </span>
            <span className={`ue-dept-pill ${isWater ? 'ue-dept-water' : 'ue-dept-tech'}`}>
              {isWater ? 'Water Ops' : 'Tech & Gov'}
            </span>
          </div>
        </div>
      </div>

      <div className="ue-specs">
        <div className="ue-spec-row">
          <span className="ue-spec-key">Mobile</span>
          <span className="ue-spec-val">{user.phoneNumber || '—'}</span>
        </div>
        <div className="ue-spec-row">
          <span className="ue-spec-key">Email</span>
          <span className="ue-spec-val ue-email">{user.email}</span>
        </div>
      </div>

      <div className="ue-relays">
        <span className={`ue-relay ${(user.alarmMessagesText || user.nodeMessagesText) ? 'on' : 'off'}`}>SMS</span>
        <span className={`ue-relay ${(user.alarmMessagesEmail || user.nodeMessagesEmail) ? 'on' : 'off'}`}>Email</span>
        <span className={`ue-relay ${(user.alarmMessagesScreen || user.nodeMessagesScreen) ? 'on' : 'off'}`}>Screen</span>
      </div>

      <div className="ue-footer">
        <button
          type="button"
          className="ue-ping-btn"
          onClick={e => { e.stopPropagation(); onQuickTestAlert(user) }}
        >
          Ping
        </button>
        <span className="ue-manage">Manage →</span>
      </div>
    </div>
  )
}
