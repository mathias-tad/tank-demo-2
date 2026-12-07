import { useState } from 'react'
import { initialScadaUsers, ORIGINAL_ROLES, isActiveLast20Mins, isWaterRole } from '../usersData'
import UserCard from './UserCard'
import UserListView from './UserListView'
import UserModal from './UserModal'

export default function UserManagement({ onNavigate }) {
  const [users, setUsers] = useState(initialScadaUsers)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [viewMode, setViewMode] = useState('list')
  const [selectedUser, setSelectedUser] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [toast, setToast] = useState('')

  const triggerToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3500)
  }

  const openDetail = (user) => { setSelectedUser(user); setIsNew(false); setIsModalOpen(true) }
  const openNew = () => { setSelectedUser(null); setIsNew(true); setIsModalOpen(true) }

  const handleSave = (data) => {
    if (isNew) {
      setUsers(u => [data, ...u])
      triggerToast(`Enlisted user ${data.firstName} ${data.lastName}.`)
    } else {
      setUsers(u => u.map(x => x.userId === data.userId ? data : x))
      triggerToast(`Updated profile for ${data.firstName} ${data.lastName}.`)
    }
  }

  const handleDelete = (userId) => {
    const target = users.find(u => u.userId === userId)
    setUsers(u => u.filter(x => x.userId !== userId))
    triggerToast(`Removed ${target?.firstName || ''} ${target?.lastName || ''} from SCADA.`)
  }

  const handleSendLink = (user) => triggerToast(`Magic link sent to ${user.email}.`)
  const handleResetPassword = (user) => triggerToast(`Password reset dispatched to ${user.email}.`)
  const handleQuickTestAlert = (user) => triggerToast(`Test ping sent to ${user.firstName} ${user.lastName} via SMS & Email.`)

  const filtered = users.filter(u => {
    const q = search.toLowerCase()
    const match = `${u.firstName} ${u.lastName} ${u.organization} ${u.email} ${u.phoneNumber} ${u.selectedRole}`.toLowerCase().includes(q)
    if (!match) return false
    if (roleFilter !== 'all' && u.selectedRole !== roleFilter) return false
    return true
  })

  const onDuty = users.filter(u => isActiveLast20Mins(u.lastActivity))
  const waterCount = users.filter(u => isWaterRole(u.selectedRole)).length
  const techCount = users.length - waterCount

  const NAV_TABS = ['Levels', 'Tanks', 'Processes', 'Data', 'Users']

  return (
    <div className="um-page">
      {toast && (
        <div className="um-toast">
          <span className="um-toast-dot" />
          {toast}
        </div>
      )}

      <nav className="um-nav">
        <div className="um-nav-inner">
          <div className="um-nav-left">
            {NAV_TABS.map(tab => (
              <button
                key={tab}
                type="button"
                className={`um-nav-btn${tab === 'Users' ? ' active' : ''}`}
                onClick={() => tab !== 'Users' && onNavigate()}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="um-nav-right">
            <span className="um-nav-greeting">Hi <strong>Travis!</strong></span>
            <button type="button" className="um-nav-logout">↪ Logout</button>
          </div>
        </div>
      </nav>

      <div className="um-stats-ribbon">
        <div className="um-stat-card">
          <span className="um-stat-label">Total SCADA Users</span>
          <div className="um-stat-row">
            <span className="um-stat-val">{users.length}</span>
            <span className="um-stat-tag">Registered accounts</span>
          </div>
        </div>
        <div className="um-stat-card">
          <span className="um-stat-label">Active (Last 20 Min)</span>
          <div className="um-stat-row">
            <span className="um-stat-val um-stat-green">{onDuty.length}</span>
            <span className="um-stat-tag">{Math.round((onDuty.length / users.length) * 100)}% online</span>
          </div>
        </div>
        <div className="um-stat-card">
          <span className="um-stat-label">Water Operations</span>
          <div className="um-stat-row">
            <span className="um-stat-val um-stat-accent">{waterCount}</span>
            <span className="um-stat-tag">Operator &amp; Control</span>
          </div>
        </div>
        <div className="um-stat-card">
          <span className="um-stat-label">Tech &amp; Governance</span>
          <div className="um-stat-row">
            <span className="um-stat-val um-stat-muted">{techCount}</span>
            <span className="um-stat-tag">Admin, Audit &amp; Monitor</span>
          </div>
        </div>
      </div>

      <div className="um-controls">
        <div className="um-search-wrap">
          <span className="um-search-icon">⌕</span>
          <input
            type="text"
            className="um-search"
            placeholder="Filter by name, organization, phone, role…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button type="button" className="um-search-clear" onClick={() => setSearch('')}>✕</button>}
        </div>

        <div className="um-role-wrap">
          <label className="um-role-label">Role:</label>
          <select className="um-role-select" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="all">All Roles</option>
            {ORIGINAL_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div className="um-view-toggle">
          <button type="button" className={`um-view-btn${viewMode === 'card' ? ' active' : ''}`} onClick={() => setViewMode('card')}>Cards</button>
          <button type="button" className={`um-view-btn${viewMode === 'list' ? ' active' : ''}`} onClick={() => setViewMode('list')}>List</button>
        </div>

        <button type="button" className="um-add-btn" onClick={openNew}>+ Add User</button>
      </div>

      <div className="um-active-banner">
        <div className="um-active-left">
          <span className="um-live-dot" />
          <strong>Active in last 20 min:</strong>
          <div className="um-active-names">
            {onDuty.map(u => (
              <span key={u.userId} className="um-active-badge">{u.firstName} {u.lastName}</span>
            ))}
          </div>
        </div>
        <span className="um-active-count">{onDuty.length} online now</span>
      </div>

      <main className="um-main">
        {viewMode === 'card' ? (
          <div className="um-grid">
            {filtered.map(user => (
              <UserCard
                key={user.userId}
                user={user}
                onOpenDetail={openDetail}
                onQuickTestAlert={handleQuickTestAlert}
              />
            ))}
          </div>
        ) : (
          <UserListView
            users={filtered}
            onOpenDetail={openDetail}
            onSendLink={handleSendLink}
            onResetPassword={handleResetPassword}
            onDelete={handleDelete}
            onQuickTestAlert={handleQuickTestAlert}
          />
        )}

        {filtered.length === 0 && (
          <div className="um-empty">
            <p>No users match your filter.</p>
            <button type="button" className="um-reset-btn" onClick={() => { setSearch(''); setRoleFilter('all') }}>Reset Filters</button>
          </div>
        )}
      </main>

      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={selectedUser}
        onSave={handleSave}
        onDelete={handleDelete}
        onSendLink={handleSendLink}
        onResetPassword={handleResetPassword}
        isNew={isNew}
      />
    </div>
  )
}
