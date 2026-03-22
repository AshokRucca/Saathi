// src/admin/adminApi.js
import axios from 'axios'

const adminApi = axios.create({
  baseURL: '/api/admin',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

adminApi.interceptors.request.use(config => {
  const token = localStorage.getItem('saathi_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

adminApi.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('saathi_admin_token')
      localStorage.removeItem('saathi_admin')
      window.location.href = '/admin/login'
    }
    return Promise.reject(err)
  }
)

export default adminApi
