export default function Badge({ type, children }) {
  const styles = {
    LOST: 'bg-red-100 text-red-700 border-red-200',
    FOUND: 'bg-green-100 text-green-700 border-green-200',
    OPEN: 'bg-blue-100 text-blue-700 border-blue-200',
    CLAIMED: 'bg-amber-100 text-amber-700 border-amber-200',
    RESOLVED: 'bg-green-100 text-green-700 border-green-200',
    PENDING: 'bg-amber-100 text-amber-700 border-amber-200',
    APPROVED: 'bg-green-100 text-green-700 border-green-200',
    REJECTED: 'bg-red-100 text-red-700 border-red-200',
    STUDENT: 'bg-gray-100 text-gray-600 border-gray-200',
    ADMIN: 'bg-purple-100 text-purple-700 border-purple-200',
  }

  const className = styles[type] || styles.OPEN

  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${className}`}>
      {children || type}
    </span>
  )
}
