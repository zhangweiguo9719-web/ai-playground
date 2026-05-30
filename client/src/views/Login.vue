<template>
  <div class="login-page">
    <div class="login-bg">
      <div class="bg-gradient"></div>
    </div>

    <div class="login-container">
      <div class="login-card">
        <div class="card-header">
          <div class="logo">
            <span class="logo-text">玮</span>
          </div>
          <h1>小玮帮帮中心</h1>
          <p>{{ isLogin ? '欢迎回来' : '加入我们' }}</p>
        </div>

        <form @submit.prevent="handleSubmit">
          <div v-if="!isLogin" class="form-group">
            <label>昵称</label>
            <input v-model="form.name" type="text" placeholder="请输入昵称（选填）">
          </div>

          <div class="form-group">
            <label>邮箱/用户名</label>
            <input v-model="form.email" type="text" placeholder="请输入邮箱或用户名" required>
          </div>

          <div class="form-group">
            <label>密码</label>
            <input v-model="form.password" type="password" :placeholder="isLogin ? '请输入密码' : '请输入密码'" required>

            <div v-if="!isLogin" class="password-hints">
              <p class="hint-title">密码要求：</p>
              <p :class="{ 'hint-ok': passwordChecks.length }">• 至少 8 位字符</p>
              <p :class="{ 'hint-ok': passwordChecks.lower }">• 包含小写字母 (a-z)</p>
              <p :class="{ 'hint-ok': passwordChecks.upper }">• 包含大写字母 (A-Z)</p>
              <p :class="{ 'hint-ok': passwordChecks.number }">• 包含数字 (0-9)</p>
              <p :class="{ 'hint-ok': passwordChecks.special }">• 包含特殊符号 (!@#$%...)</p>
            </div>

            <div v-if="!isLogin && form.password" class="password-strength">
              <div class="strength-bar">
                <div class="strength-fill" :class="passwordStrengthClass" :style="{ width: passwordStrengthWidth }"></div>
              </div>
              <span class="strength-text" :class="passwordStrengthClass">{{ passwordStrengthText }}</span>
            </div>
          </div>

          <div class="form-group">
            <label>人机验证</label>
            <div class="captcha-row">
              <span class="captcha-question">{{ captcha.question || '加载中...' }}</span>
              <button type="button" class="refresh-btn" @click="fetchCaptcha" :disabled="captchaLoading">
                {{ captchaLoading ? '...' : '刷新' }}
              </button>
            </div>
            <input v-model="form.captchaAnswer" type="text" placeholder="请输入计算结果" required>
          </div>

          <div v-if="message" class="message" :class="success ? 'success' : 'error'">
            {{ message }}
          </div>

          <button type="submit" class="submit-btn" :disabled="loading">
            {{ loading ? '处理中...' : (isLogin ? '登录' : '注册') }}
          </button>
        </form>

        <div class="switch-mode">
          {{ isLogin ? '还没有账号？' : '已有账号？' }}
          <a href="#" @click.prevent="switchMode">
            {{ isLogin ? '立即注册' : '去登录' }}
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import axios from 'axios'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const isLogin = ref(route.query.mode !== 'register')
const loading = ref(false)
const captchaLoading = ref(false)
const message = ref('')
const success = ref(false)

const form = reactive({
  email: '',
  name: '',
  password: '',
  captchaAnswer: ''
})

const captcha = reactive({
  id: '',
  question: ''
})

const passwordChecks = computed(() => {
  const p = form.password || ''
  return {
    length: p.length >= 8,
    lower: /[a-z]/.test(p),
    upper: /[A-Z]/.test(p),
    number: /[0-9]/.test(p),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(p)
  }
})

const passwordStrength = computed(() => {
  const c = passwordChecks.value
  let score = 0
  if (c.length) score++
  if (c.lower) score++
  if (c.upper) score++
  if (c.number) score++
  if (c.special) score++

  const levels = [
    { text: '非常弱', cls: 'very-weak' },
    { text: '弱', cls: 'weak' },
    { text: '中等', cls: 'medium' },
    { text: '强', cls: 'strong' },
    { text: '非常强', cls: 'very-strong' }
  ]
  return { score, ...levels[Math.min(score, 4)] }
})

const passwordStrengthText = computed(() => passwordStrength.value.text)
const passwordStrengthClass = computed(() => passwordStrength.value.cls)
const passwordStrengthWidth = computed(() => (passwordStrength.value.score / 5 * 100) + '%')

const fetchCaptcha = async () => {
  captchaLoading.value = true
  try {
    const res = await axios.get('/api/auth/captcha')
    captcha.id = res.data.data.id
    captcha.question = res.data.data.question
  } catch (err) {
    message.value = '获取验证码失败'
  } finally {
    captchaLoading.value = false
  }
}

const switchMode = () => {
  isLogin.value = !isLogin.value
  message.value = ''
  fetchCaptcha()
}

const handleSubmit = async () => {
  loading.value = true
  message.value = ''

  try {
    let result
    if (isLogin.value) {
      result = await authStore.login(form.email, form.password, captcha.id, form.captchaAnswer)
    } else {
      result = await authStore.register(form.email, form.name, form.password, captcha.id, form.captchaAnswer)
    }

    message.value = result.message
    success.value = result.success

    if (result.success) {
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } else {
      fetchCaptcha()
    }
  } catch (err) {
    message.value = '操作失败'
    success.value = false
    fetchCaptcha()
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCaptcha()
})
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.bg-gradient {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #0c1426 0%, #1a237e 50%, #0d47a1 100%);
}

.login-container {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 420px;
  padding: 1rem;
}

.login-card {
  background: #fff;
  border-radius: 16px;
  padding: 2.5rem;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}

.card-header {
  text-align: center;
  margin-bottom: 2rem;
}

.logo {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
}

.logo-text {
  font-size: 2.5rem;
  font-weight: bold;
  color: #fff;
}

.card-header h1 {
  font-size: 1.5rem;
  color: #2c3e50;
  margin-bottom: 0.3rem;
}

.card-header p {
  color: #666;
}

.form-group {
  margin-bottom: 1.2rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  color: #555;
  font-weight: 500;
}

input {
  width: 100%;
  padding: 0.9rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

input:focus {
  outline: none;
  border-color: #667eea;
}

.password-hints {
  margin-top: 0.5rem;
  padding: 0.8rem;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 0.85rem;
}

.hint-title {
  font-weight: 600;
  color: #555;
  margin-bottom: 0.3rem;
}

.password-hints p {
  margin: 0.2rem 0;
  color: #999;
  transition: color 0.3s;
}

.password-hints p.hint-ok {
  color: #27ae60;
}

.password-strength {
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.strength-bar {
  flex: 1;
  height: 6px;
  background: #eee;
  border-radius: 3px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  transition: width 0.3s, background 0.3s;
  border-radius: 3px;
}

.strength-fill.very-weak, .strength-fill.weak { background: #e74c3c; }
.strength-fill.medium { background: #f39c12; }
.strength-fill.strong { background: #27ae60; }
.strength-fill.very-strong { background: #2ecc71; }

.strength-text {
  font-size: 0.8rem;
  font-weight: 500;
  min-width: 50px;
}

.strength-text.very-weak, .strength-text.weak { color: #e74c3c; }
.strength-text.medium { color: #f39c12; }
.strength-text.strong { color: #27ae60; }
.strength-text.very-strong { color: #2ecc71; }

.captcha-row {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 0.5rem;
}

.captcha-question {
  background: #f0f7ff;
  padding: 0.7rem 1rem;
  border-radius: 6px;
  font-size: 1.1rem;
  font-weight: bold;
  color: #2c3e50;
  flex: 1;
  text-align: center;
}

.refresh-btn {
  padding: 0.7rem 1rem;
  background: #667eea;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  white-space: nowrap;
}

.refresh-btn:hover:not(:disabled) {
  background: #5a6fd6;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message {
  padding: 0.8rem;
  border-radius: 6px;
  margin-bottom: 1rem;
  text-align: center;
}

.success { background: #d4edda; color: #155724; }
.error { background: #f8d7da; color: #721c24; }

.submit-btn {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 15px 40px rgba(102, 126, 234, 0.4);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.switch-mode {
  text-align: center;
  margin-top: 1.5rem;
  color: #666;
}

.switch-mode a {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}

.switch-mode a:hover {
  text-decoration: underline;
}

@media (max-width: 480px) {
  .login-card {
    padding: 1.5rem;
  }
}
</style>
