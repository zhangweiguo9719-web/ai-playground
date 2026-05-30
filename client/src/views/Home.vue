<template>
  <div class="dashboard">
    <div class="welcome-section">
      <div class="welcome-content">
        <h1>👋 欢迎回来，{{ authStore.user?.name || '同学' }}</h1>
        <p>这里是你的竞赛助手小玮</p>
      </div>
      <BeijingTime />
    </div>

    <!-- 平台数据 - 紧凑版 -->
    <div class="stats-compact">
      <div class="stat-item">
        <span class="stat-icon">🏆</span>
        <AnimatedCounter :target="stats.competitions" class="stat-value" />
        <span class="stat-label">竞赛</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-icon">👥</span>
        <AnimatedCounter :target="stats.users" class="stat-value" />
        <span class="stat-label">用户</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-icon">⭐</span>
        <AnimatedCounter :target="stats.favorites" class="stat-value" />
        <span class="stat-label">收藏</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-icon">📖</span>
        <AnimatedCounter :target="stats.experiences" class="stat-value" />
        <span class="stat-label">分享</span>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div class="quick-actions">
      <router-link to="/competitions" class="action-card primary">
        <span class="action-icon">🎯</span>
        <span class="action-title">大赛辅助</span>
        <span class="action-desc">查看竞赛清单、备赛指南</span>
        <span class="action-badge">155+ 竞赛</span>
      </router-link>

      <div class="action-card coming-soon">
        <span class="action-icon">📚</span>
        <span class="action-title">经验分享</span>
        <span class="action-desc">学习学长学姐的经验</span>
        <span class="coming-badge">即将上线</span>
      </div>

      <div class="action-card coming-soon">
        <span class="action-icon">💡</span>
        <span class="action-title">项目展示</span>
        <span class="action-desc">优秀项目作品展示</span>
        <span class="coming-badge">即将上线</span>
      </div>

      <div class="action-card coming-soon">
        <span class="action-icon">🤝</span>
        <span class="action-title">组队交流</span>
        <span class="action-desc">寻找志同道合的队友</span>
        <span class="coming-badge">即将上线</span>
      </div>
    </div>

    <!-- 近期赛事 -->
    <div class="recent-section">
      <h2>📅 近期赛事</h2>
      <div class="recent-competitions">
        <div
          v-for="comp in upcomingCompetitions"
          :key="comp.id"
          class="recent-card"
          @click="$router.push(`/competitions/${comp.id}`)"
        >
          <div class="recent-left">
            <span :class="['level-tag', 'level-' + comp.level.toLowerCase()]">{{ comp.level }}</span>
            <div class="recent-info">
              <span class="comp-name">{{ comp.name }}</span>
              <span class="comp-dept">{{ comp.department }}</span>
            </div>
          </div>
          <div class="recent-right">
            <span v-if="comp.deadline" class="deadline" :class="{ urgent: isUrgent(comp.deadline) }">
              {{ formatDeadline(comp.deadline) }}
            </span>
            <span v-if="comp.recommendLevel" class="recommend-tag">{{ comp.recommendLevel }}</span>
          </div>
        </div>
      </div>
      <router-link to="/competitions" class="view-all">查看全部竞赛 →</router-link>
    </div>

    <div class="tips-section">
      <h2>💡 小玮说</h2>
      <div class="tips-card">
        <p>比赛不在多，而在精。选择1-2个适合自己的比赛，认真准备，比参加一堆比赛更有价值。</p>
        <p class="tips-author">—— 小玮</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import axios from 'axios'
import AnimatedCounter from '../components/AnimatedCounter.vue'
import BeijingTime from '../components/BeijingTime.vue'

const authStore = useAuthStore()

const stats = ref({
  competitions: 155,
  users: 0,
  favorites: 0,
  experiences: 0
})

const upcomingCompetitions = ref([])

const isUrgent = (deadline) => {
  const diff = new Date(deadline) - new Date()
  return diff < 30 * 24 * 60 * 60 * 1000 // 30天内
}

const formatDeadline = (deadline) => {
  const diff = new Date(deadline) - new Date()
  const days = Math.ceil(diff / (24 * 60 * 60 * 1000))
  if (days < 0) return '已截止'
  if (days === 0) return '今天截止'
  if (days <= 7) return `还剩${days}天`
  if (days <= 30) return `还剩${Math.ceil(days/7)}周`
  return `还剩${Math.ceil(days/30)}个月`
}

onMounted(async () => {
  try {
    const [compRes, userRes] = await Promise.all([
      axios.get('/api/competitions?limit=1'),
      axios.get('/api/users')
    ])

    stats.value.competitions = compRes.data.data.pagination.total
    stats.value.users = userRes.data.data?.length || 0

    // 获取近期赛事（有deadline的，按截止时间排序）
    const recentRes = await axios.get('/api/competitions?limit=8')
    upcomingCompetitions.value = recentRes.data.data.competitions
      .filter(c => c.deadline)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 6)

    // 如果没有deadline数据，显示A1和A2赛事
    if (upcomingCompetitions.value.length === 0) {
      const hotRes = await axios.get('/api/competitions?level=A1&limit=3')
      const hotRes2 = await axios.get('/api/competitions?level=A2&limit=3')
      upcomingCompetitions.value = [...hotRes.data.data.competitions, ...hotRes2.data.data.competitions].slice(0, 6)
    }
  } catch (err) {
    console.error('获取数据失败:', err)
  }
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.welcome-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 2rem;
  color: #fff;
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.welcome-content h1 {
  font-size: 1.8rem;
  margin-bottom: 0.3rem;
}

.welcome-content p {
  opacity: 0.9;
}

/* 紧凑版统计数据 */
.stats-compact {
  background: #fff;
  border-radius: 12px;
  padding: 1rem 2rem;
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.stat-icon {
  font-size: 1.2rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #667eea;
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
}

.stat-divider {
  width: 1px;
  height: 30px;
  background: #e0e0e0;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.action-card {
  background: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  text-decoration: none;
  color: inherit;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  transition: all 0.3s;
  position: relative;
  overflow: hidden;
}

.action-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
}

.action-card.primary {
  border: 2px solid #667eea;
}

.action-card.coming-soon {
  opacity: 0.7;
  cursor: default;
}

.action-card.coming-soon:hover {
  transform: none;
}

.action-icon {
  font-size: 2.5rem;
  display: block;
  margin-bottom: 1rem;
}

.action-title {
  display: block;
  font-size: 1.2rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.3rem;
}

.action-desc {
  display: block;
  color: #666;
  font-size: 0.9rem;
}

.action-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: #667eea;
  color: #fff;
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.coming-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: #f0f0f0;
  color: #999;
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  font-size: 0.75rem;
}

.recent-section {
  margin-bottom: 2rem;
}

.recent-section h2 {
  font-size: 1.3rem;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.recent-competitions {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.recent-card {
  background: #fff;
  border-radius: 8px;
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.recent-card:hover {
  transform: translateX(5px);
  box-shadow: 0 5px 20px rgba(0,0,0,0.1);
}

.recent-left {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.level-tag {
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #fff;
  min-width: 35px;
  text-align: center;
}

.level-a1 { background: #e74c3c; }
.level-a2 { background: #e67e22; }
.level-b1 { background: #3498db; }

.recent-info {
  display: flex;
  flex-direction: column;
}

.comp-name {
  color: #2c3e50;
  font-weight: 500;
}

.comp-dept {
  color: #999;
  font-size: 0.85rem;
}

.recent-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.deadline {
  padding: 0.3rem 0.8rem;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 500;
  background: #e8f5e9;
  color: #2e7d32;
}

.deadline.urgent {
  background: #ffebee;
  color: #c62828;
}

.recommend-tag {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #fff;
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.view-all {
  display: block;
  text-align: center;
  margin-top: 1rem;
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}

.view-all:hover {
  text-decoration: underline;
}

.tips-section h2 {
  font-size: 1.3rem;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.tips-card {
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  border-radius: 12px;
  padding: 1.5rem 2rem;
}

.tips-card p {
  font-size: 1.1rem;
  color: #5d4037;
  line-height: 1.8;
  font-style: italic;
}

.tips-author {
  text-align: right;
  margin-top: 1rem;
  font-weight: 600;
}

@media (max-width: 768px) {
  .welcome-section {
    flex-direction: column;
    text-align: center;
  }

  .welcome-content h1 {
    font-size: 1.4rem;
  }

  .quick-actions {
    grid-template-columns: 1fr;
  }

  .stats-compact {
    flex-wrap: wrap;
    gap: 1rem;
  }

  .stat-divider {
    display: none;
  }

  .recent-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.8rem;
  }

  .recent-right {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
