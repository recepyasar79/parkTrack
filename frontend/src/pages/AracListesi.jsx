import { useState, useEffect } from 'react'
import { raporlarApi } from '../services/api'

export default function AracListesi() {
  const [araclar, setAraclar] = useState([])
  const [ara, setAra] = useState('')
  const [blok, setBlok] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)

  useEffect(() => { yukle() }, [ara, blok])

  async function yukle() {
    setYukleniyor(true)
    try {
      const { data } = await raporlarApi.getAraclar({ ara: ara || undefined, blok: blok || undefined })
      setAraclar(data)
    } catch { }
    setYukleniyor(false)
  }

  function exportCSV() {
    const header = 'Plaka,Daire No,Blok,Ad Soyad,Telefon\n'
    const rows = araclar.map(a => `${a.plaka},${a.daire_no},${a.blok},${a.sahip_ad},${a.sahip_tel}`).join('\n')
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `araclar-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Tüm Araç Listesi</h2>

      <div className="bg-white rounded-xl shadow p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          className="flex-1 border rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Plaka, ad veya daire no ara..."
          value={ara}
          onChange={e => setAra(e.target.value)}
        />
        <select
          className="border rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={blok}
          onChange={e => setBlok(e.target.value)}
        >
          <option value="">Tüm Bloklar</option>
          {['A', 'B', 'C', 'D'].map(b => <option key={b} value={b}>Blok {b}</option>)}
        </select>
        <button
          onClick={exportCSV}
          className="bg-green-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          CSV İndir
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h3 className="font-semibold text-gray-800">
            {yukleniyor ? 'Yükleniyor...' : `${araclar.length} araç bulundu`}
          </h3>
        </div>
        {araclar.length === 0 && !yukleniyor ? (
          <p className="text-center text-gray-400 py-12">Araç bulunamadı</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Plaka</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Daire</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Ad Soyad</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Telefon</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {araclar.map(a => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-mono font-bold text-blue-700">{a.plaka}</td>
                    <td className="px-6 py-3 font-semibold">{a.daire_no}</td>
                    <td className="px-6 py-3">{a.sahip_ad}</td>
                    <td className="px-6 py-3 text-gray-500">{a.sahip_tel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
