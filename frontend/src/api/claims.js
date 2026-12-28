import API from './axios'

export const createClaim = (data) => API.post('/api/claims', data)
export const getMyClaims = () => API.get('/api/claims/my')
export const getClaimsByItem = (itemId) => API.get(`/api/claims/item/${itemId}`)
export const getAllClaims = () => API.get('/api/admin/claims')
export const approveClaim = (claimId) => API.put(`/api/admin/claims/${claimId}/approve`)
export const rejectClaim = (claimId) => API.put(`/api/admin/claims/${claimId}/reject`)
export const updateItemStatus = (itemId, status) =>
  API.put(`/api/admin/items/${itemId}/status`, null, { params: { status } })
