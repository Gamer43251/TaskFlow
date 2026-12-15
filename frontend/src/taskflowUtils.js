const PRIORITY_RANK = {
  High: 0,
  Medium: 1,
  Low: 2,
}

function dateOnly(value) {
  if (!value) {
    return null
  }

  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number)

  if (!year || !month || !day) {
    return null
  }

  return new Date(year, month - 1, day)
}

function startOfDay(value) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate())
}

export function completionStats(tasks) {
  const total = tasks.length
  const completed = tasks.filter((task) => task.is_completed).length
  const outstanding = total - completed
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100)

  return { total, completed, outstanding, percentage }
}

export function overdueTasks(tasks, today) {
  const current = startOfDay(today)

  return tasks.filter((task) => {
    const due = dateOnly(task.due_date)
    return due !== null && due < current
  })
}

export function dueWithinDays(tasks, today, days) {
  const current = startOfDay(today)
  const lastDay = new Date(current)
  lastDay.setDate(lastDay.getDate() + days)

  return tasks.filter((task) => {
    const due = dateOnly(task.due_date)
    return due !== null && due >= current && due <= lastDay
  })
}

export function sortByPriority(tasks) {
  return tasks
    .map((task, index) => ({ task, index }))
    .sort((left, right) => {
      const rankDifference =
        (PRIORITY_RANK[left.task.priority] ?? 99) -
        (PRIORITY_RANK[right.task.priority] ?? 99)

      if (rankDifference !== 0) {
        return rankDifference
      }

      return left.index - right.index
    })
    .map(({ task }) => task)
}

export function filterByStatus(tasks, status) {
  if (status === 'outstanding') {
    return tasks.filter((task) => !task.is_completed)
  }

  if (status === 'completed') {
    return tasks.filter((task) => task.is_completed)
  }

  return tasks
}

export function filterByPriority(tasks, priority) {
  if (!priority || priority === 'all') {
    return tasks
  }

  return tasks.filter((task) => task.priority === priority)
}

export function searchByTitle(tasks, query) {
  const needle = String(query ?? '').trim().toLowerCase()

  if (!needle) {
    return tasks
  }

  return tasks.filter((task) => task.title.toLowerCase().includes(needle))
}

export function sortByDueDate(tasks) {
  return tasks
    .map((task, index) => ({ task, index }))
    .sort((left, right) => {
      const leftDue = dateOnly(left.task.due_date)
      const rightDue = dateOnly(right.task.due_date)

      if (leftDue === null && rightDue === null) {
        return left.index - right.index
      }

      if (leftDue === null) {
        return 1
      }

      if (rightDue === null) {
        return -1
      }

      const difference = leftDue.getTime() - rightDue.getTime()

      if (difference !== 0) {
        return difference
      }

      return left.index - right.index
    })
    .map(({ task }) => task)
}
