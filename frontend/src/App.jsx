import { useEffect, useState } from 'react'
import {
  checkApiHealth,
  createTask,
  deleteTask,
  listTasks,
  updateTask,
} from './services/api'
import {
  completionStats,
  dueWithinDays,
  overdueTasks,
  sortByPriority,
} from './taskflowUtils'
import './App.css'

const EMPTY_FORM = {
  title: '',
  description: '',
  due_date: '',
  priority: 'Medium',
}

function dateInputValue(value) {
  if (!value) {
    return ''
  }

  return String(value).slice(0, 10)
}

function formatDueDate(value) {
  const date = dateInputValue(value)

  if (!date) {
    return 'No deadline'
  }

  return new Date(`${date}T00:00:00`).toLocaleDateString()
}

function App() {
  const [apiStatus, setApiStatus] = useState('Checking...')
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const today = new Date()
  const stats = completionStats(tasks)
  const overdue = overdueTasks(tasks, today)
  const dueSoon = dueWithinDays(tasks, today, 7)
  const visibleTasks = sortByPriority(tasks)

  async function loadTasks() {
    setLoading(true)
    setLoadError('')

    try {
      const data = await listTasks()
      setTasks(data)
    } catch (error) {
      console.error('Task load error:', error)
      setLoadError('Tasks could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkApiHealth()
      .then((data) => {
        setApiStatus(data.status)
      })
      .catch((error) => {
        console.error('API connection error:', error)
        setApiStatus('Disconnected')
      })

    listTasks()
      .then((data) => {
        setTasks(data)
      })
      .catch((error) => {
        console.error('Task load error:', error)
        setLoadError('Tasks could not be loaded.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  function openCreateModal() {
    setEditingTask(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setShowModal(true)
  }

  function openEditModal(task) {
    setEditingTask(task)
    setForm({
      title: task.title,
      description: task.description || '',
      due_date: dateInputValue(task.due_date),
      priority: task.priority,
    })
    setFormError('')
    setShowModal(true)
  }

  function closeModal() {
    if (saving) {
      return
    }

    setShowModal(false)
    setFormError('')
  }

  function updateForm(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      due_date: form.due_date || null,
      priority: form.priority,
    }

    try {
      if (editingTask) {
        const updated = await updateTask(editingTask.id, {
          ...payload,
          is_completed: editingTask.is_completed,
        })
        setTasks((current) =>
          current.map((task) => (task.id === updated.id ? updated : task)),
        )
      } else {
        const created = await createTask(payload)
        setTasks((current) => [...current, created])
      }

      setShowModal(false)
    } catch (error) {
      console.error('Task save error:', error)
      setFormError('The task could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  async function handleComplete(task) {
    try {
      const updated = await updateTask(task.id, {
        is_completed: !task.is_completed,
      })
      setTasks((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
    } catch (error) {
      console.error('Task update error:', error)
      setLoadError('The task could not be updated.')
    }
  }

  async function handleDelete(task) {
    try {
      await deleteTask(task.id)
      setTasks((current) => current.filter((item) => item.id !== task.id))
    } catch (error) {
      console.error('Task delete error:', error)
      setLoadError('The task could not be deleted.')
    }
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h3>TaskFlow</h3>
          <span>Stay organised.</span>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-heading">WORKSPACE</p>
          <a href="#" className="nav-link active">Dashboard</a>
          <a href="#" className="nav-link">My Tasks</a>
          <a href="#" className="nav-link">Completed</a>
        </nav>

        <div className="sidebar-footer">
          <small>TaskFlow v1.0</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>Here's an overview of your tasks.</p>
          </div>

          <div className="api-indicator">
            <span
              className={`status-dot ${
                apiStatus === 'healthy' ? 'online' : 'offline'
              }`}
            ></span>
            API: {apiStatus}
          </div>
        </header>

        <section className="row g-3 mb-4">
          <SummaryCard
            label="Total Tasks"
            value={stats.total}
            detail="Tasks in your workspace"
          />
          <SummaryCard
            label="Completed"
            value={stats.completed}
            detail="Tasks finished"
          />
          <SummaryCard
            label="Outstanding"
            value={stats.outstanding}
            detail="Tasks remaining"
          />
          <SummaryCard
            label="Overdue"
            value={overdue.length}
            detail="Past the deadline"
          />
          <SummaryCard
            label="Completion"
            value={`${stats.percentage}%`}
            detail={`${dueSoon.length} due in the next 7 days`}
          />
        </section>

        <section className="card task-section">
          <div className="card-body">
            <div className="task-section-header d-flex justify-content-between align-items-center">
              <div>
                <h4>My Tasks</h4>
                <p>Your current tasks will appear here.</p>
              </div>

              <button
                className="btn btn-danger"
                onClick={openCreateModal}
              >
                + New Task
              </button>
            </div>

            {loading && <p className="task-status">Loading tasks...</p>}

            {!loading && loadError && (
              <div className="task-status error">
                <p>{loadError}</p>
                <button className="btn btn-outline-light btn-sm" onClick={loadTasks}>
                  Try again
                </button>
              </div>
            )}

            {!loading && !loadError && visibleTasks.length === 0 && (
              <div className="empty-state">
                <h5>No tasks yet</h5>
                <p>When you create tasks, they'll appear here.</p>
              </div>
            )}

            {!loading && !loadError && visibleTasks.length > 0 && (
              <ul className="task-list">
                {visibleTasks.map((task) => {
                  const isOverdue = overdue.some((item) => item.id === task.id)

                  return (
                    <li key={task.id} className="task-row">
                      <div>
                        <h5 className={task.is_completed ? 'completed' : ''}>
                          {task.title}
                        </h5>
                        {task.description && <p>{task.description}</p>}
                        <div className="task-meta">
                          <span className={`priority priority-${task.priority.toLowerCase()}`}>
                            {task.priority}
                          </span>
                          <span>{formatDueDate(task.due_date)}</span>
                          {isOverdue && <span className="overdue">Overdue</span>}
                          {task.is_completed && <span>Completed</span>}
                        </div>
                      </div>

                      <div className="task-actions">
                        <button
                          className="btn btn-outline-light btn-sm"
                          onClick={() => handleComplete(task)}
                        >
                          {task.is_completed ? 'Reopen' : 'Complete'}
                        </button>
                        <button
                          className="btn btn-outline-light btn-sm"
                          onClick={() => openEditModal(task)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(task)}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </section>

        {showModal && (
          <div className="modal-backdrop-custom">
            <div className="task-modal">
              <div className="task-modal-header">
                <div>
                  <h3>{editingTask ? 'Edit Task' : 'Create New Task'}</h3>
                  <p>
                    {editingTask
                      ? 'Update this task.'
                      : 'Add a task to your workspace.'}
                  </p>
                </div>

                <button
                  type="button"
                  className="modal-close"
                  onClick={closeModal}
                  aria-label="Close modal"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="task-title">Task Title</label>
                  <input
                    id="task-title"
                    name="title"
                    type="text"
                    className="form-control"
                    placeholder="Enter task title"
                    value={form.title}
                    onChange={updateForm}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="task-description">Description</label>
                  <textarea
                    id="task-description"
                    name="description"
                    className="form-control"
                    rows="3"
                    placeholder="Describe what needs to be done"
                    value={form.description}
                    onChange={updateForm}
                  />
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label" htmlFor="task-due-date">Due Date</label>
                    <input
                      id="task-due-date"
                      name="due_date"
                      type="date"
                      className="form-control"
                      value={form.due_date}
                      onChange={updateForm}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label" htmlFor="task-priority">Priority</label>
                    <select
                      id="task-priority"
                      name="priority"
                      className="form-select"
                      value={form.priority}
                      onChange={updateForm}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>

                {formError && <p className="form-error">{formError}</p>}

                <div className="task-modal-actions">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-danger"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

function SummaryCard({ label, value, detail }) {
  return (
    <div className="col-md-4">
      <div className="card summary-card">
        <div className="card-body">
          <p className="summary-label">{label}</p>
          <h3>{value}</h3>
          <span>{detail}</span>
        </div>
      </div>
    </div>
  )
}

export default App
