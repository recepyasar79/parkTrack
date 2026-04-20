import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('parktrack_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const dairelerApi = {
  getAll: () => api.get('/daireler'),
  create: (data) => api.post('/daireler', data),
  update: (id, data) => api.put(`/daireler/${id}`, data),
  delete: (id) => api.delete(`/daireler/${id}`),
}

export const kontrollerApi = {
  uploadPhotos: (formData) => api.post('/kontroller/foto-upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  savePlakalar: (plakalar, tarih) => api.post('/kontroller/plakalar-kaydet', { plakalar, kontrol_tarihi: tarih }),
  analizEt: (tarih) => api.post('/kontroller/analiz-et', { kontrol_tarihi: tarih }),
  getIhlaller: (tarih) => api.get('/kontroller/ihlaller', { params: { tarih } }),
  getGunluk: (tarih) => api.get('/kontroller/gunluk', { params: { tarih } }),
}

export const raporlarApi = {
  getOzet: () => api.get('/raporlar/ozet'),
  getBlokOzet: () => api.get('/raporlar/blok-ozet'),
  getAraclar: (params) => api.get('/raporlar/araclar', { params }),
}
