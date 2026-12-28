import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Badge from '../components/Badge'
import { getItemById, confirmHandover } from '../api/items'
import { createClaim, getClaimsByItem } from '../api/claims'
import { useAuth } from '../context/AuthContext'

export default function ItemDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()

  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showClaimForm, setShowClaimForm] = useState(false)
  const [proofDescription, setProofDescription] = useState('')
  const [meetupLocation, setMeetupLocation] = useState('')
  const [meetupTime, setMeetupTime] = useState('')
  const [claimError, setClaimError] = useState('')
  const [claimSuccess, setClaimSuccess] = useState('')
  const [claiming, setClaiming] = useState(false)
  const [handoverError, setHandoverError] = useState('')
  const [handoverWorking, setHandoverWorking] = useState(false)

  const fetchItem = async () => {
    try {
      const res = await getItemById(id)
      setItem(res.data)
    } catch (err) {
      setError('Item not found or an error occurred.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItem()
  }, [id])

  const handleConfirmHandover = async () => {
    setHandoverWorking(true)
    setHandoverError('')
    try {
      await confirmHandover(item.id)
      await fetchItem()
    } catch (err) {
      setHandoverError(err.response?.data?.message || 'Failed to confirm handover.')
    } finally {
      setHandoverWorking(false)
    }
  }

  const handleClaim = async (e) => {
    e.preventDefault()
    const isLostItem = item.type === 'LOST'
    if (!proofDescription || proofDescription.length < 10) {
      setClaimError(
        isLostItem
          ? 'Please describe where you found/saw the item (at least 10 characters)'
          : 'Proof description must be at least 10 characters'
      )
      return
    }
    if (isLostItem && (!meetupLocation || !meetupTime)) {
      setClaimError('Please propose a meetup place and time so the owner can collect the item from you')
      return
    }

    setClaiming(true)
    setClaimError('')

    try {
      await createClaim({
        itemId: item.id,
        proofDescription,
        meetupLocation,
        meetupTime,
      })
      setClaimSuccess(
        isLostItem
          ? 'Your found response has been submitted! The admin will review it and the owner will see your meetup details.'
          : 'Your claim has been submitted! The admin will review it.'
      )
      setShowClaimForm(false)
      setProofDescription('')
      setMeetupLocation('')
      setMeetupTime('')
    } catch (err) {
      if (err.response?.status === 404) {
        setClaimError('This listing is no longer available. Please go back to Home and open the item again, then retry.')
      } else {
        setClaimError(err.response?.data?.message || 'Failed to submit.')
      }
    } finally {
      setClaiming(false)
    }
  }

  if (loading) {
    return <div className="text-center py-20 text-gray-400 animate-pulse">Loading item...</div>
  }

  if (error || !item) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="text-5xl mb-3">😕</div>
        <h2 className="text-xl font-bold text-gray-800 mb-1">Item not found</h2>
        <p className="text-gray-500 mb-4">{error || 'This item may have been removed.'}</p>
        <Link to="/" className="btn-primary inline-block">Back to Home</Link>
      </div>
    )
  }

  const canClaim = user && user.id !== item.reportedById && item.status !== 'RESOLVED'

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/" className="text-gray-500 text-sm hover:text-primary-600 mb-4 inline-block">
        ← Back to all items
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image */}
        <div className="card overflow-hidden">
          <div className="h-64 sm:h-80 bg-gray-100 flex items-center justify-center">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
            ) : (
              <span className="text-6xl text-gray-300">📦</span>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-3">
            <Badge type={item.type} />
            <Badge type={item.status} />
          </div>

          <h1 className="text-2xl font-bold text-gray-800 mb-2">{item.title}</h1>
          <p className="text-gray-600 mb-4">{item.description || 'No description provided.'}</p>

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <dt className="text-gray-500">Category</dt>
              <dd className="font-medium text-gray-700">{item.category.replace('_', ' ')}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <dt className="text-gray-500">Location</dt>
              <dd className="font-medium text-gray-700">📍 {item.location}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <dt className="text-gray-500">{item.type === 'LOST' ? 'Date Lost' : 'Date Found'}</dt>
              <dd className="font-medium text-gray-700">{item.dateLostOrFound}</dd>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <dt className="text-gray-500">Reported By</dt>
              <dd className="font-medium text-gray-700">{item.reportedByName}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-gray-500">Posted On</dt>
              <dd className="font-medium text-gray-700">
                {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}
              </dd>
            </div>
          </dl>

          {/* Claim section */}
          {claimSuccess && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
              ✓ {claimSuccess}
            </div>
          )}

          {!user && item.status !== 'RESOLVED' && (
            <div className="mt-4">
              <p className="text-gray-500 text-sm mb-2">
                <Link to="/login" className="text-primary-600 font-medium hover:underline">Login</Link> to submit a claim for this item.
              </p>
            </div>
          )}

          {canClaim && !showClaimForm && !claimSuccess && (
            <div className="mt-4">
              <button onClick={() => setShowClaimForm(true)} className="btn-primary w-full">
                {item.type === 'LOST' ? 'I Found This Item' : 'Submit a Claim — This Is My Item'}
              </button>
              {item.type === 'LOST' && (
                <p className="text-xs text-gray-400 mt-2 text-center">
                  Found this lost item? Tell the owner where you found it and propose a meetup place and time to return it.
                </p>
              )}
            </div>
          )}

          {showClaimForm && (
            <form onSubmit={handleClaim} className="mt-4 space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                {item.type === 'LOST' ? 'Where did you find/see it? *' : 'Proof Description *'}
              </label>
              <p className="text-xs text-gray-400">
                {item.type === 'LOST'
                  ? 'Describe where and how you found the item, so the owner can confirm it is theirs.'
                  : 'Describe identifying details only the owner would know (color, engravings, contents, etc.)'}
              </p>
              <textarea
                value={proofDescription}
                onChange={(e) => setProofDescription(e.target.value)}
                rows={4}
                className="input-field"
                placeholder={
                  item.type === 'LOST'
                    ? 'e.g. I saw a matching blue Nike bag in the gym unclaimed-items basket...'
                    : 'e.g. The wallet is brown leather with my student ID and a photo of my dog inside...'
                }
              />
              {item.type === 'LOST' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meetup place *</label>
                    <input
                      type="text"
                      value={meetupLocation}
                      onChange={(e) => setMeetupLocation(e.target.value)}
                      className="input-field"
                      placeholder="e.g. Gym reception desk"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meetup time *</label>
                    <input
                      type="text"
                      value={meetupTime}
                      onChange={(e) => setMeetupTime(e.target.value)}
                      className="input-field"
                      placeholder="e.g. Weekdays 4:00-5:00 PM"
                    />
                  </div>
                </div>
              )}
              {claimError && <p className="text-red-500 text-xs">{claimError}</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={claiming} className="btn-primary flex-1">
                  {claiming ? 'Submitting...' : item.type === 'LOST' ? 'Send Found Response' : 'Submit Claim'}
                </button>
                <button type="button" onClick={() => { setShowClaimForm(false); setClaimError('') }} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {user && user.id === item.reportedById && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg text-gray-500 text-sm text-center">
              This is your reported item.
            </div>
          )}

          {item.status === 'RESOLVED' && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg text-green-700 text-sm text-center font-medium">
              ✓ This item has been resolved.
            </div>
          )}

          {/* Handover panel: reporter or admin sees claimant contact and can confirm */}
          {item.status === 'RESOLVED' && user && (user.id === item.reportedById || isAdmin) && (
            <div className="mt-4 p-4 bg-primary-50 border border-primary-200 rounded-lg">
              <h3 className="text-sm font-semibold text-primary-700 mb-2">Handover</h3>
              {item.claimantEmail ? (
                <p className="text-sm text-gray-600 mb-2">
                  Claim approved. Contact the claimant to arrange the return:
                  <span className="font-medium text-gray-800"> {item.claimantEmail}</span>
                </p>
              ) : (
                <p className="text-sm text-gray-600 mb-2">
                  Claim approved. Arrange the return with the claimant via the admin desk.
                </p>
              )}
              {item.handoverConfirmedAt ? (
                <p className="text-sm text-green-700 font-medium">
                  ✓ Item handed over on {new Date(item.handoverConfirmedAt).toLocaleString()}
                </p>
              ) : (
                <>
                  <button
                    onClick={handleConfirmHandover}
                    disabled={handoverWorking}
                    className="btn-primary text-sm"
                  >
                    {handoverWorking ? 'Confirming...' : 'Mark Item as Handed Over'}
                  </button>
                  {handoverError && <p className="text-red-600 text-xs mt-2">{handoverError}</p>}
                </>
              )}
            </div>
          )}

          {/* Claimant viewing a resolved item: point them to their claim's contact info */}
          {item.status === 'RESOLVED' && user && user.id !== item.reportedById && !isAdmin && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg text-gray-500 text-sm text-center">
              Your claim's reporter contact is available under{' '}
              <Link to="/my-reports" className="text-primary-600 font-medium hover:underline">
                My Reports → My Claims
              </Link>
              .
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
