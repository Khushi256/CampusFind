export default function SearchFilterBar({ filters, onChange, onSearch }) {
  const categories = ['PHONE', 'WALLET', 'ID_CARD', 'KEYS', 'BAG', 'EARPHONES', 'BOOKS', 'OTHER']
  const statuses = ['OPEN', 'CLAIMED', 'RESOLVED']
  const types = ['LOST', 'FOUND']

  const handleChange = (e) => {
    const { name, value } = e.target
    onChange({ ...filters, [name]: value })
  }

  return (
    <div className="card p-4 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="text"
          name="keyword"
          placeholder="Search by title or description..."
          value={filters.keyword || ''}
          onChange={handleChange}
          className="input-field text-sm"
        />
        <select name="type" value={filters.type || ''} onChange={handleChange} className="input-field text-sm">
          <option value="">All Types</option>
          {types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select name="category" value={filters.category || ''} onChange={handleChange} className="input-field text-sm">
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c.replace('_', ' ')}</option>
          ))}
        </select>
        <input
          type="text"
          name="location"
          placeholder="Filter by location..."
          value={filters.location || ''}
          onChange={handleChange}
          className="input-field text-sm"
        />
        <select name="status" value={filters.status || ''} onChange={handleChange} className="input-field text-sm">
          <option value="">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
