const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error('API request failed')
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export function checkApiHealth() {
  return request('/health')
}

export function listTasks() {
  return request('/tasks/')
}

export function createTask(task) {
  return request('/tasks/', {
    method: 'POST',
    body: JSON.stringify(task),
  })
}

export function updateTask(taskId, task) {
  return request(`/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(task),
  })
}

export function deleteTask(taskId) {
  return request(`/tasks/${taskId}`, {
    method: 'DELETE',
  })
}
