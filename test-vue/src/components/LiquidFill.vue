<script setup lang="ts">
import * as echarts from 'echarts'
import 'echarts-liquidfill'
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'

// 传入数据
const props = defineProps<{
  value: number   // 0~1
  title?: string
}>()

const el = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

function render() {
  if (!chart) return
  const v = Math.max(0, Math.min(1, props.value))

  const option = {
    title: props.title
      ? { text: props.title, left: 'center', top: 0, textStyle: { fontSize: 14 } }
      : undefined,
    series: [{
      type: 'liquidFill',
      radius: '80%',
      center: ['50%', '58%'],
      data: [v, Math.max(0, v - 0.05), Math.max(0, v - 0.1)],
      label: {
        formatter: (v * 100).toFixed(1) + '%',
        fontSize: 22
      },
      outline: { show: true, borderDistance: 2 }
    }]
  }

  chart.setOption(option as any, true)
}

function onResize() {
  chart?.resize()
}

onMounted(() => {
  if (!el.value) return
  chart = echarts.init(el.value)
  render()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  chart?.dispose()
  chart = null
})

watch(() => props.value, render)
watch(() => props.title, render)
</script>

<template>
  <div ref="el" style="width: 100%; height: 130px;"></div>
</template>