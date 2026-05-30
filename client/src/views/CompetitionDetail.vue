<template>
  <div class="detail-page" v-if="competition">
    <div class="detail-header">
      <router-link to="/competitions" class="back-link">← 返回列表</router-link>

      <div class="header-content">
        <div class="header-left">
          <span :class="['level-tag', 'level-' + competition.level.toLowerCase()]">
            {{ competition.level }}
          </span>
          <span class="code">{{ competition.code }}</span>
        </div>
        <div class="header-right">
          <button
            v-if="isLoggedIn"
            class="favorite-btn"
            :class="{ favorited: isFavorited }"
            @click="toggleFavorite"
          >
            {{ isFavorited ? '⭐ 已收藏' : '☆ 收藏' }}
          </button>
        </div>
      </div>

      <h1>{{ competition.name }}</h1>

      <div class="meta-info">
        <span v-if="competition.edition" class="meta-item">
          <span class="meta-icon">📅</span> {{ competition.edition }}
        </span>
        <span v-if="competition.department" class="meta-item">
          <span class="meta-icon">🏫</span> {{ competition.department }}
        </span>
        <span v-if="competition.difficulty" class="meta-item">
          <span class="meta-icon">📊</span> 难度：{{ '★'.repeat(competition.difficulty) }}{{ '☆'.repeat(5 - competition.difficulty) }}
        </span>
        <span v-if="competition.recommendLevel" class="meta-item recommend">
          <span class="meta-icon">💡</span> {{ competition.recommendLevel }}
        </span>
      </div>
    </div>

    <!-- 最新通知 -->
    <div v-if="competition.noticeUrl" class="notice-section">
      <div class="notice-card">
        <span class="notice-icon">📢</span>
        <div class="notice-content">
          <span class="notice-title">{{ competition.noticeTitle || '最新通知' }}</span>
          <a :href="competition.noticeUrl" target="_blank" class="notice-link">
            查看公告 →
          </a>
        </div>
      </div>
    </div>

    <!-- 时间线 -->
    <div v-if="competition.timeline" class="section">
      <h2>⏰ 时间安排</h2>
      <div class="timeline-content">
        <p>{{ competition.timeline }}</p>
      </div>
    </div>

    <!-- 奖品信息 -->
    <div v-if="competition.awardInfo" class="section">
      <h2>🎁 奖品信息</h2>
      <div class="award-content">
        <p>{{ competition.awardInfo }}</p>
      </div>
    </div>

    <!-- 获奖好处 -->
    <div v-if="competition.benefit" class="section">
      <h2>🌟 获奖好处</h2>
      <div class="benefit-content">
        <p>{{ competition.benefit }}</p>
      </div>
    </div>

    <!-- 小玮贴士 -->
    <div v-if="competition.tips" class="section tips-section">
      <h2>💡 小玮贴士</h2>
      <div class="tips-card">
        <div class="tips-avatar">玮</div>
        <div class="tips-content">
          <p>{{ competition.tips }}</p>
          <span class="tips-author">—— 小玮（去年校级特等奖、省级二等奖获得者）</span>
        </div>
      </div>
    </div>

    <!-- 经验分享 -->
    <div v-if="competition.experience" class="section">
      <h2>📚 经验分享</h2>
      <div class="experience-content">
        <p>{{ competition.experience }}</p>
      </div>
    </div>

    <!-- 官方信息 -->
    <div class="section">
      <h2>🔗 官方信息</h2>
      <div class="official-info">
        <div v-if="competition.url" class="info-row">
          <span class="info-label">官方网站：</span>
          <a :href="competition.url" target="_blank" class="info-value link">
            {{ competition.url }}
          </a>
        </div>
        <div v-if="competition.urlStatus" class="info-row">
          <span class="info-label">链接状态：</span>
          <span :class="['info-value', competition.urlStatus === '待验证' ? 'pending' : 'verified']">
            {{ competition.urlStatus }}
          </span>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-buttons">
      <a
        v-if="competition.url"
        :href="competition.url"
        target="_blank"
        class="btn btn-primary"
      >
        访问官网 →
      </a>
    </div>
  </div>

  <div v-else class="loading">
    <div class="spinner"></div>
    <p>加载中...</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import axios from 'axios'

const route = useRoute()
const authStore = useAuthStore()
const isLoggedIn = computed(() => authStore.isLoggedIn)

const competition = ref(null)
const isFavorited = ref(false)

const fetchCompetition = async () => {
  try {
    const res = await axios.get(`/api/competitions/${route.params.id}`)
    competition.value = res.data.data

    // 检查是否已收藏
    if (isLoggedIn.value && competition.value.favorites) {
      isFavorited.value = competition.value.favorites.some(f => f.userId === authStore.user?.id)
    }
  } catch (err) {
    console.error('获取竞赛详情失败:', err)
  }
}

const toggleFavorite = async () => {
  if (!isLoggedIn.value) return
  try {
    const res = await axios.post(`/api/competitions/${competition.value.id}/favorite`)
    isFavorited.value = res.data.data.favorited
  } catch (err) {
    console.error('操作失败:', err)
  }
}

onMounted(() => {
  fetchCompetition()
})
</script>

<style scoped>
.detail-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.detail-header {
  background: #fff;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.back-link {
  display: inline-block;
  color: #667eea;
  text-decoration: none;
  margin-bottom: 1rem;
  font-weight: 500;
}

.back-link:hover {
  text-decoration: underline;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.level-tag {
  padding: 0.4rem 1rem;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
}

.level-a1 { background: #e74c3c; }
.level-a2 { background: #e67e22; }
.level-b1 { background: #3498db; }
.level-b2 { background: #9b59b6; }
.level-c1 { background: #27ae60; }
.level-c2 { background: #95a5a6; }

.code {
  color: #999;
  font-size: 0.9rem;
}

.favorite-btn {
  padding: 0.6rem 1.2rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
}

.favorite-btn:hover {
  border-color: #667eea;
}

.favorite-btn.favorited {
  background: #fff3cd;
  border-color: #ffc107;
}

.detail-header h1 {
  font-size: 1.8rem;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.meta-info {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  color: #666;
  font-size: 0.95rem;
}

.meta-item.recommend {
  color: #e74c3c;
  font-weight: 600;
}

.notice-section {
  margin-bottom: 1.5rem;
}

.notice-card {
  background: linear-gradient(135deg, #fff3cd 0%, #ffeeba 100%);
  border-radius: 12px;
  padding: 1.2rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.notice-icon {
  font-size: 2rem;
}

.notice-content {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.notice-title {
  font-weight: 600;
  color: #856404;
}

.notice-link {
  color: #0066cc;
  text-decoration: none;
  font-weight: 500;
}

.notice-link:hover {
  text-decoration: underline;
}

.section {
  background: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.section h2 {
  font-size: 1.2rem;
  color: #2c3e50;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #f0f0f0;
}

.timeline-content,
.award-content,
.benefit-content,
.experience-content {
  color: #555;
  line-height: 1.8;
}

.tips-section .tips-card {
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  gap: 1rem;
}

.tips-avatar {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.5rem;
  font-weight: bold;
  flex-shrink: 0;
}

.tips-content {
  flex: 1;
}

.tips-content p {
  color: #5d4037;
  line-height: 1.8;
  font-style: italic;
  margin-bottom: 0.8rem;
}

.tips-author {
  display: block;
  text-align: right;
  color: #8d6e63;
  font-size: 0.9rem;
  font-weight: 600;
}

.official-info {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
}

.info-row {
  display: flex;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e0e0e0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  color: #666;
  min-width: 100px;
}

.info-value {
  color: #333;
}

.info-value.link {
  color: #3498db;
  text-decoration: none;
}

.info-value.link:hover {
  text-decoration: underline;
}

.info-value.pending {
  color: #e67e22;
}

.info-value.verified {
  color: #27ae60;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.btn {
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  text-decoration: none;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
}

.btn-secondary {
  background: #f0f0f0;
  color: #333;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.loading {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .detail-header h1 {
    font-size: 1.4rem;
  }

  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .notice-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .action-buttons {
    flex-direction: column;
  }

  .btn {
    width: 100%;
    text-align: center;
  }
}
</style>
