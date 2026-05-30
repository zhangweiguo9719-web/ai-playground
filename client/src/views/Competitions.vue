<template>
  <div class="competitions-page">
    <div class="page-header">
      <h1>🎯 大赛辅助</h1>
      <p>兰州理工大学学科竞赛分类认定清单</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="filters">
      <div class="search-box">
        <input v-model="search" type="text" placeholder="搜索竞赛名称或编号..." @input="debounceSearch">
        <span class="search-icon">🔍</span>
      </div>

      <div class="filter-row">
        <div class="filter-group">
          <label>等级筛选</label>
          <div class="level-filters">
            <button
              v-for="level in levels"
              :key="level.value"
              :class="['level-btn', level.class, { active: selectedLevel === level.value }]"
              @click="filterByLevel(level.value)"
            >
              {{ level.label }}
            </button>
          </div>
        </div>

        <div class="filter-group">
          <label>学院筛选</label>
          <select v-model="selectedDepartment" @change="fetchCompetitions">
            <option value="">全部学院</option>
            <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- 竞赛列表 -->
    <div class="competitions-grid">
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>加载中...</p>
      </div>

      <div v-else-if="competitions.length === 0" class="empty">
        <p>暂无匹配的竞赛</p>
      </div>

      <div v-else class="competition-list">
        <div
          v-for="comp in competitions"
          :key="comp.id"
          class="competition-card"
          @click="viewDetail(comp.id)"
        >
          <div class="card-header">
            <span :class="['level-tag', getLevelClass(comp.level)]">{{ comp.level }}</span>
            <span class="code">{{ comp.code }}</span>
          </div>

          <h3 class="card-title">{{ comp.name }}</h3>

          <div class="card-footer">
            <span class="department">{{ comp.department || '未知学院' }}</span>
            <button
              v-if="isLoggedIn"
              class="favorite-btn"
              :class="{ favorited: isFavorited(comp.id) }"
              @click.stop="toggleFavorite(comp)"
            >
              {{ isFavorited(comp.id) ? '⭐' : '☆' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="pagination.pages > 1" class="pagination">
      <button
        :disabled="pagination.page === 1"
        @click="changePage(pagination.page - 1)"
      >
        上一页
      </button>
      <span class="page-info">{{ pagination.page }} / {{ pagination.pages }}</span>
      <button
        :disabled="pagination.page === pagination.pages"
        @click="changePage(pagination.page + 1)"
      >
        下一页
      </button>
    </div>

    <!-- 竞赛详情弹窗 -->
    <div v-if="showDetail" class="modal-overlay" @click.self="showDetail = false">
      <div class="modal-content">
        <button class="close-btn" @click="showDetail = false">&times;</button>

        <div class="detail-header">
          <span :class="['level-tag', getLevelClass(selectedCompetition.level)]">
            {{ selectedCompetition.level }}
          </span>
          <span class="code">{{ selectedCompetition.code }}</span>
        </div>

        <h2>{{ selectedCompetition.name }}</h2>

        <div class="detail-info">
          <div class="info-item">
            <span class="label">牵头学院：</span>
            <span class="value">{{ selectedCompetition.department || '未知' }}</span>
          </div>
          <div class="info-item" v-if="selectedCompetition.url">
            <span class="label">官方网站：</span>
            <a :href="selectedCompetition.url" target="_blank" class="value link">
              {{ selectedCompetition.url }}
            </a>
          </div>
          <div class="info-item" v-if="selectedCompetition.urlStatus">
            <span class="label">链接状态：</span>
            <span :class="['value', selectedCompetition.urlStatus === '待验证' ? 'pending' : 'verified']">
              {{ selectedCompetition.urlStatus }}
            </span>
          </div>
        </div>

        <div class="detail-section" v-if="selectedCompetition.solution">
          <h3>📋 应对方案</h3>
          <p>{{ selectedCompetition.solution }}</p>
        </div>

        <div class="detail-section" v-if="selectedCompetition.tips">
          <h3>💡 备赛建议</h3>
          <p>{{ selectedCompetition.tips }}</p>
        </div>

        <div class="detail-actions">
          <button
            v-if="isLoggedIn"
            class="btn btn-favorite"
            @click="toggleFavorite(selectedCompetition)"
          >
            {{ isFavorited(selectedCompetition.id) ? '⭐ 取消收藏' : '☆ 收藏' }}
          </button>
          <a
            v-if="selectedCompetition.url"
            :href="selectedCompetition.url"
            target="_blank"
            class="btn btn-visit"
          >
            访问官网 →
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
import axios from 'axios'

const authStore = useAuthStore()
const isLoggedIn = computed(() => authStore.isLoggedIn)

const competitions = ref([])
const favorites = ref([])
const loading = ref(true)
const search = ref('')
const selectedLevel = ref('')
const selectedDepartment = ref('')
const showDetail = ref(false)
const selectedCompetition = ref({})
const pagination = ref({ page: 1, pages: 1, total: 0 })

const levels = [
  { value: '', label: '全部', class: 'all' },
  { value: 'A1', label: 'A1', class: 'a1' },
  { value: 'A2', label: 'A2', class: 'a2' },
  { value: 'B1', label: 'B1', class: 'b1' },
  { value: 'B2', label: 'B2', class: 'b2' },
  { value: 'C1', label: 'C1', class: 'c1' },
  { value: 'C2', label: 'C2', class: 'c2' }
]

const departments = [
  '计算机与人工智能学院',
  '自动化与电气工程学院',
  '经济管理学院',
  '机电工程学院',
  '土木与水利工程学院',
  '材料科学与工程学院',
  '石油化工学院',
  '建筑与艺术设计学院',
  '理学院',
  '外国语学院',
  '研究生院',
  '创新创业学院'
]

const getLevelClass = (level) => {
  const classes = {
    'A1': 'level-a1', 'A2': 'level-a2',
    'B1': 'level-b1', 'B2': 'level-b2',
    'C1': 'level-c1', 'C2': 'level-c2'
  }
  return classes[level] || 'level-default'
}

const isFavorited = (id) => {
  return favorites.value.some(f => f.id === id)
}

let searchTimeout = null
const debounceSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.value.page = 1
    fetchCompetitions()
  }, 300)
}

const filterByLevel = (level) => {
  selectedLevel.value = level
  pagination.value.page = 1
  fetchCompetitions()
}

const changePage = (page) => {
  pagination.value.page = page
  fetchCompetitions()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const fetchCompetitions = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      limit: 20
    }
    if (search.value) params.search = search.value
    if (selectedLevel.value) params.level = selectedLevel.value
    if (selectedDepartment.value) params.department = selectedDepartment.value

    const res = await axios.get('/api/competitions', { params })
    competitions.value = res.data.data.competitions
    pagination.value = res.data.data.pagination
  } catch (err) {
    console.error('获取竞赛列表失败:', err)
  } finally {
    loading.value = false
  }
}

const fetchFavorites = async () => {
  if (!isLoggedIn.value) return
  try {
    const res = await axios.get('/api/competitions/user/favorites')
    favorites.value = res.data.data
  } catch (err) {
    console.error('获取收藏列表失败:', err)
  }
}

const toggleFavorite = async (comp) => {
  if (!isLoggedIn.value) return
  try {
    const res = await axios.post(`/api/competitions/${comp.id}/favorite`)
    if (res.data.data.favorited) {
      favorites.value.push(comp)
    } else {
      favorites.value = favorites.value.filter(f => f.id !== comp.id)
    }
  } catch (err) {
    console.error('操作失败:', err)
  }
}

const viewDetail = (id) => {
  router.push(`/competitions/${id}`)
}

onMounted(() => {
  fetchCompetitions()
  fetchFavorites()
})
</script>

<style scoped>
.competitions-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2rem;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.page-header p {
  color: #666;
}

.filters {
  background: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.search-box {
  position: relative;
  margin-bottom: 1rem;
}

.search-box input {
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.search-box input:focus {
  outline: none;
  border-color: #667eea;
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.2rem;
}

.filter-row {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.filter-group {
  flex: 1;
  min-width: 200px;
}

.filter-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #555;
}

.filter-group select {
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  background: #fff;
  cursor: pointer;
}

.level-filters {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.level-btn {
  padding: 0.5rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
}

.level-btn:hover {
  border-color: #667eea;
}

.level-btn.active {
  background: #667eea;
  border-color: #667eea;
  color: #fff;
}

.level-btn.a1.active { background: #e74c3c; border-color: #e74c3c; }
.level-btn.a2.active { background: #e67e22; border-color: #e67e22; }
.level-btn.b1.active { background: #3498db; border-color: #3498db; }
.level-btn.b2.active { background: #9b59b6; border-color: #9b59b6; }
.level-btn.c1.active { background: #27ae60; border-color: #27ae60; }
.level-btn.c2.active { background: #95a5a6; border-color: #95a5a6; }

.competitions-grid {
  min-height: 400px;
}

.loading, .empty {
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

.competition-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.competition-card {
  background: #fff;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.competition-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
  border-color: #667eea;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.level-tag {
  padding: 0.3rem 0.8rem;
  border-radius: 4px;
  font-size: 0.85rem;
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

.card-title {
  font-size: 1.1rem;
  color: #2c3e50;
  margin-bottom: 1rem;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.department {
  color: #666;
  font-size: 0.9rem;
}

.favorite-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  transition: transform 0.3s;
}

.favorite-btn:hover {
  transform: scale(1.2);
}

.favorite-btn.favorited {
  animation: bounce 0.3s;
}

@keyframes bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.3); }
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
  padding: 1rem;
}

.pagination button {
  padding: 0.6rem 1.2rem;
  border: 2px solid #667eea;
  border-radius: 6px;
  background: #fff;
  color: #667eea;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
}

.pagination button:hover:not(:disabled) {
  background: #667eea;
  color: #fff;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #666;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: #fff;
  border-radius: 16px;
  padding: 2rem;
  max-width: 600px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  font-size: 2rem;
  cursor: pointer;
  color: #999;
  line-height: 1;
}

.close-btn:hover {
  color: #333;
}

.detail-header {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
}

.modal-content h2 {
  font-size: 1.5rem;
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.detail-info {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.info-item {
  display: flex;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e0e0e0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item .label {
  color: #666;
  min-width: 100px;
}

.info-item .value {
  color: #333;
}

.info-item .link {
  color: #3498db;
  text-decoration: none;
}

.info-item .link:hover {
  text-decoration: underline;
}

.info-item .pending {
  color: #e67e22;
}

.info-item .verified {
  color: #27ae60;
}

.detail-section {
  margin-bottom: 1.5rem;
}

.detail-section h3 {
  font-size: 1.1rem;
  color: #2c3e50;
  margin-bottom: 0.8rem;
}

.detail-section p {
  color: #555;
  line-height: 1.6;
}

.detail-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.btn {
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  border: none;
  transition: all 0.3s;
}

.btn-favorite {
  background: #f0f0f0;
  color: #333;
}

.btn-favorite:hover {
  background: #e0e0e0;
}

.btn-visit {
  background: #3498db;
  color: #fff;
}

.btn-visit:hover {
  background: #2980b9;
}

@media (max-width: 768px) {
  .competition-list {
    grid-template-columns: 1fr;
  }

  .filter-row {
    flex-direction: column;
  }

  .modal-content {
    padding: 1.5rem;
  }

  .detail-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
    text-align: center;
  }
}
</style>
