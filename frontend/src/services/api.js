import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1',
  timeout: 15000,
})

export const venueAPI = {
  list:    ()                              => api.get('/venues/').then(r => r.data),
  get:     (id)                            => api.get(`/venues/${id}`).then(r => r.data),
  vendors: (id, params)                    => api.get(`/venues/${id}/vendors`, { params }).then(r => r.data),
  menu:    (id, params)                    => api.get(`/venues/${id}/menu`, { params }).then(r => r.data),
}

export const kpiAPI = {
  get:   (venueId) => api.get(`/kpis/${venueId}`).then(r => r.data),
  phase: (venueId) => api.get(`/kpis/${venueId}/phase`).then(r => r.data),
}

export const sosAPI = {
  ping:   (body)              => api.post('/sos/ping', body).then(r => r.data),
  status: (venueId, pingId)   => api.get(`/sos/ping/${venueId}/${pingId}`).then(r => r.data),
}

export const chatAPI = {
  send: (body) => api.post('/chat/', body).then(r => r.data),
}

export const sessionAPI = {
  create: (body)                          => api.post('/sessions/create', body).then(r => r.data),
  log:    (body)                          => api.post('/sessions/log', body).then(r => r.data),
  events: (venueId, sessionId)            => api.get(`/sessions/${venueId}/${sessionId}/events`).then(r => r.data),
}

export const simAPI = {
  status: ()      => api.get('/simulation/status').then(r => r.data),
  reset:  ()      => api.post('/simulation/reset').then(r => r.data),
  jump:   (tick)  => api.post(`/simulation/jump/${tick}`).then(r => r.data),
}

export default api
