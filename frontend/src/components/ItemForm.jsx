import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createItem } from '../api/items'

const CATEGORIES = ['PHONE', 'WALLET', 'ID_CARD', 'KEYS', 'BAG', 'EARPHONES', 'BOOKS', 'OTHER']

export default function ItemForm({ itemType }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    dateLostOrFound: '',
  })
  const [image, setImage] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
    if (errors[name]) setErrors({ ...errors, [name]: '' })
  }

  const validate = () => {
    const errs = {}
    if (!formData.title || formData.title.length < 3) errs.title = 'Title must be at least 3 characters'
    if (!formData.category) errs.category = 'Category is required'
    if (!formData.location) errs.location = 'Location is required'
    if (!formData.dateLostOrFound) errs.dateLostOrFound = 'Date is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    setServerError('')

    try {
      const data = new FormData()
      data.append('type', itemType)
      data.append('title', formData.title)
      data.append('description', formData.description)
      data.append('category', formData.category)
      data.append('location', formData.location)
      data.append('dateLostOrFound', formData.dateLostOrFound)
      if (image) data.append('image', image)

      await createItem(data)
      navigate('/my-reports')
    } catch (err) {
      if (err.response?.status === 401) {
        setServerError('Your session expired. Redirecting you to login...')
      } else {
        setServerError(err.response?.data?.message || 'Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Report {itemType === 'LOST' ? 'a Lost Item' : 'a Found Item'}
        </h1>
        <p className="text-gray-500 mt-1">
          {itemType === 'LOST'
            ? "Tell us what you lost and where you last saw it."
            : "Report an item you found so its owner can claim it."}
        </p>
      </div>

      {serverError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g. Black iPhone 13"
          />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="input-field"
            placeholder="Add identifying details like color, brand, markings, etc."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select name="category" value={formData.category} onChange={handleChange} className="input-field">
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.replace('_', ' ')}</option>
              ))}
            </select>
            {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {itemType === 'LOST' ? 'Date Lost *' : 'Date Found *'}
            </label>
            <input
              type="date"
              name="dateLostOrFound"
              value={formData.dateLostOrFound}
              onChange={handleChange}
              className="input-field"
            />
            {errors.dateLostOrFound && <p className="text-red-500 text-xs mt-1">{errors.dateLostOrFound}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g. Library 2nd Floor, Cafeteria, Parking Lot B"
          />
          {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Image (optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            className="input-field file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
          />
          <p className="text-gray-400 text-xs mt-1">Max 10MB. JPG, PNG, or GIF.</p>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={submitting} className="btn-primary flex-1">
            {submitting ? 'Submitting...' : `Submit ${itemType === 'LOST' ? 'Lost' : 'Found'} Report`}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
