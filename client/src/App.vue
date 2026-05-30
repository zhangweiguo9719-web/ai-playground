<template>
  <div id="app">
    <nav v-if="authStore.isLoggedIn" class="navbar">
      <div class="container">
        <router-link to="/dashboard" class="logo">
          <span class="logo-icon">玮</span>
          小玮帮帮中心
        </router-link>
        <div class="nav-links">
          <router-link to="/dashboard">首页</router-link>
          <router-link to="/competitions">大赛辅助</router-link>
          <router-link to="/about">关于</router-link>
          <template v-if="authStore.isAdmin">
            <router-link to="/admin" class="admin-link">管理后台</router-link>
          </template>
          <div class="user-menu">
            <span class="user-name">{{ authStore.user?.name || authStore.user?.email }}</span>
            <button @click="handleLogout" class="logout-btn">退出</button>
          </div>
        </div>
      </div>
    </nav>
    <main>
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'

const router = useRouter()
const authStore = useAuthStore()

onMounted(() => {
  if (authStore.token) {
    authStore.fetchUser()
  }
})

const handleLogout = () => {
  authStore.logout()
  router.push('/')
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  line-height: 1.6;
  color: #333;
  background: #f5f7fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}
</style>

<style scoped>
.navbar {
  background: #fff;
  padding: 0.8rem 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #2c3e50;
  font-size: 1.2rem;
  font-weight: bold;
  text-decoration: none;
}

.logo-icon {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.2rem;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.nav-links a {
  color: #555;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  color: #667eea;
}

.admin-link {
  color: #e74c3c !important;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-left: 1rem;
  padding-left: 1rem;
  border-left: 1px solid #e0e0e0;
}

.user-name {
  color: #666;
  font-size: 0.9rem;
}

.logout-btn {
  padding: 0.4rem 0.8rem;
  background: #f0f0f0;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: background 0.3s;
}

.logout-btn:hover {
  background: #e0e0e0;
}

@media (max-width: 768px) {
  .nav-links {
    gap: 0.8rem;
  }

  .nav-links a {
    font-size: 0.9rem;
  }

  .user-menu {
    margin-left: 0.5rem;
    padding-left: 0.5rem;
  }
}
</style>
