import { useState, useEffect } from 'react'
import { ORIGINAL_ROLES, isWaterRole, isActiveLast20Mins } from '../usersData'

const BLANK_USER = {
  userId: '',
  email: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  organization: 'Extreme Endeavors',
  phoneNumber: '',
  selectedRole: 'Operator',
  lastActivity: new Date().toISOString(),
  nodeMessagesScreen: true,
  nodeMessagesText: true,
  nodeMessagesEmail: false,
  eemacsMessagesScreen: true,
  eemacsMessagesText: true,
  eemacsMessagesEmail: false,
  alarmMessagesScreen: true,
  alarmMessagesText: true,
  alarmMessagesEmail: true,
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
}

function RoutingMatrix({ data }) {
  const channels = [
    { key: 'Screen', node: data.nodeMessagesScreen, ee: data.eemacsMessagesScreen, alarm: data.alarmMessagesScreen },
    { key: 'SMS', node: data.nodeMessagesText, ee: data.eemacsMessagesText, alarm: data.alarmMessagesText },
    { key: 'Email', node: data.nodeMessagesEmail, ee: data.eemacsMessagesEmail, alarm: data.alarmMessagesEmail },
  ]
  return (
    <div className="um-matrix">
      <div className="um-matrix-head">
        <span />
        <span>Smart Node</span>
        <span>EEMACS</span>
        <span>Alarm</span>
      </div>
      {channels.map(c => (
        <div key={c.key} className="um-matrix-row">
          <span className="um-matrix-ch">{c.key}</span>
          <span className={c.node ? 'um-on' : 'um-off'}>{c.node ? '✓ ON' : '— OFF'}</span>
          <span className={c.ee ? 'um-on' : 'um-off'}>{c.ee ? '✓ ON' : '— OFF'}</span>
          <span className={c.alarm ? 'um-on' : 'um-off'}>{c.alarm ? '✓ ON' : '— OFF'}</span>
        </div>
      ))}
    </div>
  )
}

function RoutingFieldsets({ data, onChange }) {
  const sections = [
    { label: 'Smart Node Messages', screenKey: 'nodeMessagesScreen', textKey: 'nodeMessagesText', emailKey: 'nodeMessagesEmail' },
    { label: 'EEMACS Messages', screenKey: 'eemacsMessagesScreen', textKey: 'eemacsMessagesText', emailKey: 'eemacsMessagesEmail' },
    { label: 'Alarm Messages', screenKey: 'alarmMessagesScreen', textKey: 'alarmMessagesText', emailKey: 'alarmMessagesEmail' },
  ]
  return (
    <div className="um-fieldsets">
      {sections.map(s => (
        <fieldset key={s.label} className="um-fieldset">
          <legend>{s.label}</legend>
          {[['Screen', s.screenKey], ['SMS', s.textKey], ['Email', s.emailKey]].map(([lbl, key]) => (
            <label key={key} className="um-check-row">
              <input type="checkbox" checked={data[key]} onChange={e => onChange(key, e.target.checked)} />
              <span>{lbl}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  )
}

export default function UserModal({ isOpen, onClose, user, onSave, onDelete, onSendLink, onResetPassword, isNew = false }) {
  const [editing, setEditing] = useState(isNew)
  const [form, setForm] = useState(BLANK_USER)

  useEffect(() => {
    if (!isOpen) return
    if (user) {
      setForm({ ...user, password: '', confirmPassword: '' })
      setEditing(false)
    } else if (isNew) {
      setForm({ ...BLANK_USER, userId: `usr-${Math.random().toString(36).slice(2, 11)}` })
      setEditing(true)
    }
  }, [isOpen, user, isNew])

  if (!isOpen) return null

  const isWater = isWaterRole(form.selectedRole)
  const activeNow = isActiveLast20Mins(form.lastActivity)

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.firstName || !form.lastName || !form.email || !form.organization) {
      alert('Please fill out all required fields.')
      return
    }
    if (isNew && form.password && form.password !== form.confirmPassword) {
      alert('Passwords do not match.')
      return
    }
    onSave(form)
    setEditing(false)
    onClose()
  }

  return (
    <div className="um-overlay" onClick={onClose}>
      <div className="um-dialog" onClick={e => e.stopPropagation()}>

        <div className="um-dialog-header">
          <div>
            <div className="um-category-tag">{isWater ? 'Water Operations Personnel' : 'Technology & Leadership'}</div>
            <h2 className="um-dialog-title">{isNew ? 'Create New User' : `${form.firstName} ${form.lastName}`}</h2>
            <p className="um-dialog-sub">ID: <code>{form.userId.slice(0, 12)}…</code> · {form.organization}</p>
          </div>
          <button type="button" className="um-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="um-dialog-body">
          {!editing ? (
            <div className="um-view">
              <div className="um-profile-row">
                <div className="um-profile-avatar-wrap">
                  <img src={form.avatar} alt={form.firstName} className="um-profile-avatar" />
                  {activeNow && <span className="um-active-beacon" title="Active within last 20 min" />}
                </div>
                <div className="um-profile-info">
                  <div className="um-profile-name">{form.firstName} {form.lastName}</div>
                  <div className="um-profile-org">{form.organization}</div>
                  <span className={`uc-role-pill uc-role-${form.selectedRole.toLowerCase()}`}>{form.selectedRole}</span>
                </div>
                <div className="um-profile-contacts">
                  <div className="um-contact-item">
                    <span className="um-contact-lbl">Mobile</span>
                    <strong>{form.phoneNumber || '—'}</strong>
                  </div>
                  <div className="um-contact-item">
                    <span className="um-contact-lbl">Email</span>
                    <strong>{form.email}</strong>
                  </div>
                  <div className="um-contact-item">
                    <span className="um-contact-lbl">Last activity</span>
                    <strong className={activeNow ? 'um-active-text' : ''}>{activeNow ? 'Active in last 20m' : new Date(form.lastActivity).toLocaleTimeString()}</strong>
                  </div>
                </div>
              </div>

              <div className="um-matrix-wrap">
                <div className="um-matrix-title">SCADA Message Routing</div>
                <RoutingMatrix data={form} />
              </div>

              <div className="um-view-actions">
                <button type="button" className="um-btn um-btn-edit" onClick={() => setEditing(true)}>Edit User</button>
                <button type="button" className="um-btn um-btn-reset" onClick={() => onResetPassword(form)}>Reset Password</button>
                <button type="button" className="um-btn um-btn-link" onClick={() => onSendLink(form)}>Send Link</button>
                {onDelete && (
                  <button
                    type="button"
                    className="um-btn um-btn-del"
                    onClick={() => {
                      if (confirm(`Delete ${form.firstName} ${form.lastName}?`)) { onDelete(form.userId); onClose() }
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="um-form">
              <div className="um-form-row">
                <div className="um-form-group">
                  <label>First Name *</label>
                  <input type="text" required value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="First Name" />
                </div>
                <div className="um-form-group">
                  <label>Last Name *</label>
                  <input type="text" required value={form.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Last Name" />
                </div>
              </div>
              <div className="um-form-row">
                <div className="um-form-group">
                  <label>Email *</label>
                  <input type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="Email" />
                </div>
                <div className="um-form-group">
                  <label>Organization *</label>
                  <input type="text" required value={form.organization} onChange={e => set('organization', e.target.value)} />
                </div>
              </div>
              <div className="um-form-row">
                <div className="um-form-group">
                  <label>Mobile Number</label>
                  <input type="text" value={form.phoneNumber} onChange={e => set('phoneNumber', e.target.value)} placeholder="Phone" />
                </div>
                <div className="um-form-group">
                  <label>Role</label>
                  <select value={form.selectedRole} onChange={e => set('selectedRole', e.target.value)}>
                    {ORIGINAL_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              {isNew && (
                <div className="um-form-row">
                  <div className="um-form-group">
                    <label>Password</label>
                    <input type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="Password" />
                  </div>
                  <div className="um-form-group">
                    <label>Confirm Password</label>
                    <input type="password" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} placeholder="Confirm" />
                  </div>
                </div>
              )}

              <RoutingFieldsets data={form} onChange={set} />

              <div className="um-form-actions">
                <button type="button" className="um-btn um-btn-cancel" onClick={() => { if (isNew) onClose(); else setEditing(false) }}>Cancel</button>
                <button type="submit" className="um-btn um-btn-save">{isNew ? 'Register User' : 'Update User'}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
