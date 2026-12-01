import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { callApi, RestingError } from './api.js'
import RestingScreen from './RestingScreen.jsx'
import { RATING_ORDER, TAGS, formatDateTime, formatDay, formatPrice } from './deals.js'

const RATING_FILTERS = [
  ['all', 'All'],
  ['genuine', 'Genuine deals'],
  ['good', 'Good prices'],
  ['small', 'Small discounts'],
  ['unknown', "Can't verify"],
]

const PLACE_FILTERS = [
  ['all', 'Anywhere'],
  ['Israel', 'Israel'],
  ['Abroad', 'Abroad'],
]

async function removeDeal(item, onChanged, onFail) {
  if (!window.confirm(`Remove "${item.name}"?`)) return
  try {
    await callApi(`/${item.id}`, { method: 'DELETE' })
    onChanged()
  } catch (err) {
    onFail(err)
  }
}

export default function DealChecker() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [resting, setResting] = useState(false)
  const [rating, setRating] = useState('all')
  const [place, setPlace] = useState('all')

  const load = useCallback(async () => {
    try {
      setItems(await callApi(''))
      setError('')
    } catch (err) {
      handleFailure(err, setResting, setError)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (resting) return <RestingScreen />
  if (!items) return <main className="page"><div className="wrap"><p className="status">{error || 'Loading deals…'}</p></div></main>

  const byPlace = (item) => place === 'all' || item.country === place
  const cards = items
    .filter((item) => item.tag !== 'fake' && byPlace(item) && (rating === 'all' || item.tag === rating))
    .sort((a, b) => RATING_ORDER.indexOf(a.tag) - RATING_ORDER.indexOf(b.tag) || a.landedCost - b.landedCost)
  const warnings = items.filter((item) => item.tag === 'fake' && byPlace(item))

  return (
    <main className="page">
      <div className="wrap">
        <header className="masthead">
          <h1>Deal checker</h1>
          <Link className="quiet-link" to="/add">Add a deal</Link>
        </header>

        <div className="filters">
          <div>
            {RATING_FILTERS.map(([key, label]) => (
              <button key={key} className={rating === key ? 'active' : ''} onClick={() => setRating(key)}>{label}</button>
            ))}
          </div>
          <div>
            {PLACE_FILTERS.map(([key, label]) => (
              <button key={key} className={place === key ? 'active' : ''} onClick={() => setPlace(key)}>{label}</button>
            ))}
          </div>
        </div>

        {error && <p className="error">{error}</p>}

        {items.length === 0 && (
          <p className="status">No deals yet. <Link to="/add">Add the first one.</Link></p>
        )}
        {items.length > 0 && cards.length === 0 && <p className="status">Nothing matches these filters.</p>}

        <div className="grid">
          {cards.map((item) => (
            <DealCard key={item.id} item={item} onChanged={load} onFail={(err) => handleFailure(err, setResting, setError)} />
          ))}
        </div>

        {warnings.length > 0 && (
          <section className="watch">
            <h2>⚠️ Deals to watch out for</h2>
            <ul>
              {warnings.map((item) => (
                <li key={item.id}>
                  <strong>{item.name}</strong> at {item.store}: {item.reason}{' '}
                  <button className="link-button" onClick={() => removeDeal(item, load, (err) => handleFailure(err, setResting, setError))}>Remove</button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  )
}

function handleFailure(err, setResting, setError) {
  if (err instanceof RestingError) setResting(true)
  else setError(err.message)
}

function DealCard({ item, onChanged, onFail }) {
  const [open, setOpen] = useState(false)
  const [logging, setLogging] = useState(false)
  const [newPrice, setNewPrice] = useState('')
  const [imageFailed, setImageFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [cardError, setCardError] = useState('')
  const tag = TAGS[item.tag]
  const currency = item.currency
  const lastChecked = item.history[item.history.length - 1]?.checkedAt

  async function logPrice(event) {
    event.preventDefault()
    setBusy(true)
    setCardError('')
    try {
      await callApi(`/${item.id}/prices`, { method: 'POST', body: JSON.stringify({ price: Number(newPrice) }) })
      setNewPrice('')
      setLogging(false)
      onChanged()
    } catch (err) {
      if (err instanceof RestingError) onFail(err)
      else setCardError(err.message)
    } finally {
      setBusy(false)
    }
  }

  let context = 'Log more prices to see a regular price.'
  if (item.regularPrice) context = `Regular price ${formatPrice(item.regularPrice, currency)}`
  else if (item.competitors.length) context = `At competitors: ${item.competitors.map((c) => formatPrice(c.price, currency)).join(', ')}`

  return (
    <article className="card" style={{ borderTopColor: tag.color }}>
      <div className="card-image">
        {item.imageUrl && !imageFailed ? (
          <img src={item.imageUrl} alt={item.name} onError={() => setImageFailed(true)} />
        ) : (
          <span className="placeholder">No image</span>
        )}
      </div>

      <p className="tag" style={{ color: tag.color }}>
        {tag.icon} {item.tagLabel} <span className="tag-reason">· {item.reason}</span>
      </p>

      <h2>{item.name}</h2>
      <p className="meta">{item.store} · {item.country}</p>

      <div className="price-row">
        <span className="landed">{formatPrice(item.landedCost, currency)}</span>
        {item.shownOriginalPrice && <s>{formatPrice(item.shownOriginalPrice, currency)}</s>}
      </div>
      <p className="context">{context}</p>

      <ul className="facts">
        <li>🚚 Shipping: {item.shipping || 'Not added'}</li>
        <li>🛡 Warranty: {item.warranty || 'Not added'}</li>
        <li>↩ Returns: {item.returnPolicy || 'Not added'}</li>
      </ul>

      {item.productUrl && (
        <a className="button" href={item.productUrl} target="_blank" rel="noopener noreferrer">Go to product page</a>
      )}

      <button className="link-button" onClick={() => setOpen((value) => !value)}>
        {open ? 'Less details' : 'More details'}
      </button>

      {open && (
        <div className="details">
          {item.notes && <p>{item.notes}</p>}
          <p>
            Total: {formatPrice(item.currentPrice, currency)} price + {formatPrice(item.extraCosts, currency)} extra costs
            = {formatPrice(item.landedCost, currency)}
          </p>
          {item.saleEnds && <p>Sale ends: {formatDay(item.saleEnds)}</p>}
          {lastChecked && <p>Price last checked: {formatDateTime(lastChecked)}</p>}
          {item.competitors.length > 0 && (
            <p>Competitors: {item.competitors.map((c) => `${c.store} ${formatPrice(c.price, currency)}`).join(', ')}</p>
          )}
          <p>Price history (from the prices you logged):</p>
          <ul>
            {[...item.history].reverse().map((point, index) => (
              <li key={index}>{formatPrice(point.price, currency)} · {formatDateTime(point.checkedAt)}</li>
            ))}
          </ul>

          {logging ? (
            <form className="inline-form" onSubmit={logPrice}>
              <input type="number" step="0.01" min="0" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder={`Price in ${currency}`} />
              <button className="primary" disabled={busy}>Save price</button>
            </form>
          ) : (
            <button className="link-button" onClick={() => setLogging(true)}>Log a new price</button>
          )}
          {cardError && <p className="error">{cardError}</p>}

          <button className="link-button" onClick={() => removeDeal(item, onChanged, onFail)}>Remove this deal</button>
        </div>
      )}
    </article>
  )
}
