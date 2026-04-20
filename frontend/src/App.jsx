import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import DaireYonetimi from './pages/DaireYonetimi'
import AracListesi from './pages/AracListesi'
import GunlukKontrol from './pages/GunlukKontrol'
import Raporlar from './pages/Raporlar'

function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
          isActive
            ? 'bg-blue-600 text-white'
            : 'text-gray-600 hover:bg-gray-100'
        }`
      }
    >
      {label}
    </NavLink>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <h1 className="text-xl font-bold text-blue-700">ParkTrack</h1>
            <nav className="flex gap-1">
              <NavItem to="/" label="Daireler" />
              <NavItem to="/araclar" label="Araçlar" />
              <NavItem to="/kontrol" label="Kontrol" />
              <NavItem to="/raporlar" label="Raporlar" />
            </nav>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<DaireYonetimi />} />
            <Route path="/araclar" element={<AracListesi />} />
            <Route path="/kontrol" element={<GunlukKontrol />} />
            <Route path="/raporlar" element={<Raporlar />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
