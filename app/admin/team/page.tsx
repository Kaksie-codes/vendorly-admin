// -----------------------------------------------------------------------------
// File: page.tsx
// Path: app/admin/team/page.tsx
// Super-admin only — manage admin team members and their roles
// -----------------------------------------------------------------------------

'use client'

import React, { useState, useMemo } from 'react'
import { mockAdminTeam } from '@/lib/mock-data'
import type { AdminUser, AdminRole } from '@/types'
import { Select } from '@/components/ui/Select'

// ─── Role config ─────────────────────────────────────────────────────────────

const ROLE_META: Record<AdminRole, { label: string; bg: string; color: string; description: string }> = {
  super_admin:      { label: 'Super Admin',      bg: '#fef3c7', color: '#d97706', description: 'Full platform access, team management, billing' },
  vendor_manager:   { label: 'Vendor Manager',   bg: '#ede9fe', color: '#7c3aed', description: 'Approve/suspend vendors, review applications' },
  order_manager:    { label: 'Order Manager',    bg: '#dbeafe', color: '#2563eb', description: 'Manage orders, handle disputes, refunds' },
  finance_manager:  { label: 'Finance Manager',  bg: '#dcfce7', color: '#16a34a', description: 'Process payouts, view financial reports' },
  content_manager:  { label: 'Content Manager',  bg: '#fce7f3', color: '#db2777', description: 'Manage categories, reviews, banners' },
  support:          { label: 'Support',          bg: '#f3f4f6', color: '#6b7280', description: 'View orders and users, respond to tickets' },
}

const ROLE_OPTIONS = (Object.keys(ROLE_META) as AdminRole[]).map((r) => ({
  value: r,
  label: ROLE_META[r].label,
}))

// ─── Sub-components ───────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: AdminRole }) {
  const m = ROLE_META[role]
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: m.bg, color: m.color }}
    >
      {m.label}
    </span>
  )
}

function Avatar({ user }: { user: Pick<AdminUser, 'firstName' | 'lastName' | 'adminRole'> }) {
  const initials = `${user.firstName[0]}${user.lastName[0]}`
  const colors: Record<AdminRole, string> = {
    super_admin:     '#d97706',
    vendor_manager:  '#7c3aed',
    order_manager:   '#2563eb',
    finance_manager: '#16a34a',
    content_manager: '#db2777',
    support:         '#6b7280',
  }
  const bg = colors[user.adminRole]
  return (
    <div
      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
      style={{ backgroundColor: bg }}
    >
      {initials}
    </div>
  )
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(iso)
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type TeamMember = AdminUser & { _revoked?: boolean }

export default function AdminTeamPage() {
  const [team, setTeam]           = useState<TeamMember[]>(mockAdminTeam as TeamMember[])
  const [search, setSearch]       = useState('')
  const [roleFilter, setRoleFilter] = useState<AdminRole | 'all'>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [showInvite, setShowInvite] = useState(false)

  // Invite form
  const [inviteEmail, setInviteEmail]     = useState('')
  const [inviteFirst, setInviteFirst]     = useState('')
  const [inviteLast, setInviteLast]       = useState('')
  const [inviteRole, setInviteRole]       = useState<AdminRole>('support')
  const [inviting, setInviting]           = useState(false)

  const live = useMemo(() => team.filter((m) => !m._revoked), [team])

  const filtered = useMemo(() => {
    let list = [...live]
    if (roleFilter !== 'all') list = list.filter((m) => m.adminRole === roleFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (m) =>
          m.firstName.toLowerCase().includes(q) ||
          m.lastName.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q),
      )
    }
    return list
  }, [live, roleFilter, search])

  const counts = useMemo(() => {
    const out: Record<string, number> = { all: live.length }
    for (const role of Object.keys(ROLE_META) as AdminRole[]) {
      out[role] = live.filter((m) => m.adminRole === role).length
    }
    return out
  }, [live])

  const handleRoleChange = (id: string, newRole: AdminRole) => {
    setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, adminRole: newRole } : m)))
    setEditingId(null)
  }

  const handleRevoke = (id: string) => {
    setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, _revoked: true } : m)))
    setConfirmId(null)
  }

  const handleToggleStatus = (id: string) => {
    setTeam((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: m.status === 'active' ? 'suspended' : 'active' } : m,
      ),
    )
  }

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !inviteFirst.trim()) return
    setInviting(true)
    await new Promise((r) => setTimeout(r, 700))
    const newMember: TeamMember = {
      id:        `admin-${Date.now()}`,
      firstName: inviteFirst.trim(),
      lastName:  inviteLast.trim(),
      email:     inviteEmail.trim().toLowerCase(),
      adminRole: inviteRole,
      status:    'active',
      addedAt:   new Date().toISOString(),
    }
    setTeam((prev) => [newMember, ...prev])
    setInviting(false)
    setShowInvite(false)
    setInviteEmail('')
    setInviteFirst('')
    setInviteLast('')
    setInviteRole('support')
  }

  return (
    <div className="p-5 lg:p-7 max-w-[1100px] space-y-5">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="admin-page-title">Team Management</p>
          <p className="text-sm text-[#9ca3af] mt-0.5">
            Manage admin accounts and role assignments · super admin only
          </p>
        </div>
        <button
          onClick={() => setShowInvite(true)}
          className="flex items-center gap-2 bg-[#ef4444] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#dc2626] transition-colors self-start shadow-sm"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add admin
        </button>
      </div>

      {/* ── Role summary cards ── */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {(Object.keys(ROLE_META) as AdminRole[]).map((role) => {
          const m = ROLE_META[role]
          return (
            <button
              key={role}
              onClick={() => setRoleFilter(roleFilter === role ? 'all' : role)}
              className={`rounded-2xl p-3 text-left border transition-all ${
                roleFilter === role
                  ? 'border-[#ef4444] shadow-sm'
                  : 'border-[#e5e5e5] bg-white hover:border-[#d1d5db]'
              }`}
              style={{ background: roleFilter === role ? m.bg : undefined }}
            >
              <p className="text-2xl font-bold" style={{ color: m.color }}>{counts[role] ?? 0}</p>
              <p className="text-[0.65rem] font-semibold text-[#9ca3af] mt-0.5 leading-tight">{m.label}</p>
            </button>
          )
        })}
      </div>

      {/* ── Filter bar ── */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative w-full sm:w-64">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]"
            width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-[#e5e5e5] rounded-xl outline-none focus:border-[#ef4444] bg-white transition-all"
          />
        </div>
        {roleFilter !== 'all' && (
          <button
            onClick={() => setRoleFilter('all')}
            className="flex items-center gap-1.5 text-xs text-[#ef4444] font-medium hover:underline"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
            Clear filter
          </button>
        )}
        <p className="text-xs text-[#9ca3af] ml-auto">{filtered.length} of {live.length} admins</p>
      </div>

      {/* ── Team table ── */}
      <div className="bg-white border border-[#e5e5e5] rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-3xl mb-2">👥</p>
            <p className="text-sm font-semibold text-[#111111]">No admins found</p>
            <p className="text-xs text-[#9ca3af] mt-1">Try a different filter</p>
          </div>
        ) : (
          <div className="divide-y divide-[#f5f5f4]">
            {/* Header row */}
            <div className="hidden sm:grid grid-cols-[2fr_1.5fr_1fr_1fr_auto] gap-4 px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-wider text-[#9ca3af]">
              <span>Member</span>
              <span>Role</span>
              <span>Status</span>
              <span>Last login</span>
              <span>Actions</span>
            </div>

            {filtered.map((member) => (
              <div
                key={member.id}
                className={`px-5 py-4 flex flex-col sm:grid sm:grid-cols-[2fr_1.5fr_1fr_1fr_auto] sm:items-center gap-3 ${
                  member.status === 'suspended' ? 'opacity-60' : ''
                }`}
              >
                {/* Name + email */}
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar user={member} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111111] truncate">
                      {member.firstName} {member.lastName}
                    </p>
                    <p className="text-xs text-[#9ca3af] truncate">{member.email}</p>
                  </div>
                </div>

                {/* Role — editable */}
                <div>
                  {editingId === member.id ? (
                    <div className="flex items-center gap-2">
                      <div className="w-44">
                        <Select
                          options={ROLE_OPTIONS}
                          value={member.adminRole}
                          onChange={(v) => handleRoleChange(member.id, v as AdminRole)}
                        />
                      </div>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-[#9ca3af] hover:text-[#111111] p-1"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditingId(member.id)}
                      className="group flex items-center gap-1.5"
                      title="Change role"
                    >
                      <RoleBadge role={member.adminRole} />
                      <svg
                        className="text-[#d1d5db] group-hover:text-[#9ca3af] transition-colors"
                        width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                      >
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                  )}
                </div>

                {/* Status */}
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      member.status === 'active'
                        ? 'bg-[#dcfce7] text-[#16a34a]'
                        : 'bg-[#f3f4f6] text-[#9ca3af]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        member.status === 'active' ? 'bg-[#16a34a]' : 'bg-[#d1d5db]'
                      }`}
                    />
                    {member.status === 'active' ? 'Active' : 'Suspended'}
                  </span>
                </div>

                {/* Last login */}
                <div className="text-xs text-[#9ca3af]">
                  {member.lastLogin ? formatRelative(member.lastLogin) : '—'}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {/* Suspend / reactivate */}
                  {member.adminRole !== 'super_admin' && (
                    <button
                      onClick={() => handleToggleStatus(member.id)}
                      title={member.status === 'active' ? 'Suspend' : 'Reactivate'}
                      className="p-1.5 rounded-lg text-[#9ca3af] hover:text-[#d97706] hover:bg-[#fffbeb] transition-colors"
                    >
                      {member.status === 'active' ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
                        </svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                        </svg>
                      )}
                    </button>
                  )}

                  {/* Revoke access */}
                  {member.adminRole !== 'super_admin' && (
                    confirmId === member.id ? (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-[#9ca3af]">Revoke?</span>
                        <button
                          onClick={() => handleRevoke(member.id)}
                          className="text-xs font-semibold text-white bg-[#dc2626] px-2 py-0.5 rounded-lg hover:bg-[#b91c1c] transition-colors"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setConfirmId(null)}
                          className="text-xs font-medium text-[#6b6b6b] border border-[#e5e5e5] px-2 py-0.5 rounded-lg hover:bg-[#f5f5f4] transition-colors"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmId(member.id)}
                        title="Revoke admin access"
                        className="p-1.5 rounded-lg text-[#9ca3af] hover:text-[#dc2626] hover:bg-[#fef2f2] transition-colors"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                        </svg>
                      </button>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Role reference card ── */}
      <div className="bg-white border border-[#e5e5e5] rounded-2xl p-5">
        <p className="text-sm font-semibold text-[#111111] mb-4">Role permissions reference</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(Object.keys(ROLE_META) as AdminRole[]).map((role) => {
            const m = ROLE_META[role]
            return (
              <div key={role} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: m.bg }}>
                <div
                  className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                  style={{ backgroundColor: m.color }}
                />
                <div>
                  <p className="text-xs font-bold" style={{ color: m.color }}>{m.label}</p>
                  <p className="text-xs text-[#6b7280] mt-0.5 leading-relaxed">{m.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Invite modal ── */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[480px] overflow-hidden">

            <div className="px-6 py-5 border-b border-[#e5e5e5] flex items-center justify-between">
              <p className="text-base font-bold text-[#111111]" style={{ fontFamily: 'var(--font-heading)' }}>
                Add Admin
              </p>
              <button
                onClick={() => setShowInvite(false)}
                className="p-1.5 rounded-lg text-[#9ca3af] hover:text-[#111111] hover:bg-[#f5f5f4] transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">First Name</label>
                  <input
                    value={inviteFirst}
                    onChange={(e) => setInviteFirst(e.target.value)}
                    placeholder="Emeka"
                    className="px-3.5 py-2.5 text-sm border border-[#e5e5e5] rounded-xl outline-none focus:border-[#ef4444] transition-all bg-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Last Name</label>
                  <input
                    value={inviteLast}
                    onChange={(e) => setInviteLast(e.target.value)}
                    placeholder="Okafor"
                    className="px-3.5 py-2.5 text-sm border border-[#e5e5e5] rounded-xl outline-none focus:border-[#ef4444] transition-all bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Email Address</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="newadmin@vendorly.com"
                  className="px-3.5 py-2.5 text-sm border border-[#e5e5e5] rounded-xl outline-none focus:border-[#ef4444] transition-all bg-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Admin Role</label>
                <Select
                  options={ROLE_OPTIONS}
                  value={inviteRole}
                  onChange={(v) => setInviteRole(v as AdminRole)}
                />
                <p className="text-xs text-[#9ca3af] mt-0.5">
                  {ROLE_META[inviteRole].description}
                </p>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setShowInvite(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#e5e5e5] text-sm font-medium text-[#6b6b6b] hover:bg-[#f5f5f4] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleInvite}
                  disabled={inviting || !inviteEmail.trim() || !inviteFirst.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-[#ef4444] text-white text-sm font-semibold hover:bg-[#dc2626] disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {inviting ? (
                    <>
                      <svg className="animate-spin" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="12" cy="12" r="10" strokeOpacity=".25"/>
                        <path d="M12 2a10 10 0 0110 10" strokeLinecap="round"/>
                      </svg>
                      Adding…
                    </>
                  ) : (
                    'Add admin'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
