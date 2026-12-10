// Kheyal Home view: a calm, real-data overview of today's priorities, quick capture,
// upcoming schedule, active projects, daily habits and focus sessions.
import { type FormEvent, useMemo, useState } from 'react'
import { Button, Icon, PageBody, PageHeader } from '../ui'
import { formatShort, localDueOf, logicalToday } from '../lib/dates'
import { todayList, upcomingList, withoutArchived } from '../lib/dayLists'
import { useFeature } from '../lib/features'
import { useFocusState } from '../lib/focus/state'
import { dayProgress } from '../lib/habitDay'
import { continuedIds, habitRowsOf, habitsEnabled, isGraduated, isOpenHabit } from '../lib/habits'
import { t } from '../lib/i18n'
import { NO_TASKS, openCountsByProject, useLiveTasks } from '../lib/liveTasks'
import { useProjects, useUserPrefsRow } from '../lib/localData'
import { completeTask, createTask } from '../lib/ops'
import { visibleProjects } from '../lib/projects'
import type { Project, Task, User } from '../lib/types'
import { overdueInToday } from '../lib/views'
import { act } from './actionError'
import { showActionToast } from './bulk/toastStore'
import { useDateTimeFormat } from './DateTimePrefsProvider'
import { startFocusOn } from './focus/startFocus'
import { openTaskPanel } from './panel'
import { ProjectMark } from './ProjectMark'
import { navigate } from './router'

const MAX_TODAY_ITEMS = 6
const MAX_UPCOMING_ITEMS = 4
const MAX_PROJECTS = 5

function greetingFor(hour: number, name: string): string {
  const first = name.trim().split(/\s+/)[0] || name
  if (hour < 12) return t('Good morning, {name}', { name: first })
  if (hour < 17) return t('Good afternoon, {name}', { name: first })
  return t('Good evening, {name}', { name: first })
}

function HomeQuickCapture({ today }: { today: string }) {
  const [title, setTitle] = useState('')
  const [target, setTarget] = useState<'inbox' | 'today'>('inbox')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const clean = title.trim()
    if (!clean || busy) return
    setBusy(true)
    try {
      await act(createTask({ title: clean, project_id: null, due: target === 'today' ? { date: today } : null }))
      setTitle('')
      showActionToast(target === 'today' ? t('Added to Today') : t('Added to Inbox'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-label={t('Quick capture')} className="rounded-card border border-soft bg-surface p-3.5">
      <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('Capture a task or thought…')}
          aria-label={t('Capture a task or thought')}
          className="ui-input min-w-0 flex-1"
          data-home-capture
        />
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <div role="group" aria-label={t('Destination')} className="flex items-center rounded-control border border-soft bg-sunken p-0.5">
            {(['inbox', 'today'] as const).map((dest) => (
              <button
                key={dest}
                type="button"
                onClick={() => setTarget(dest)}
                aria-pressed={target === dest}
                className={`rounded-chip px-2.5 py-1 text-meta transition-colors duration-(--duration-ui) ${target === dest ? 'bg-surface font-medium text-strong' : 'text-muted hover:text-default'}`}
              >
                {dest === 'inbox' ? t('Inbox') : t('Today')}
              </button>
            ))}
          </div>
          <Button type="submit" variant="primary" size="sm" disabled={!title.trim() || busy}>
            <Icon name="plus" size="sm" />
            {t('Add')}
          </Button>
        </div>
      </form>
    </section>
  )
}

function HomeTodayCard({ tasks, today, projectMap }: { tasks: Task[]; today: string; projectMap: Map<string, Project> }) {
  function completeOne(task: Task) {
    void act(completeTask(task.id, { today }).then(() => {
      showActionToast(t('Completed {title}', { title: task.title || t('Untitled') }))
    }))
  }

  return (
    <section aria-label={t('Today')} className="rounded-card border border-soft bg-surface p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="calendar-check" className="text-accent" />
          <h3 className="text-h3 font-semibold text-strong">{t('Today')}</h3>
          {tasks.length > 0 && <span className="rounded-chip bg-sunken px-2 py-0.5 text-hint text-muted tabular-nums">{tasks.length}</span>}
        </div>
        <button type="button" onClick={() => navigate({ view: 'today' })} className="text-meta text-accent hover:underline">
          {t('Open Today')}
        </button>
      </div>

      {tasks.length === 0 ? (
        <p className="py-4 text-body text-muted">
          {t('Nothing scheduled for today. Enjoy the space, or promote a task from Inbox.')}
        </p>
      ) : (
        <ul className="divide-y divide-soft">
          {tasks.slice(0, MAX_TODAY_ITEMS).map((task) => {
            const project = task.project_id ? projectMap.get(task.project_id) : undefined
            const due = task.due ? localDueOf(task.due) : null
            const isLate = overdueInToday(task, today)
            return (
              <li key={task.id} className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => completeOne(task)}
                  aria-label={t('Complete {title}', { title: task.title || t('Untitled') })}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-input text-faint transition-colors duration-(--duration-ui) hover:border-accent hover:text-accent"
                >
                  <span className="h-2 w-2 rounded-full bg-transparent" />
                </button>
                <button
                  type="button"
                  onClick={() => openTaskPanel(task.id)}
                  className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-chip px-1.5 py-0.5 text-start hover:bg-hover"
                >
                  <span className="min-w-0 flex-1 truncate text-body text-default">{task.title || t('Untitled')}</span>
                  <span className="flex shrink-0 items-center gap-2 text-meta">
                    {due?.time && <span className="text-muted tabular-nums">{due.time}</span>}
                    {isLate && <span className="text-danger">{t('Overdue')}</span>}
                    {project && (
                      <span className="inline-flex items-center gap-1 text-faint">
                        <ProjectMark project={project} size="sm" />
                        <span className="hidden max-w-28 truncate sm:inline">{project.name}</span>
                      </span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {tasks.length > MAX_TODAY_ITEMS && (
        <div className="mt-3 border-t border-soft pt-2.5">
          <button type="button" onClick={() => navigate({ view: 'today' })} className="text-meta text-muted hover:text-default">
            {t('View all {count} tasks in Today', { count: tasks.length })}
          </button>
        </div>
      )}
    </section>
  )
}

function HomeUpcomingCard({ tasks }: { tasks: Task[] }) {
  const dt = useDateTimeFormat()
  return (
    <section aria-label={t('Upcoming')} className="rounded-card border border-soft bg-surface p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="calendar-days" className="text-muted" />
          <h3 className="text-h3 font-semibold text-strong">{t('Upcoming')}</h3>
        </div>
        <button type="button" onClick={() => navigate({ view: 'upcoming' })} className="text-meta text-accent hover:underline">
          {t('Open Upcoming')}
        </button>
      </div>
      {tasks.length === 0 ? (
        <p className="py-3 text-body text-muted">{t('No upcoming dated tasks yet.')}</p>
      ) : (
        <ul className="divide-y divide-soft">
          {tasks.slice(0, MAX_UPCOMING_ITEMS).map((task) => {
            const dueDate = task.due ? localDueOf(task.due).date : task.deadline
            return (
              <li key={task.id} className="py-2 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => openTaskPanel(task.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-chip px-1.5 py-0.5 text-start hover:bg-hover"
                >
                  <span className="min-w-0 flex-1 truncate text-body text-default">{task.title || t('Untitled')}</span>
                  {dueDate && <span className="shrink-0 text-meta text-faint tabular-nums">{formatShort(dueDate, dt.resolved)}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function HomeFocusCard({ activeTask, nextTask }: { activeTask: Task | null; nextTask: Task | undefined }) {
  return (
    <section aria-label={t('Focus')} className="rounded-card border border-soft bg-surface p-4">
      <div className="mb-2 flex items-center gap-2">
        <Icon name="clock" className="text-accent" />
        <h3 className="text-h3 font-semibold text-strong">{t('Focus')}</h3>
      </div>
      {activeTask ? (
        <div className="space-y-2.5">
          <p className="text-body text-default">{activeTask.title || t('Active session')}</p>
          <Button size="sm" variant="primary" onClick={() => navigate({ view: 'focus', id: activeTask.id })}>
            {t('Return to Focus')}
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <p className="text-meta text-muted">
            {nextTask
              ? t('Next up: {title}', { title: nextTask.title || t('Untitled') })
              : t('Set aside quiet time for one task at a time.')}
          </p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => (nextTask ? void startFocusOn(nextTask.id) : navigate({ view: 'focus' }))}
          >
            {nextTask ? t('Start Focus') : t('Open Focus')}
          </Button>
        </div>
      )}
    </section>
  )
}

function HomeHabitsCard({ kept, due }: { kept: number; due: number }) {
  return (
    <section aria-label={t('Habits')} className="rounded-card border border-soft bg-surface p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="leaf" className="text-accent" />
          <h3 className="text-h3 font-semibold text-strong">{t('Habits')}</h3>
        </div>
        <button type="button" onClick={() => navigate({ view: 'habits' })} className="text-meta text-accent hover:underline">
          {t('Open')}
        </button>
      </div>
      {due > 0 ? (
        <div className="space-y-2">
          <p className="text-body text-default tabular-nums">{t('{kept} of {due} kept today', { kept, due })}</p>
          <div className="h-1.5 overflow-hidden rounded-full bg-sunken">
            <div
              className="h-full rounded-full bg-accent transition-all duration-(--duration-emphasis)"
              style={{ width: `${Math.min(100, Math.round((kept / due) * 100))}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="text-meta text-muted">{t('No habits due today yet.')}</p>
      )}
    </section>
  )
}

function HomeProjectsCard({ projects, counts }: { projects: Project[]; counts: ReadonlyMap<string, number> }) {
  return (
    <section aria-label={t('Projects')} className="rounded-card border border-soft bg-surface p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="layers" className="text-muted" />
          <h3 className="text-h3 font-semibold text-strong">{t('Projects')}</h3>
        </div>
        <button type="button" onClick={() => navigate({ view: 'projects' })} className="text-meta text-accent hover:underline">
          {t('All projects')}
        </button>
      </div>
      {projects.length === 0 ? (
        <p className="text-meta text-muted">{t('No active projects yet.')}</p>
      ) : (
        <ul className="space-y-1.5">
          {projects.slice(0, MAX_PROJECTS).map((project) => (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => navigate({ view: 'project', id: project.id })}
                className="flex w-full items-center justify-between gap-2 rounded-chip px-1.5 py-1 text-start hover:bg-hover"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <ProjectMark project={project} size="sm" />
                  <span className="truncate text-body text-default">{project.name}</span>
                </span>
                <span className="text-meta text-faint tabular-nums">{counts.get(project.id) ?? 0}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function HomeView({ user }: { user: User }) {
  const dt = useDateTimeFormat()
  const now = new Date()
  const today = logicalToday()
  const prefs = useUserPrefsRow()
  const allTasks = useLiveTasks()
  const allProjects = useProjects()
  const focus = useFocusState()

  const focusOn = useFeature('focus')
  const habitsFeatureOn = useFeature('habits')
  const notesOn = useFeature('notes')

  const tasks = allTasks ?? NO_TASKS
  const visible = useMemo(() => withoutArchived(tasks, allProjects), [tasks, allProjects])
  const projects = useMemo(() => visibleProjects(allProjects), [allProjects])
  const projectMap = useMemo(() => new Map(allProjects.map((p) => [p.id, p])), [allProjects])
  const countsByProject = useMemo(() => openCountsByProject(tasks), [tasks])

  const todayTasks = useMemo(() => todayList(visible, today, user.id), [visible, today, user.id])
  const upcomingTasks = useMemo(() => upcomingList(visible, today, user.id), [visible, today, user.id])
  const overdueCount = useMemo(() => todayTasks.filter((task) => overdueInToday(task, today)).length, [todayTasks, today])

  const habits = useMemo(() => {
    const rowsOf = habitRowsOf(tasks)
    const continued = continuedIds(tasks)
    const open = tasks.filter((x) => isOpenHabit(x) && !continued.has(x.id) && !isGraduated(x))
    return {
      shown: habitsFeatureOn && habitsEnabled(prefs, open.length > 0),
      progress: dayProgress(open, rowsOf, today, today),
    }
  }, [tasks, habitsFeatureOn, prefs, today])

  const activeFocusTask = useMemo(() => {
    if (!focus || (focus.phase !== 'work' && focus.phase !== 'break')) return null
    return tasks.find((x) => x.id === focus.taskId) ?? null
  }, [focus, tasks])

  const displayName = user.name || user.email
  const dateLine = dt.formatDate(today, 'long')

  return (
    <div data-home-page className="flex min-w-0 flex-col overflow-x-hidden">
      <PageHeader title={t('Home')} help="home" />
      <PageBody className="max-w-[62rem] space-y-6 pb-8">
        <section aria-label={t('Daily overview')} className="space-y-1">
          <p className="text-meta text-faint">{dateLine}</p>
          <h2 className="text-h1 font-semibold text-strong">{greetingFor(now.getHours(), displayName)}</h2>
          <p className="text-body text-muted">
            {allTasks === undefined
              ? t('Loading your day…')
              : todayTasks.length === 0
                ? t('Your day is clear. Capture a thought below or check Upcoming.')
                : overdueCount > 0
                  ? t('{count} for today · {overdue} overdue', { count: todayTasks.length, overdue: overdueCount })
                  : t('{count} planned for today', { count: todayTasks.length })}
          </p>
        </section>

        <HomeQuickCapture today={today} />

        <div className="grid min-w-0 gap-4 lg:grid-cols-3">
          <div className="min-w-0 space-y-4 lg:col-span-2">
            <HomeTodayCard tasks={todayTasks} today={today} projectMap={projectMap} />
            <HomeUpcomingCard tasks={upcomingTasks} />
          </div>
          <div className="min-w-0 space-y-4">
            {focusOn && <HomeFocusCard activeTask={activeFocusTask} nextTask={todayTasks[0]} />}
            {habits.shown && <HomeHabitsCard kept={habits.progress.kept} due={habits.progress.due} />}
            <HomeProjectsCard projects={projects} counts={countsByProject} />
            {notesOn && (
              <section aria-label={t('Notes')} className="rounded-card border border-soft bg-surface p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon name="notebook-pen" className="text-muted" />
                    <h3 className="text-h3 font-semibold text-strong">{t('Notes')}</h3>
                  </div>
                  <button type="button" onClick={() => navigate({ view: 'notes' })} className="text-meta text-accent hover:underline">
                    {t('Open Notes')}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 text-meta text-muted">{t('Write freely without clutter.')}</span>
                  <Button size="sm" variant="ghost" className="shrink-0 whitespace-nowrap" onClick={() => navigate({ view: 'notes', create: true })}>
                    {t('New note')}
                  </Button>
                </div>
              </section>
            )}
          </div>
        </div>
      </PageBody>
    </div>
  )
}
