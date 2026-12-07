import { isActiveLast20Mins } from '../usersData'

const ROLE_COLORS = {
  Administrator: 'role-admin',
  Operator: 'role-operator',
  Control: 'role-control',
  Monitor: 'role-monitor',
  Auditor: 'role-auditor',
  None: 'role-none',
}

export default function UserListView({ users, onOpenDetail, onSendLink, onResetPassword, onDelete, onQuickTestAlert }) {
  return (
    <div className="ul-wrap">
      <table className="ul-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Organization</th>
            <th>Mobile</th>
            <th>Last Activity</th>
            <th>Relays</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => {
            const active = isActiveLast20Mins(user.lastActivity)
            return (
              <tr key={user.userId} className={active ? 'ul-row-active' : ''} onClick={() => onOpenDetail(user)}>
                <td>
                  <div className="ul-user-cell">
                    <img src={user.avatar} alt={user.firstName} className="ul-avatar" />
                    <div>
                      <div className="ul-fullname">{user.firstName} {user.lastName}</div>
                      <div className="ul-email">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`ul-role-badge ${ROLE_COLORS[user.selectedRole] || ''}`}>{user.selectedRole}</span>
                </td>
                <td className="ul-org">{user.organization}</td>
                <td className="ul-phone">{user.phoneNumber}</td>
                <td>
                  <span className={`ul-status ${active ? 'ul-status-on' : 'ul-status-off'}`}>
                    <span className="ul-status-dot" />
                    {active ? 'Active (20m)' : new Date(user.lastActivity).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </td>
                <td>
                  <div className="ul-relays">
                    <span className={`uc-relay ${(user.alarmMessagesText || user.nodeMessagesText) ? 'on' : 'off'}`}>SMS</span>
                    <span className={`uc-relay ${(user.alarmMessagesEmail || user.nodeMessagesEmail) ? 'on' : 'off'}`}>Email</span>
                    <span className={`uc-relay ${(user.alarmMessagesScreen || user.nodeMessagesScreen) ? 'on' : 'off'}`}>Screen</span>
                  </div>
                </td>
                <td onClick={e => e.stopPropagation()}>
                  <div className="ul-actions">
                    <button type="button" className="ul-btn ul-btn-ping" onClick={() => onQuickTestAlert(user)} title="Send test ping">Ping</button>
                    <button type="button" className="ul-btn ul-btn-link" onClick={() => onSendLink(user)} title="Send magic link">Link</button>
                    <button type="button" className="ul-btn ul-btn-del" onClick={() => onDelete(user.userId)} title="Delete user">Del</button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
