import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || '')

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  // 设置 axios 默认 header
  if (token.value) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
  }

  // 注册
  async function register(email, name, password, captchaId, captchaAnswer) {
    try {
      const res = await axios.post('/api/auth/register', {
        email, name, password, captchaId, captchaAnswer
      })
      const { user: newUser, token: newToken } = res.data.data

      user.value = newUser
      token.value = newToken
      localStorage.setItem('token', newToken)
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`

      return { success: true, message: '注册成功' }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || '注册失败'
      }
    }
  }

  // 登录
  async function login(email, password, captchaId, captchaAnswer) {
    try {
      const res = await axios.post('/api/auth/login', {
        email, password, captchaId, captchaAnswer
      })
      const { user: userData, token: newToken } = res.data.data

      user.value = userData
      token.value = newToken
      localStorage.setItem('token', newToken)
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`

      return { success: true, message: '登录成功' }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || '登录失败'
      }
    }
  }

  // 登出
  function logout() {
    user.value = null
    token.value = ''
    localStorage.removeItem('token')
    delete axios.defaults.headers.common['Authorization']
  }

  // 获取当前用户信息
  async function fetchUser() {
    if (!token.value) return

    try {
      const res = await axios.get('/api/auth/me')
      user.value = res.data.data
    } catch (err) {
      logout()
    }
  }

  return {
    user,
    token,
    isLoggedIn,
    isAdmin,
    register,
    login,
    logout,
    fetchUser
  }
})
