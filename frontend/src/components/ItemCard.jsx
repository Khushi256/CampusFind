import { Link } from 'react-router-dom'
import Badge from './Badge'

export default function ItemCard({ item }) {
  return (
    <Link to={`/items/${item.id}`} className="card overflow-hidden hover:shadow-md transition-shadow group">
      <div className="h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        ) : (
          <span className="text-4xl text-gray-300">📦</span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge type={item.type} />
          <Badge type={item.status} />
        </div>
        <h3 className="font-semibold text-gray-800 group-hover:text-primary-600 transition-colors mb-1 line-clamp-1">
          {item.title}
        </h3>
        <p className="text-sm text-gray-500 mb-2 line-clamp-1">{item.description || 'No description'}</p>
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1">📍 {item.location}</span>
          <span>{item.category}</span>
        </div>
      </div>
    </Link>
  )
}
