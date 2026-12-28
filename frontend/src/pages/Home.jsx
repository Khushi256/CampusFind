import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import ItemCard from '../components/ItemCard'
import SearchFilterBar from '../components/SearchFilterBar'
import { getAllItems, searchItems } from '../api/items'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user, isAdmin } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    keyword: '',
    type: '',
    category: '',
    location: '',
    status: '',
  })

  const fetchItems = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const hasFilters = Object.values(filters).some((v) => v && v.trim())
      const res = hasFilters
        ? await searchItems({
            keyword: filters.keyword || undefined,
            type: filters.type || undefined,
            category: filters.category || undefined,
            location: filters.location || undefined,
            status: filters.status || undefined,
          })
        : await getAllItems()
      setItems(res.data)
    } catch (err) {
      setError('Failed to load items. Please try again later.')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  return (
    <div>
      {/* Hero section */}
      <div className="card p-6 sm:p-8 mb-6 bg-gradient-to-r from-primary-500 to-primary-700 text-white">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          Lost something? Found something?
        </h1>
        <p className="text-primary-50 mb-4">
          CampusFind connects students to report and recover lost items quickly.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/report-lost"
            className="bg-white text-primary-700 px-5 py-2.5 rounded-lg font-medium hover:bg-primary-50 transition-colors"
          >
            Report Lost Item
          </Link>
          <Link
            to="/report-found"
            className="bg-primary-800 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primary-900 transition-colors"
          >
            Report Found Item
          </Link>
        </div>
      </div>

      {/* Search and filter */}
      <SearchFilterBar filters={filters} onChange={setFilters} onSearch={fetchItems} />

      {/* Items grid */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          {loading ? 'Loading...' : `${items.length} item${items.length !== 1 ? 's' : ''} found`}
        </h2>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-3">📦</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">No items found</h3>
          <p className="text-gray-400 text-sm">
            {Object.values(filters).some((v) => v)
              ? 'Try adjusting your search filters.'
              : 'Be the first to report a lost or found item!'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {!loading && items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  )
}
