<template>
  <span class="counter">{{ displayValue }}</span>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'

const props = defineProps({
  target: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    default: 2000
  }
})

const displayValue = ref(0)

const animate = (start, end, duration) => {
  const startTime = performance.now()
  const update = (currentTime) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)

    // 缓动函数 - 先快后慢
    const easeOutQuart = 1 - Math.pow(1 - progress, 4)
    displayValue.value = Math.floor(start + (end - start) * easeOutQuart)

    if (progress < 1) {
      requestAnimationFrame(update)
    } else {
      displayValue.value = end
    }
  }
  requestAnimationFrame(update)
}

onMounted(() => {
  animate(0, props.target, props.duration)
})

watch(() => props.target, (newVal, oldVal) => {
  animate(oldVal || 0, newVal, props.duration)
})
</script>

<style scoped>
.counter {
  font-variant-numeric: tabular-nums;
}
</style>
