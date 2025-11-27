import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import QRCodePage from './pages/QRCodePage'
import DrinkSelector from './pages/DrinkSelector'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<DrinkSelector />} />
        <Route path="/qr" element={<QRCodePage />} />
      </Routes>
    </Router>
  )
}

export default App

