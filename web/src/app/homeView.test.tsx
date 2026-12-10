// @vitest-environment happy-dom
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from '../lib/db'
import { logicalToday } from '../lib/dates'
import { createProject, createTask, resetDeviceId } from '../lib/ops'
import type { User } from '../lib/types'
import { click, render, type, waitFor } from '../ui/test-utils'
import { DateTimePrefsProvider } from './DateTimePrefsProvider'
import { HomeView } from './HomeView'
import { resetPanel } from './panel'

const user = { id: 'u1', email: 'nadim@kheyal.app', name: 'Nadim', role: 'owner', created_at: 0 } as unknown as User

beforeEach(async () => {
  await db.delete()
  await db.open()
  resetDeviceId()
  resetPanel()
  localStorage.clear()
})

afterEach(() => {
  resetPanel()
  vi.restoreAllMocks()
})

describe('HomeView', () => {
  it('renders greeting, empty state when clear, and captures a task to Today via op-log', async () => {
    const r = await render(<DateTimePrefsProvider><HomeView user={user} /></DateTimePrefsProvider>)
    await waitFor(() => r.container.textContent!.includes('Your day is clear'))
    expect(r.container.textContent).toContain('Nadim')

    const input = r.container.querySelector<HTMLInputElement>('[data-home-capture]')!
    const todayBtn = [...r.container.querySelectorAll('button')].find((b) => b.textContent === 'Today' && b.getAttribute('aria-pressed') !== null)!
    await click(todayBtn)
    await type(input, 'Review Kheyal morning notes')
    const addBtn = [...r.container.querySelectorAll('button[type="submit"]')].find((b) => b.textContent?.includes('Add'))!
    await click(addBtn)

    await waitFor(() => r.container.textContent!.includes('Review Kheyal morning notes'))
    const tasks = await db.tasks.toArray()
    expect(tasks.some((t) => t.title === 'Review Kheyal morning notes' && t.due?.date === logicalToday())).toBe(true)
    await r.unmount()
  })

  it('shows real today tasks and active projects with counts without fake data', async () => {
    const p = await createProject({ name: 'Study Plan' })
    await createTask({ title: 'Finish reading', project_id: p, due: { date: logicalToday() } })
    const r = await render(<DateTimePrefsProvider><HomeView user={user} /></DateTimePrefsProvider>)
    await waitFor(() => r.container.textContent!.includes('Finish reading') && r.container.textContent!.includes('Study Plan'))
    expect(r.container.textContent).toContain('1 planned for today')
    // Single weekday in date greeting (never "Friday, Fri, Dec 11").
    const dateText = r.container.querySelector('[aria-label="Daily overview"] p')?.textContent ?? ''
    expect(dateText).not.toMatch(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)day,\s+(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/)
    await r.unmount()
  })
})
