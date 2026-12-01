import { HashRouter, Routes, Route } from 'react-router-dom'
import DealChecker from './DealChecker.jsx'
import AddDeal from './AddDeal.jsx'
import './deals.css'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<DealChecker />} />
        <Route path="/add" element={<AddDeal />} />
      </Routes>
    </HashRouter>
  )
}
