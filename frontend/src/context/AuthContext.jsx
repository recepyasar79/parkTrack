import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [kullanici, setKullanici] = useState(null)
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('parktrack_token')
    const kaydedilen = localStorage.getItem('parktrack_kullanici')
    if (token && kaydedilen) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      setKullanici(JSON.parse(kaydedilen))
    }
    setYukleniyor(false)
  }, [])

  function girisYap(token, kullaniciBilgi) {
    localStorage.setItem('parktrack_token', token)
    localStorage.setItem('parktrack_kullanici', JSON.stringify(kullaniciBilgi))
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setKullanici(kullaniciBilgi)
  }

  function cikisYap() {
    localStorage.removeItem('parktrack_token')
    localStorage.removeItem('parktrack_kullanici')
    delete axios.defaults.headers.common['Authorization']
    setKullanici(null)
  }

  return (
    <AuthContext.Provider value={{ kullanici, yukleniyor, girisYap, cikisYap }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
