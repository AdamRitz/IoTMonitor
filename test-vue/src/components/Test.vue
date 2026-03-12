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
    throw new Error('World.json 加载失败，请确认文件已放到 public/world.json')
  }

  const worldGeoJson = await res.json()
  echarts.registerMap('world', worldGeoJson)

  chart = echarts.init(chartRef.value)

  const attackLines = buildAttackLines(attackSources, target)

  const option: echarts.EChartsOption = {
    backgroundColor: '#314667',
    tooltip: {
      trigger: 'item',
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
        areaColor: '#314667',
        borderColor: '#d7c98b',
        borderWidth: 0.8
      },
      emphasis: {
        itemStyle: {
          areaColor: '#3b5378'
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
          color: '#21f2d6',
          width: 1.2,
          opacity: 0.28,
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
          trailLength: 0.12,
          symbol: 'arrow',
          symbolSize: 7,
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
          scale: 3.5,
          brushType: 'stroke'
        },
        symbolSize: 7,
        itemStyle: {
          color: '#fff4c4'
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
          scale: 5,
          brushType: 'stroke'
        },
        symbolSize: 10,
        itemStyle: {
          color: '#ff471a'
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{b}',
          color: '#ffffff'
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
  min-height: 420px;
  background: #314667;
  overflow: hidden;
}

.map-container {
  width: 100%;
  height: 100%;
}

.status {
  position: absolute;
  left: 16px;
  top: 16px;
  z-index: 10;
  padding: 6px 10px;
  border-radius: 4px;
  background: rgba(8, 10, 28, 0.72);
  color: #fff;
  font-size: 13px;
}

.error {
  background: rgba(160, 25, 25, 0.82);
}
</style>