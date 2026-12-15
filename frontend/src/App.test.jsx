// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

const tasks = [
  {
    id: 1,
    title: 'Buy milk',
    description: null,
    due_date: null,
    priority: 'High',
    is_completed: false,
  },
  {
    id: 2,
    title: 'Submit report',
    description: null,
    due_date: null,
    priority: 'Low',
    is_completed: true,
  },
]

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

function mockApi(tasksResult) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url) => {
      if (String(url).endsWith('/health')) {
        return Promise.resolve(jsonResponse({ status: 'healthy' }))
      }

      return tasksResult()
    }),
  )
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('shows a loading message while tasks are loading', () => {
    mockApi(() => new Promise(() => {}))

    render(<App />)

    expect(screen.getByText('Loading tasks...')).toBeTruthy()
  })

  it('shows an error when tasks cannot be loaded', async () => {
    mockApi(() => Promise.reject(new Error('offline')))

    render(<App />)

    expect(await screen.findByText('Tasks could not be loaded.')).toBeTruthy()
  })

  it('lists a loaded task and filters the sidebar views', async () => {
    mockApi(() => Promise.resolve(jsonResponse(tasks)))

    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Buy milk' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Submit report' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'My Tasks' }))

    expect(screen.getByRole('heading', { name: 'Buy milk' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Submit report' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Completed' }))

    expect(screen.queryByRole('heading', { name: 'Buy milk' })).toBeNull()
    expect(screen.getByRole('heading', { name: 'Submit report' })).toBeTruthy()
  })
})
