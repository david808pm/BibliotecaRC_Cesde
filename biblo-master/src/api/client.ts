import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('biblio_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const currentPath = window.location.pathname
      if (!['/login', '/register'].includes(currentPath)) {
        localStorage.removeItem('biblio_auth_user')
        localStorage.removeItem('biblio_token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────────────
export const authAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }).then(r => r.data),

  register: (username: string, password: string, fullName: string, role = 'user') =>
    api.post('/auth/register', { username, password, fullName, role }).then(r => r.data),

  me: () =>
    api.get('/auth/me').then(r => r.data),

  getAccounts: () =>
    api.get('/auth/accounts').then(r => r.data),

  deleteAccount: (id: number) =>
    api.delete(`/auth/accounts/${id}`).then(r => r.data),
}

// ── Books ─────────────────────────────────────────────────
export const booksAPI = {
  list: () =>
    api.get('/books').then(r => r.data),

  create: (data: Record<string, unknown>) =>
    api.post('/books', data).then(r => r.data),

  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/books/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    api.delete(`/books/${id}`).then(r => r.data),
}

// ── Users ─────────────────────────────────────────────────
export const usersAPI = {
  list: () =>
    api.get('/users').then(r => r.data),

  create: (data: Record<string, unknown>) =>
    api.post('/users', data).then(r => r.data),

  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/users/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    api.delete(`/users/${id}`).then(r => r.data),
}

// ── Employees ─────────────────────────────────────────────
export const employeesAPI = {
  list: () =>
    api.get('/employees').then(r => r.data),

  create: (data: Record<string, unknown>) =>
    api.post('/employees', data).then(r => r.data),

  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/employees/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    api.delete(`/employees/${id}`).then(r => r.data),
}

// ── Loans ─────────────────────────────────────────────────
export const loansAPI = {
  list: () =>
    api.get('/loans').then(r => r.data),

  create: (data: Record<string, unknown>) =>
    api.post('/loans', data).then(r => r.data),

  delete: (loan: { id: string }) =>
    api.delete(`/loans/${loan.id}`).then(r => r.data),
}

// ── Reservations ──────────────────────────────────────────
export const reservationsAPI = {
  list: () =>
    api.get('/reservations').then(r => r.data),

  create: (data: Record<string, unknown>) =>
    api.post('/reservations', data).then(r => r.data),

  delete: (id: string) =>
    api.delete(`/reservations/${id}`).then(r => r.data),
}

// ── Dashboard ─────────────────────────────────────────────
export const dashboardAPI = {
  get: () =>
    api.get('/dashboard').then(r => r.data),
}
