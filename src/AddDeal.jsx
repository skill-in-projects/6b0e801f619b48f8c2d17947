import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { callApi, RestingError } from './api.js'
import RestingScreen from './RestingScreen.jsx'

const EMPTY_FORM = {
  name: '',
  store: '',
  country: 'Israel',
  currency: '₪',
  currentPrice: '',
  extraCosts: '',
  shownOriginalPrice: '',
  saleEnds: '',
  productUrl: '',
  imageUrl: '',
  shipping: '',
  warranty: '',
  returnPolicy: '',
  notes: '',
  competitors: [
    { store: '', price: '' },
    { store: '', price: '' },
    { store: '', price: '' },
  ],
}

export default function AddDeal() {
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [resting, setResting] = useState(false)
  const [pageText, setPageText] = useState('')
  const [reading, setReading] = useState(false)
  const [readMessage, setReadMessage] = useState('')

  if (resting) return <RestingScreen />

  async function handleReadPage() {
    setReading(true)
    setReadMessage('')
    try {
      const found = await callApi('/read-page', { method: 'POST', body: JSON.stringify({ text: pageText }) })
      const filled = {}
      for (const field of ['name', 'store', 'shipping', 'warranty', 'returnPolicy', 'notes', 'saleEnds']) {
        if (typeof found?.[field] === 'string' && found[field].trim()) filled[field] = found[field].trim()
      }
      for (const field of ['currentPrice', 'shownOriginalPrice']) {
        if (typeof found?.[field] === 'number') filled[field] = String(found[field])
      }
      if (['₪', '$', '£', '€'].includes(found?.currency)) filled.currency = found.currency
      setForm((current) => ({ ...current, ...filled }))
      setReadMessage(Object.keys(filled).length
        ? 'Filled in what the page says. Check each field before saving; empty fields were not in the text.'
        : 'No product details found in that text. Try copying more of the page.')
    } catch (err) {
      if (err instanceof RestingError) setResting(true)
      else setReadMessage(err.message)
    } finally {
      setReading(false)
    }
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function updateCompetitor(index, field, value) {
    setForm((current) => ({
      ...current,
      competitors: current.competitors.map((c, i) => (i === index ? { ...c, [field]: value } : c)),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const payload = {
      name: form.name,
      store: form.store,
      country: form.country,
      currency: form.currency,
      currentPrice: Number(form.currentPrice),
      extraCosts: Number(form.extraCosts || 0),
      shownOriginalPrice: form.shownOriginalPrice ? Number(form.shownOriginalPrice) : null,
      saleEnds: form.saleEnds || null,
      productUrl: form.productUrl,
      imageUrl: form.imageUrl,
      shipping: form.shipping,
      warranty: form.warranty,
      returnPolicy: form.returnPolicy,
      notes: form.notes,
      competitors: form.competitors
        .filter((c) => c.store.trim() || c.price)
        .map((c) => ({ store: c.store, price: Number(c.price) })),
    }
    try {
      await callApi('', { method: 'POST', body: JSON.stringify(payload) })
      navigate('/')
    } catch (err) {
      if (err instanceof RestingError) setResting(true)
      else setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page">
      <div className="wrap">
        <header className="masthead">
          <h1>Add a deal</h1>
          <Link className="quiet-link" to="/">Back to deals</Link>
        </header>

        <p className="intro">
          Enter the price you see today. Each time you check again, log the new price on the deal, so the app can tell a real drop from a fake one.
        </p>

        <section className="form read-page">
          <label className="field wide">Paste the product page (optional)
            <textarea
              rows="5"
              placeholder="On the shop's product page, select all (Ctrl+A), copy, and paste here."
              value={pageText}
              onChange={(e) => setPageText(e.target.value)}
            />
          </label>
          <div className="wide">
            <button type="button" className="primary" disabled={reading || pageText.trim().length < 20} onClick={handleReadPage}>
              {reading ? 'Reading…' : 'Fill in from page'}
            </button>
          </div>
          {readMessage && <p className="intro wide">{readMessage}</p>}
        </section>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field wide">Product name
            <input required value={form.name} onChange={(e) => update('name', e.target.value)} />
          </label>
          <label className="field">Store
            <input required value={form.store} onChange={(e) => update('store', e.target.value)} />
          </label>
          <label className="field">Israel or abroad
            <select value={form.country} onChange={(e) => update('country', e.target.value)}>
              <option>Israel</option>
              <option>Abroad</option>
            </select>
          </label>
          <label className="field">Currency
            <select value={form.currency} onChange={(e) => update('currency', e.target.value)}>
              <option>₪</option>
              <option>$</option>
              <option>£</option>
              <option>€</option>
            </select>
          </label>
          <label className="field">Price today
            <input type="number" step="0.01" min="0" required value={form.currentPrice} onChange={(e) => update('currentPrice', e.target.value)} />
          </label>
          <label className="field">Extra costs (shipping, duties, VAT)
            <input type="number" step="0.01" min="0" value={form.extraCosts} onChange={(e) => update('extraCosts', e.target.value)} />
          </label>
          <label className="field">Original price the store shows
            <input type="number" step="0.01" min="0" value={form.shownOriginalPrice} onChange={(e) => update('shownOriginalPrice', e.target.value)} />
          </label>
          <label className="field">Sale ends
            <input type="date" value={form.saleEnds} onChange={(e) => update('saleEnds', e.target.value)} />
          </label>
          <label className="field wide">Product page link
            <input type="url" placeholder="https://" value={form.productUrl} onChange={(e) => update('productUrl', e.target.value)} />
          </label>
          <label className="field wide">Picture link (optional)
            <input type="url" placeholder="https://" value={form.imageUrl} onChange={(e) => update('imageUrl', e.target.value)} />
          </label>
          <label className="field">Shipping
            <input value={form.shipping} placeholder="e.g. free, 5 days" onChange={(e) => update('shipping', e.target.value)} />
          </label>
          <label className="field">Warranty
            <input value={form.warranty} placeholder="e.g. official importer" onChange={(e) => update('warranty', e.target.value)} />
          </label>
          <label className="field">Returns
            <input value={form.returnPolicy} placeholder="e.g. 30 days, free" onChange={(e) => update('returnPolicy', e.target.value)} />
          </label>
          <label className="field wide">Notes
            <textarea rows="3" value={form.notes} onChange={(e) => update('notes', e.target.value)} />
          </label>

          <fieldset className="field wide competitors">
            <legend>Competitor prices (up to 3, same currency)</legend>
            {form.competitors.map((competitor, index) => (
              <div className="competitor-row" key={index}>
                <input placeholder="Store" value={competitor.store} onChange={(e) => updateCompetitor(index, 'store', e.target.value)} />
                <input type="number" step="0.01" min="0" placeholder="Price" value={competitor.price} onChange={(e) => updateCompetitor(index, 'price', e.target.value)} />
              </div>
            ))}
          </fieldset>

          {error && <p className="error wide">{error}</p>}

          <div className="wide">
            <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save deal'}</button>
          </div>
        </form>
      </div>
    </main>
  )
}
