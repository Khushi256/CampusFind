import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import ItemCard from '../components/ItemCard'
import Badge from '../components/Badge'
import { getMyItems } from '../api/items'
import { getMyClaims } from '../api/claims'

export default function MyReports() {
  const [items, setItems] = useState([])
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('items')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [itemsRes, claimsRes] = await Promise.all([getMyItems(), getMyClaims()])
        setItems(itemsRes.data)
        setClaims(claimsRes.data)
      } catch (err) {
        setError('Failed to load your data.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return <div className="text-center py-20 text-gray-400 animate-pulse">Loading...</div>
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">My Reports & Claims</h1>
        <div className="flex gap-2">
          <Link to="/report-lost" className="btn-primary text-sm">Report Lost</Link>
          <Link to="/report-found" className="btn-primary text-sm">Report Found</Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setTab('items')}
          className={`px-4 py-2.5 font-medium text-sm transition-colors ${
            tab === 'items' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          My Items ({items.length})
        </button>
        <button
          onClick={() => setTab('claims')}
          className={`px-4 py-2.5 font-medium text-sm transition-colors ${
            tab === 'claims' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          My Claims ({claims.length})
        </button>
      </div>

      {/* Items tab */}
      {tab === 'items' && (
        <>
          {items.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-5xl mb-3">📭</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-1">No items reported yet</h3>
              <p className="text-gray-400 text-sm mb-4">Report a lost or found item to get started.</p>
              <div className="flex justify-center gap-2">
                <Link to="/report-lost" className="btn-primary text-sm">Report Lost Item</Link>
                <Link to="/report-found" className="btn-primary text-sm">Report Found Item</Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </>
      )}

      {/* Claims tab */}
      {tab === 'claims' && (
        <>
          {claims.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-5xl mb-3">🤷</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-1">No claims submitted yet</h3>
              <p className="text-gray-400 text-sm">Browse items and submit a claim if you find something that's yours.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {claims.map((claim) => (
                <div key={claim.id} className="card p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Link to={`/items/${claim.itemId}`} className="font-semibold text-gray-800 hover:text-primary-600 transition-colors">
                          {claim.itemTitle}
                        </Link>
                        <Badge type={claim.itemType} />
                      </div>
                      <p className="text-sm text-gray-500 line-clamp-2">{claim.proofDescription}</p>
                      {claim.kind === 'FOUND_RESPONSE' && claim.meetupLocation && (
                        <p className="text-xs text-primary-700 mt-1">
                          Proposed meetup to return the item: <span className="font-medium">{claim.meetupLocation}</span>
                          {claim.meetupTime ? ` — ${claim.meetupTime}` : ''}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        Submitted on {new Date(claim.createdAt).toLocaleDateString()}
                      </p>
                      {claim.status === 'APPROVED' && (
                        <div className="mt-2 p-3 bg-primary-50 border border-primary-200 rounded-lg">
                          <p className="text-sm text-gray-600">
                            {claim.itemType === 'FOUND'
                              ? 'Claim approved — contact the reporter to arrange receiving your item:'
                              : 'Finder response approved — contact the owner to arrange returning the item:'}
                            <span className="font-medium text-gray-800">
                              {' '}{claim.reportedByEmail || 'via the admin desk'}
                            </span>
                          </p>
                          {claim.itemType === 'FOUND' && (
                            <p className="text-xs text-gray-400 mt-1">
                              Tip: meet at a public campus spot and carry your student ID for verification.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    <Badge type={claim.status} />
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
