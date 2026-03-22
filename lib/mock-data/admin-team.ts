// -----------------------------------------------------------------------------
// File: admin-team.ts
// Path: lib/mock-data/admin-team.ts
// Mock admin team members — used by the Team Management page
// -----------------------------------------------------------------------------

import type { AdminUser } from '@/types'

export const mockAdminTeam: AdminUser[] = [
  {
    id:        'admin-1',
    firstName: 'Emeka',
    lastName:  'Okafor',
    email:     'emeka@vendorly.com',
    adminRole: 'super_admin',
    status:    'active',
    addedAt:   '2024-01-10T09:00:00.000Z',
    lastLogin: '2026-03-22T08:14:00.000Z',
  },
  {
    id:        'admin-2',
    firstName: 'Amina',
    lastName:  'Hassan',
    email:     'amina@vendorly.com',
    adminRole: 'vendor_manager',
    status:    'active',
    addedAt:   '2024-03-05T11:20:00.000Z',
    lastLogin: '2026-03-21T14:55:00.000Z',
  },
  {
    id:        'admin-3',
    firstName: 'Chidi',
    lastName:  'Nwosu',
    email:     'chidi@vendorly.com',
    adminRole: 'order_manager',
    status:    'active',
    addedAt:   '2024-04-18T08:00:00.000Z',
    lastLogin: '2026-03-20T10:30:00.000Z',
  },
  {
    id:        'admin-4',
    firstName: 'Fatima',
    lastName:  'Bello',
    email:     'fatima@vendorly.com',
    adminRole: 'finance_manager',
    status:    'active',
    addedAt:   '2024-06-01T09:00:00.000Z',
    lastLogin: '2026-03-19T16:45:00.000Z',
  },
  {
    id:        'admin-5',
    firstName: 'Tunde',
    lastName:  'Adeyemi',
    email:     'tunde@vendorly.com',
    adminRole: 'content_manager',
    status:    'active',
    addedAt:   '2024-07-22T10:00:00.000Z',
    lastLogin: '2026-03-18T09:00:00.000Z',
  },
  {
    id:        'admin-6',
    firstName: 'Ngozi',
    lastName:  'Eze',
    email:     'ngozi@vendorly.com',
    adminRole: 'support',
    status:    'active',
    addedAt:   '2024-09-14T08:30:00.000Z',
    lastLogin: '2026-03-22T07:50:00.000Z',
  },
  {
    id:        'admin-7',
    firstName: 'Seun',
    lastName:  'Lawal',
    email:     'seun@vendorly.com',
    adminRole: 'support',
    status:    'suspended',
    addedAt:   '2024-11-03T11:00:00.000Z',
    lastLogin: '2026-02-10T13:00:00.000Z',
  },
]

export function getAdminById(id: string): AdminUser | undefined {
  return mockAdminTeam.find((a) => a.id === id)
}
