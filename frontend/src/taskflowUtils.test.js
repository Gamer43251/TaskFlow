import { describe, expect, it } from 'vitest'
import {
  completionStats,
  dueWithinDays,
  overdueTasks,
  sortByPriority,
} from './taskflowUtils'

const today = new Date(2026, 11, 14)

function task(overrides) {
  return {
    id: 1,
    title: 'Task',
    priority: 'Medium',
    due_date: null,
    is_completed: false,
    ...overrides,
  }
}

describe('completionStats', () => {
  it('returns zeros for an empty list', () => {
    expect(completionStats([])).toEqual({
      total: 0,
      completed: 0,
      outstanding: 0,
      percentage: 0,
    })
  })

  it('counts completed and outstanding tasks', () => {
    const tasks = [
      task({ id: 1, is_completed: true }),
      task({ id: 2, is_completed: false }),
      task({ id: 3, is_completed: true }),
    ]

    expect(completionStats(tasks)).toEqual({
      total: 3,
      completed: 2,
      outstanding: 1,
      percentage: 67,
    })
  })
})

describe('overdueTasks', () => {
  it('returns an empty list when there are no tasks', () => {
    expect(overdueTasks([], today)).toEqual([])
  })

  it('ignores a missing due date', () => {
    expect(overdueTasks([task({ due_date: null })], today)).toEqual([])
  })

  it('includes only tasks due before today', () => {
    const late = task({ id: 1, due_date: '2026-12-13' })
    const dueToday = task({ id: 2, due_date: '2026-12-14' })
    const upcoming = task({ id: 3, due_date: '2026-12-20' })

    expect(overdueTasks([late, dueToday, upcoming], today)).toEqual([late])
  })
})

describe('dueWithinDays', () => {
  it('returns an empty list when there are no tasks', () => {
    expect(dueWithinDays([], today, 7)).toEqual([])
  })

  it('includes today and the next seven days, and skips overdue or undated tasks', () => {
    const late = task({ id: 1, due_date: '2026-12-13' })
    const dueToday = task({ id: 2, due_date: '2026-12-14' })
    const within = task({ id: 3, due_date: '2026-12-21' })
    const later = task({ id: 4, due_date: '2026-12-22' })
    const undated = task({ id: 5, due_date: null })

    expect(dueWithinDays([late, dueToday, within, later, undated], today, 7)).toEqual([
      dueToday,
      within,
    ])
  })
})

describe('sortByPriority', () => {
  it('returns an empty list when there are no tasks', () => {
    expect(sortByPriority([])).toEqual([])
  })

  it('orders High, then Medium, then Low', () => {
    const low = task({ id: 1, title: 'Low', priority: 'Low' })
    const high = task({ id: 2, title: 'High', priority: 'High' })
    const medium = task({ id: 3, title: 'Medium', priority: 'Medium' })

    expect(sortByPriority([low, high, medium]).map((item) => item.priority)).toEqual([
      'High',
      'Medium',
      'Low',
    ])
  })

  it('keeps the existing order when priorities are equal', () => {
    const first = task({ id: 1, title: 'First', priority: 'High' })
    const second = task({ id: 2, title: 'Second', priority: 'High' })

    expect(sortByPriority([first, second]).map((item) => item.id)).toEqual([1, 2])
  })
})
