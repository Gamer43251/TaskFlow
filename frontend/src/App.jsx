
import { useEffect, useState } from 'react'
import { checkApiHealth } from './services/api'
import './App.css'

function App() {
  const [apiStatus, setApiStatus] = useState('Checking...')
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    checkApiHealth()
      .then(data => {
        setApiStatus(data.status)
      })
      .catch(error => {
        console.error('API connection error:', error)
        setApiStatus('Disconnected')
      })
  }, [])

  return (
    <div className="app-container">

      {/* Sidebar */}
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

      {/* Main Content */}
      <main className="main-content">

        {/* Dashboard Header */}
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

        {/* Summary Cards */}
        <section className="row g-3 mb-4">

          <div className="col-md-4">
            <div className="card summary-card">
              <div className="card-body">
                <p className="summary-label">Total Tasks</p>
                <h3>0</h3>
                <span>Tasks in your workspace</span>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card summary-card">
              <div className="card-body">
                <p className="summary-label">Completed</p>
                <h3>0</h3>
                <span>Tasks finished</span>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card summary-card">
              <div className="card-body">
                <p className="summary-label">Pending</p>
                <h3>0</h3>
                <span>Tasks remaining</span>
              </div>
            </div>
          </div>

        </section>

        {/* Task Section */}
        <section className="card task-section">
          <div className="card-body">

            <div className="task-section-header d-flex justify-content-between align-items-center">
              <div>
                <h4>My Tasks</h4>
                <p>Your current tasks will appear here.</p>
              </div>

              <button
                className="btn btn-danger"
                onClick={() => setShowCreateModal(true)}
              >
                + New Task
              </button>
            </div>

            <div className="empty-state">
              <h5>No tasks yet</h5>
              <p>When you create tasks, they'll appear here.</p>
            </div>

          </div>
        </section>

        {/* Create Task Modal */}
        {showCreateModal && (
          <div className="modal-backdrop-custom">
            <div className="task-modal">

              <div className="task-modal-header">
                <div>
                  <h3>Create New Task</h3>
                  <p>Add a task to your workspace.</p>
                </div>

                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setShowCreateModal(false)}
                  aria-label="Close modal"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={(event) => event.preventDefault()}>

                <div className="mb-3">
                  <label className="form-label">Task Title</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter task title"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Describe what needs to be done"
                  />
                </div>

                <div className="row">

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Due Date</label>
                    <input
                      type="date"
                      className="form-control"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Priority</label>
                    <select
                      className="form-select"
                      defaultValue="Medium"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>

                </div>

                <div className="task-modal-actions">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-danger"
                  >
                    Create Task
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

export default App
