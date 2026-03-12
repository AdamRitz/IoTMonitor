<template>
  <div class="map-page">
    <div ref="chartRef" class="map-container"></div>
    <div v-if="loading" class="status">地图加载中...</div>
    <div v-if="error" class="status error">{{ error }}</div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as echarts from 'echarts'

type AttackNode = {
  name: string
  value: [number, number]
}

type AttackLine = {
  fromName: string
  toName: string
  coords: [[number, number], [number, number]]
}

const chartRef = ref<HTMLDivElement | null>(null)
const loading = ref(true)
const error = ref('')

let chart: echarts.ECharts | null = null
let resizeHandler: (() => void) | null = null

const target: AttackNode = {
  name: '目标主机',
  value: [112.938814, 28.228209]
}

const attackSources: AttackNode[] = [
  { name: 'Los Angeles', value: [-118.2437, 34.0522] },
  { name: 'New York', value: [-74.006, 40.7128] },
  { name: 'London', value: [-0.1276, 51.5072] },
  { name: 'Paris', value: [2.3522, 48.8566] },
  { name: 'Moscow', value: [37.6173, 55.7558] },
  { name: 'Tokyo', value: [139.6917, 35.6895] },
  { name: 'Singapore', value: [103.8198, 1.3521] },
  { name: 'Sydney', value: [151.2093, -33.8688] }
]

function buildAttackLines(
  sources: AttackNode[],
  dest: AttackNode
): AttackLine[] {
  return sources.map((item) => ({
    fromName: item.name,
    toName: dest.name,
    coords: [item.value, dest.value]
  }))
}

async function initChart() {
  if (!chartRef.value) return

  const res = await fetch('/World.json')
  if (!res.ok) {
    throw new Error('World.json 加载失败，请确认文件已放到 public/World.json')
  }

  const worldGeoJson = await res.json()
  echarts.registerMap('world', worldGeoJson)

  chart = echarts.init(chartRef.value)

  const attackLines = buildAttackLines(attackSources, target)

  const option: echarts.EChartsOption = {
    backgroundColor: '#07111f',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(6, 18, 38, 0.92)',
      borderColor: 'rgba(61, 231, 255, 0.35)',
      borderWidth: 1,
      textStyle: {
        color: '#dff7ff'
      },
      formatter(params: any) {
        if (params.seriesType === 'lines') {
          return `${params.data.fromName} → ${params.data.toName}`
        }
        return params.name || ''
      }
    },
    geo: {
      map: 'world',
      roam: true,
      zoom: 1.15,
      center: [15, 15],
      itemStyle: {
        areaColor: '#12233d',
        borderColor: '#d7d08a',
        borderWidth: 0.9
      },
      emphasis: {
        itemStyle: {
          areaColor: '#1a3253',
          borderColor: '#fff1a8',
          borderWidth: 1.1
        },
        label: {
          color: '#ffffff'
        }
      },
      label: {
        show: false
      }
    },
    series: [
      {
        name: '攻击线路底线',
        type: 'lines',
        coordinateSystem: 'geo',
        zlevel: 1,
        effect: {
          show: false
        },
        lineStyle: {
          color: '#2de2ff',
          width: 1.5,
          opacity: 0.38,
          curveness: 0.22
        },
        data: attackLines
      },
      {
        name: '攻击线路动画',
        type: 'lines',
        coordinateSystem: 'geo',
        zlevel: 2,
        effect: {
          show: true,
          period: 4,
          trailLength: 0.18,
          symbol: 'arrow',
          symbolSize: 8,
          color: '#fff4c4'
        },
        lineStyle: {
          color: '#fff4c4',
          width: 0,
          opacity: 0,
          curveness: 0.22
        },
        data: attackLines
      },
      {
        name: '攻击源',
        type: 'effectScatter',
        coordinateSystem: 'geo',
        zlevel: 3,
        rippleEffect: {
          period: 4,
          scale: 4,
          brushType: 'stroke'
        },
        symbolSize: 8,
        itemStyle: {
          color: '#fff4c4',
          shadowBlur: 16,
          shadowColor: 'rgba(255, 244, 196, 0.7)'
        },
        label: {
          show: false
        },
        data: attackSources.map((item) => ({
          name: item.name,
          value: [...item.value, 1]
        }))
      },
      {
        name: '目标点',
        type: 'effectScatter',
        coordinateSystem: 'geo',
        zlevel: 4,
        rippleEffect: {
          period: 3,
          scale: 6,
          brushType: 'stroke'
        },
        symbolSize: 11,
        itemStyle: {
          color: '#ff5a36',
          shadowBlur: 22,
          shadowColor: 'rgba(255, 90, 54, 0.85)'
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{b}',
          color: '#ffffff',
          fontSize: 12
        },
        data: [
          {
            name: target.name,
            value: [...target.value, 1]
          }
        ]
      }
    ]
  }

  chart.setOption(option)

  setTimeout(() => {
    chart?.resize()
  }, 100)

  resizeHandler = () => {
    chart?.resize()
  }
  window.addEventListener('resize', resizeHandler)
}

onMounted(async () => {
  try {
    loading.value = true
    error.value = ''
    await initChart()
  } catch (e: any) {
    error.value = e?.message ?? '地图初始化失败'
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler)
    resizeHandler = null
  }
  chart?.dispose()
  chart = null
})
</script>

<style scoped>
.map-page {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background:
    radial-gradient(circle at center, rgba(24, 78, 145, 0.10), rgba(2, 8, 24, 0.96) 62%),
    linear-gradient(180deg, #07111f 0%, #030814 100%);
}

.map-container {
  width: 100%;
  height: 100%;
}

.status {
  position: absolute;
  left: 12px;
  top: 12px;
  z-index: 10;
  padding: 6px 10px;
  border-radius: 4px;
  background: rgba(8, 10, 28, 0.72);
  color: #fff;
  font-size: 12px;
}

.error {
  background: rgba(160, 25, 25, 0.82);
}
</style>