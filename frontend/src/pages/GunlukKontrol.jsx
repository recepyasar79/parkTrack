import { useState } from 'react'
import { kontrollerApi } from '../services/api'

export default function GunlukKontrol() {
  const bugun = new Date().toISOString().split('T')[0]
  const [tarih, setTarih] = useState(bugun)
  const [plakalar, setPlakalar] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [analiz, setAnaliz] = useState(null)
  const [hata, setHata] = useState('')
  const [basari, setBasari] = useState('')

  async function handlePlakaKaydet(e) {
    e.preventDefault()
    setHata(''); setBasari('')
    const liste = plakalar.split(/[\n,]/).map(p => p.trim().toUpperCase()).filter(p => p.length > 0)
    if (liste.length === 0) return setHata('En az bir plaka girin')

    setYukleniyor(true)
    try {
      await kontrollerApi.savePlakalar(liste, tarih)
      setBasari(`${liste.length} plaka kaydedildi`)
      setPlakalar('')
    } catch (e) {
      setHata(e.response?.data?.error || 'Kayıt hatası')
    }
    setYukleniyor(false)
  }

  async function handleAnalizEt() {
    setHata(''); setAnaliz(null)
    setYukleniyor(true)
    try {
      const { data } = await kontrollerApi.analizEt(tarih)
      setAnaliz(data)
    } catch (e) {
      setHata(e.response?.data?.error || 'Analiz hatası')
    }
    setYukleniyor(false)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Günlük Kontrol</h2>

      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Kontrol Tarihi</label>
          <input
            type="date"
            className="border rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={tarih}
            onChange={e => setTarih(e.target.value)}
          />
        </div>

        {hata && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">{hata}</div>}
        {basari && <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg text-sm mb-4">{basari}</div>}

        <form onSubmit={handlePlakaKaydet}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Plaka Listesi (her satıra bir plaka veya virgülle ayır)
          </label>
          <textarea
            className="w-full border rounded-lg px-3 py-3 text-base font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={8}
            value={plakalar}
            onChange={e => setPlakalar(e.target.value.toUpperCase())}
            placeholder={"34ABC123\n06DEF456\n35GHI789"}
          />
          <button
            type="submit"
            disabled={yukleniyor}
            className="mt-3 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold text-base hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {yukleniyor ? 'Kaydediliyor...' : 'Plakaları Kaydet'}
          </button>
        </form>
      </div>

      <button
        onClick={handleAnalizEt}
        disabled={yukleniyor}
        className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-orange-600 disabled:opacity-50 transition-colors shadow"
      >
        {yukleniyor ? 'Analiz ediliyor...' : 'Akşam Kontrolünü Tamamla'}
      </button>

      {analiz && (
        <div className="mt-6 space-y-4">
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="font-bold text-lg mb-4 text-gray-800">Analiz Sonucu — {analiz.tarih}</h3>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-700">{analiz.toplam_kontrol}</div>
                <div className="text-sm text-blue-600">Toplam Araç</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-red-700">{analiz.ihlal_sayisi}</div>
                <div className="text-sm text-red-600">İhlal</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-yellow-700">{analiz.kayitsiz_sayisi}</div>
                <div className="text-sm text-yellow-600">Kayıtsız</div>
              </div>
            </div>
          </div>

          {analiz.ihlalYapanDaireler.length > 0 && (
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <div className="px-6 py-4 bg-red-50 border-b">
                <h4 className="font-bold text-red-700">Birden Fazla Araç Park Eden Daireler</h4>
              </div>
              <div className="divide-y">
                {analiz.ihlalYapanDaireler.map(i => (
                  <div key={i.daire_no} className="px-6 py-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-red-600 text-lg mr-2">{i.daire_no}</span>
                        <span className="text-gray-700">{i.sahip_ad}</span>
                        <div className="text-gray-500 text-sm">{i.sahip_tel}</div>
                      </div>
                      <div className="flex gap-1 flex-wrap justify-end">
                        {i.plakalar.map(p => (
                          <span key={p} className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded font-mono">{p}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analiz.kayitsizPlakalar.length > 0 && (
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <div className="px-6 py-4 bg-yellow-50 border-b">
                <h4 className="font-bold text-yellow-700">Kayıtsız Araçlar</h4>
              </div>
              <div className="px-6 py-4 flex flex-wrap gap-2">
                {analiz.kayitsizPlakalar.map(p => (
                  <span key={p} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded font-mono text-sm">{p}</span>
                ))}
              </div>
            </div>
          )}

          {analiz.ihlalYapanDaireler.length === 0 && analiz.kayitsizPlakalar.length === 0 && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
              <div className="text-4xl mb-2">✓</div>
              <div className="text-green-700 font-semibold text-lg">İhlal tespit edilmedi!</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
