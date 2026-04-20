import { useState, useEffect } from 'react'
import { dairelerApi } from '../services/api'

const BLOKLAR = ['A', 'B', 'C', 'D']
const DAIRE_NOLARI = BLOKLAR.flatMap(b => Array.from({ length: 34 }, (_, i) => `${b}${i + 1}`))

const daireNoRegex = /^[A-D]([1-9]|[1-2][0-9]|3[0-4])$/
const plakaRegex = /^[0-9]{2}[A-Z]{1,3}[0-9]{2,5}$/
const telRegex = /^05[0-9]{9}$/

const BOŞ_FORM = { daire_no: '', sahip_ad: '', sahip_tel: '', plaka1: '', plaka2: '' }

export default function DaireYonetimi() {
  const [daireler, setDaireler] = useState([])
  const [form, setForm] = useState(BOŞ_FORM)
  const [hata, setHata] = useState('')
  const [basari, setBasari] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [duzenle, setDuzenle] = useState(null)

  useEffect(() => { yukle() }, [])

  async function yukle() {
    try {
      const { data } = await dairelerApi.getAll()
      setDaireler(data)
    } catch { }
  }

  function validate() {
    if (!daireNoRegex.test(form.daire_no)) return 'Geçersiz daire numarası'
    if (!form.sahip_ad.trim()) return 'Ad soyad zorunlu'
    if (!telRegex.test(form.sahip_tel)) return 'Telefon 05XX ile başlamalı, 11 haneli olmalı'
    if (!plakaRegex.test(form.plaka1.toUpperCase())) return 'Geçersiz 1. plaka formatı (örn: 34ABC123)'
    if (form.plaka2 && !plakaRegex.test(form.plaka2.toUpperCase())) return 'Geçersiz 2. plaka formatı'
    if (form.plaka2 && form.plaka1 === form.plaka2) return 'İki plaka aynı olamaz'
    return null
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setHata(''); setBasari('')
    const err = validate()
    if (err) return setHata(err)

    setYukleniyor(true)
    try {
      const payload = {
        ...form,
        plaka1: form.plaka1.toUpperCase(),
        plaka2: form.plaka2 ? form.plaka2.toUpperCase() : undefined
      }
      if (duzenle) {
        await dairelerApi.update(duzenle.id, payload)
        setBasari('Daire güncellendi')
      } else {
        await dairelerApi.create(payload)
        setBasari('Daire başarıyla eklendi')
      }
      setForm(BOŞ_FORM)
      setDuzenle(null)
      yukle()
    } catch (e) {
      setHata(e.response?.data?.error || 'Bir hata oluştu')
    } finally {
      setYukleniyor(false)
    }
  }

  async function handleSil(id) {
    if (!confirm('Bu daireyi silmek istiyor musunuz?')) return
    try {
      await dairelerApi.delete(id)
      yukle()
    } catch (e) {
      setHata(e.response?.data?.error || 'Silinemedi')
    }
  }

  function handleDuzenle(daire) {
    setDuzenle(daire)
    setForm({
      daire_no: daire.daire_no,
      sahip_ad: daire.sahip_ad,
      sahip_tel: daire.sahip_tel,
      plaka1: daire.plakalar[0] || '',
      plaka2: daire.plakalar[1] || ''
    })
    window.scrollTo(0, 0)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        {duzenle ? `Daire Düzenle: ${duzenle.daire_no}` : 'Daire / Plaka Tanımla'}
      </h2>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 mb-8 space-y-4">
        {hata && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">{hata}</div>}
        {basari && <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg text-sm">{basari}</div>}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Daire No</label>
          <select
            className="w-full border rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.daire_no}
            onChange={e => setForm({ ...form, daire_no: e.target.value })}
            disabled={!!duzenle}
            required
          >
            <option value="">Seçiniz...</option>
            {DAIRE_NOLARI.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.sahip_ad}
            onChange={e => setForm({ ...form, sahip_ad: e.target.value })}
            placeholder="Ahmet Yılmaz"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
          <input
            type="tel"
            className="w-full border rounded-lg px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.sahip_tel}
            onChange={e => setForm({ ...form, sahip_tel: e.target.value })}
            placeholder="05XXXXXXXXX"
            maxLength={11}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">1. Plaka (zorunlu)</label>
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-3 text-base uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.plaka1}
            onChange={e => setForm({ ...form, plaka1: e.target.value.toUpperCase() })}
            placeholder="34ABC123"
            maxLength={10}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">2. Plaka (opsiyonel)</label>
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-3 text-base uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.plaka2}
            onChange={e => setForm({ ...form, plaka2: e.target.value.toUpperCase() })}
            placeholder="34XYZ456"
            maxLength={10}
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={yukleniyor}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold text-base hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {yukleniyor ? 'Kaydediliyor...' : duzenle ? 'Güncelle' : 'Kaydet'}
          </button>
          {duzenle && (
            <button
              type="button"
              onClick={() => { setDuzenle(null); setForm(BOŞ_FORM); setHata(''); setBasari('') }}
              className="px-6 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              İptal
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h3 className="font-semibold text-gray-800">Kayıtlı Daireler ({daireler.length})</h3>
        </div>
        {daireler.length === 0 ? (
          <p className="text-center text-gray-400 py-12">Henüz daire eklenmemiş</p>
        ) : (
          <div className="divide-y">
            {daireler.map(d => (
              <div key={d.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <span className="font-bold text-blue-700 text-lg mr-3">{d.daire_no}</span>
                  <span className="text-gray-800">{d.sahip_ad}</span>
                  <div className="flex gap-2 mt-1">
                    {d.plakalar.map(p => (
                      <span key={p} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded font-mono">{p}</span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDuzenle(d)}
                    className="px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    Düzenle
                  </button>
                  <button
                    onClick={() => handleSil(d.id)}
                    className="px-3 py-2 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
