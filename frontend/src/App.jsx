import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import DaireYonetimi from './pages/DaireYonetimi'
import AracListesi from './pages/AracListesi'
import GunlukKontrol from './pages/GunlukKontrol'
import Raporlar from './pages/Raporlar'

function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
          isActive ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
        }`
      }
    >
      {label}
    </NavLink>
  )
}

function Layout() {
  const { kullanici, cikisYap } = useAuth()
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-blue-700">ParkTrack</h1>
          <nav className="flex gap-1 flex-wrap">
            <NavItem to="/" label="Daireler" />
            <NavItem to="/araclar" label="Araçlar" />
            <NavItem to="/kontrol" label="Kontrol" />
            <NavItem to="/raporlar" label="Raporlar" />
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:block">
              {kullanici?.kullanici_adi}
              <span className={`ml-1 text-xs px-1.5 py-0.5 rounded ${kullanici?.rol === 'yonetici' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                {kullanici?.rol}
              </span>
            </span>
            <button
              onClick={cikisYap}
              className="text-sm text-red-600 hover:text-red-700 font-medium px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
            >
              Çıkış
            </button>
          </div>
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
  )
}

function KorunanRotalar() {
  const { kullanici, yukleniyor } = useAuth()
  if (yukleniyor) return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50">
      <div className="text-blue-600 font-medium">Yükleniyor...</div>
    </div>
  )
  if (!kullanici) return <Navigate to="/giris" replace />
  return <Layout />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/giris" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/*" element={<KorunanRotalar />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

function PublicRoute({ children }) {
  const { kullanici, yukleniyor } = useAuth()
  if (yukleniyor) return null
  if (kullanici) return <Navigate to="/" replace />
  return children
}
