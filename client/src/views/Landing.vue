<template>
  <div class="landing">
    <div class="landing-bg">
      <div class="bg-overlay"></div>
      <div class="particles">
        <div v-for="i in 50" :key="i" class="particle" :style="getRandomStyle()"></div>
      </div>
    </div>

    <div class="landing-content">
      <div class="brand">
        <div class="logo-icon">
          <span class="logo-text">玮</span>
        </div>
        <h1>小玮帮帮中心</h1>
        <p class="tagline">大学生竞赛导航 · 经验分享 · 成长陪伴</p>
      </div>

      <div class="features">
        <div class="feature-item">
          <span class="feature-icon">🎯</span>
          <span>赛事信息</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">📚</span>
          <span>备赛指南</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">💡</span>
          <span>经验分享</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">🤝</span>
          <span>组队交流</span>
        </div>
      </div>

      <div class="cta-buttons">
        <router-link to="/login" class="btn btn-primary">立即登录</router-link>
        <router-link to="/login?mode=register" class="btn btn-secondary">注册账号</router-link>
      </div>

      <div class="footer-info">
        <p>兰州理工大学竞赛辅助平台</p>
      </div>
    </div>
  </div>
</template>

<script setup>
const getRandomStyle = () => {
  const size = Math.random() * 6 + 2
  return {
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    width: size + 'px',
    height: size + 'px',
    animationDelay: Math.random() * 5 + 's',
    animationDuration: (Math.random() * 10 + 10) + 's'
  }
}
</script>

<style scoped>
.landing {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #0c1426 0%, #1a237e 50%, #0d47a1 100%);
}

.landing-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.bg-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.3) 100%);
}

.particles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.particle {
  position: absolute;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  animation: float linear infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) translateX(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100vh) translateX(50px);
    opacity: 0;
  }
}

.landing-content {
  position: relative;
  z-index: 10;
  text-align: center;
  padding: 2rem;
  max-width: 600px;
}

.brand {
  margin-bottom: 3rem;
}

.logo-icon {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  box-shadow: 0 20px 60px rgba(102, 126, 234, 0.4);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.logo-text {
  font-size: 3rem;
  font-weight: bold;
  color: #fff;
}

.brand h1 {
  font-size: 2.5rem;
  color: #fff;
  margin-bottom: 0.5rem;
  text-shadow: 0 2px 10px rgba(0,0,0,0.3);
}

.tagline {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
}

.features {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-bottom: 3rem;
  flex-wrap: wrap;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255, 255, 255, 0.9);
}

.feature-icon {
  font-size: 2rem;
}

.cta-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 3rem;
}

.btn {
  padding: 1rem 2.5rem;
  border-radius: 50px;
  font-size: 1.1rem;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s;
  cursor: pointer;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.btn-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 40px rgba(102, 126, 234, 0.5);
}

.btn-secondary {
  background: transparent;
  color: #fff;
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: #fff;
}

.footer-info {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
}

@media (max-width: 600px) {
  .brand h1 {
    font-size: 1.8rem;
  }

  .features {
    gap: 1rem;
  }

  .cta-buttons {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>
