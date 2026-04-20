import { useState, useEffect } from 'react'
import { raporlarApi, kontrollerApi } from '../services/api'

export default function Raporlar() {
  const [ozet, setOzet] = useState(null)
  const [blokOzet, setBlokOzet] = useState([])
  const [ihlaller, setIhlaller] = useState([])
  const [tarih, setTarih] = useState('')

  useEffect(() => {
    raporlarApi.getOzet().then(r => setOzet(r.data)).catch(() => {})
    raporlarApi.getBlokOzet().then(r => setBlokOzet(r.data)).catch(() => {})
    yukleIhlaller()
  }, [])

  async function yukleIhlaller() {
    try {
      const { data } = await kontrollerApi.getIhlaller(tarih || undefined)
      setIhlaller(data)
    } catch { }
  }

  useEffect(() => { yukleIhlaller() }, [tarih])

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Raporlar</h2>

      {ozet && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Toplam Daire', value: ozet.toplamDaire, color: 'blue' },
            { label: 'Toplam Araç', value: ozet.toplamArac, color: 'indigo' },
            { label: 'Bugün İhlal', value: ozet.bugunIhlal, color: 'red' },
            { label: 'Bugün Kayıtsız', value: ozet.bugunKayitsiz, color: 'yellow' },
          ].map(({ label, value, color }) => (
            <div key={label} className={`bg-${color}-50 rounded-xl p-4 text-center`}>
              <div className={`text-3xl font-bold text-${color}-700`}>{value}</div>
              <div className={`text-sm text-${color}-600 mt-1`}>{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <h3 className="font-bold text-gray-800 mb-4">Blok Özeti</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {blokOzet.map(b => (
            <div key={b.blok} className="border rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-gray-800">Blok {b.blok}</div>
              <div className="text-sm text-gray-500 mt-1">{b.daire_sayisi} daire</div>
              <div className="text-sm text-blue-600 font-semibold">{b.arac_sayisi} araç</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-bold text-gray-800">İhlal Geçmişi</h3>
          <input
            type="date"
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={tarih}
            onChange={e => setTarih(e.target.value)}
          />
        </div>
        {ihlaller.length === 0 ? (
          <p className="text-center text-gray-400 py-12">İhlal kaydı bulunamadı</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Tarih</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Daire</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">İhlal Tipi</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Detay</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {ihlaller.map(i => (
                  <tr key={i.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-gray-500">{i.kontrol_tarihi}</td>
                    <td className="px-6 py-3 font-bold">{i.daire_no}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        i.ihlal_tipi === 'COKLU_ARAC'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {i.ihlal_tipi === 'COKLU_ARAC' ? 'Çoklu Araç' : 'Kayıtsız Araç'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {i.ihlal_tipi === 'COKLU_ARAC' ? `${i.plaka_sayisi} araç` : i.ihlal_tipi}
                    </td>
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
