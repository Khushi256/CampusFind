import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge'
import { getAllClaims, approveClaim, rejectClaim, updateItemStatus } from '../api/claims'
import { getAllItems } from '../api/items'

export default function AdminDashboard() {
  const [claims, setClaims] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('claims')
  const [actionLoading, setActionLoading] = useState({})

  const fetchData = useCallback(async () => {
    try {
      const [claimsRes, itemsRes] = await Promise.all([getAllClaims(), getAllItems()])
      setClaims(claimsRes.data)
      setItems(itemsRes.data)
    } catch (err) {
      setError('Failed to load admin data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleApprove = async (claimId) => {
    setActionLoading((prev) => ({ ...prev, [`approve-${claimId}`]: true }))
    try {
      await approveClaim(claimId)
      await fetchData()
    } catch (err) {
      setError('Failed to approve claim.')
    } finally {
      setActionLoading((prev) => ({ ...prev, [`approve-${claimId}`]: false }))
    }
  }

  const handleReject = async (claimId) => {
    setActionLoading((prev) => ({ ...prev, [`reject-${claimId}`]: true }))
    try {
      await rejectClaim(claimId)
      await fetchData()
    } catch (err) {
      setError('Failed to reject claim.')
    } finally {
      setActionLoading((prev) => ({ ...prev, [`reject-${claimId}`]: false }))
    }
  }

  const handleStatusChange = async (itemId, status) => {
    setActionLoading((prev) => ({ ...prev, [`status-${itemId}`]: true }))
    try {
      await updateItemStatus(itemId, status)
      await fetchData()
    } catch (err) {
      setError('Failed to update item status.')
    } finally {
      setActionLoading((prev) => ({ ...prev, [`status-${itemId}`]: false }))
    }
  }

  if (loading) {
    return <div className="text-center py-20 text-gray-400 animate-pulse">Loading admin dashboard...</div>
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
        {error}
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <p className="text-sm text-gray-500">Total Items</p>
          <p className="text-2xl font-bold text-gray-800">{items.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Open</p>
          <p className="text-2xl font-bold text-blue-600">
            {items.filter((i) => i.status === 'OPEN').length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Claimed</p>
          <p className="text-2xl font-bold text-amber-600">
            {items.filter((i) => i.status === 'CLAIMED').length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Pending Claims</p>
          <p className="text-2xl font-bold text-purple-600">
            {claims.filter((c) => c.status === 'PENDING').length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setTab('claims')}
          className={`px-4 py-2.5 font-medium text-sm transition-colors ${
            tab === 'claims' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Claims ({claims.length})
        </button>
        <button
          onClick={() => setTab('items')}
          className={`px-4 py-2.5 font-medium text-sm transition-colors ${
            tab === 'items' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Items ({items.length})
        </button>
      </div>

      {/* Claims tab */}
      {tab === 'claims' && (
        <>
          {claims.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-5xl mb-3">📭</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-1">No claims yet</h3>
              <p className="text-gray-400 text-sm">Claims submitted by users will appear here for review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {claims.map((claim) => (
                <div key={claim.id} className="card p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Link to={`/items/${claim.itemId}`} className="font-semibold text-gray-800 hover:text-primary-600 transition-colors">
                          {claim.itemTitle}
                        </Link>
                        <Badge type={claim.itemType} />
                        <Badge type={claim.status} />
                      </div>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">
                          {claim.kind === 'FOUND_RESPONSE' ? 'Finder:' : 'Claimed by:'}
                        </span>{' '}{claim.claimedByName}
                      </p>
                      <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-400 mb-1 font-medium">
                          {claim.kind === 'FOUND_RESPONSE' ? 'Finder response — details:' : 'Proof Description:'}
                        </p>
                        <p className="text-sm text-gray-600">{claim.proofDescription}</p>
                        {claim.kind === 'FOUND_RESPONSE' && claim.meetupLocation && (
                          <p className="text-xs text-primary-700 mt-2">
                            Proposed meetup: <span className="font-medium">{claim.meetupLocation}</span>
                            {claim.meetupTime ? ` — ${claim.meetupTime}` : ''}
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        Submitted on {new Date(claim.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {claim.status === 'PENDING' && (
                      <div className="flex sm:flex-col gap-2 shrink-0">
                        <button
                          onClick={() => handleApprove(claim.id)}
                          disabled={actionLoading[`approve-${claim.id}`]}
                          className="btn-primary text-sm whitespace-nowrap"
                        >
                          {actionLoading[`approve-${claim.id}`] ? '...' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleReject(claim.id)}
                          disabled={actionLoading[`reject-${claim.id}`]}
                          className="btn-danger text-sm whitespace-nowrap"
                        >
                          {actionLoading[`reject-${claim.id}`] ? '...' : 'Reject'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Items tab */}
      {tab === 'items' && (
        <>
          {items.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-5xl mb-3">📭</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-1">No items reported yet</h3>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="card p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl text-gray-300">📦</span>
                        )}
                      </div>
                      <div>
                        <Link to={`/items/${item.id}`} className="font-semibold text-gray-800 hover:text-primary-600 transition-colors">
                          {item.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge type={item.type} />
                          <Badge type={item.status} />
                          <span className="text-xs text-gray-400">{item.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        disabled={actionLoading[`status-${item.id}`]}
                        className="input-field text-sm py-2 w-36"
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="CLAIMED">CLAIMED</option>
                        <option value="RESOLVED">RESOLVED</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
