<template>
  <div class="beijing-time">
    <span class="time-icon">🕐</span>
    <span class="time-text">{{ timeString }}</span>
    <span class="date-text">{{ dateString }}</span>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const timeString = ref('')
const dateString = ref('')
let timer = null

const updateTime = () => {
  const now = new Date()
  // 转换为北京时间 (UTC+8)
  const beijingTime = new Date(now.getTime() + (8 * 60 * 60 * 1000) + (now.getTimezoneOffset() * 60 * 1000))

  const hours = beijingTime.getHours().toString().padStart(2, '0')
  const minutes = beijingTime.getMinutes().toString().padStart(2, '0')
  const seconds = beijingTime.getSeconds().toString().padStart(2, '0')

  timeString.value = `${hours}:${minutes}:${seconds}`

  const year = beijingTime.getFullYear()
  const month = (beijingTime.getMonth() + 1).toString().padStart(2, '0')
  const day = beijingTime.getDate().toString().padStart(2, '0')
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']
  const weekDay = weekDays[beijingTime.getDay()]

  dateString.value = `${year}/${month}/${day} 星期${weekDay}`
}

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.beijing-time {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  backdrop-filter: blur(10px);
}

.time-icon {
  font-size: 1.2rem;
}

.time-text {
  font-size: 1.1rem;
  font-weight: 600;
  color: #fff;
  font-variant-numeric: tabular-nums;
}

.date-text {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.8);
}

@media (max-width: 600px) {
  .beijing-time {
    padding: 0.4rem 0.8rem;
  }

  .time-text {
    font-size: 1rem;
  }

  .date-text {
    font-size: 0.8rem;
  }
}
</style>
