import API from './axios'

export const getAllItems = () => API.get('/api/items')
export const getItemById = (id) => API.get(`/api/items/${id}`)
export const searchItems = (params) => API.get('/api/items/search', { params })
export const getMyItems = () => API.get('/api/items/my')

export const createItem = (formData) =>
  API.post('/api/items', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const confirmHandover = (itemId) => API.put(`/api/items/${itemId}/handover`)
