<template>
  <div class="page-root">
    <div class="screen">
      <div class="header">
        <dv-decoration-8 class="header-dec left" />
        <div class="header-title">
          <div class="title-cn">工业物联网安全态势感知大屏</div>
          <div class="title-en">Industrial IoT Security Situation Awareness</div>
        </div>
        <dv-decoration-8 class="header-dec right" :reverse="true" />
      </div>

      <div class="main">
        <div class="left-panel">
          <dv-border-box-12 class="panel uptime-panel">
            <div class="panel-inner">
              <div class="panel-title">系统在线天数</div>
              <div class="uptime-content">
                <dv-digital-flop :config="uptimeConfig" class="uptime-number" />
                <div class="uptime-unit">DAYS ONLINE</div>
                <div class="uptime-desc">
                  系统当前运行稳定，链上审计、威胁检测与设备监测状态正常
                </div>
              </div>
            </div>
          </dv-border-box-12>

          <dv-border-box-12 class="panel ring-panel">
            <div class="panel-inner">
              <div class="panel-title">攻击类型占比</div>
              <div class="ring-chart-wrap">
                <dv-active-ring-chart :config="ringConfig" class="ring-chart" />
              </div>
            </div>
          </dv-border-box-12>
        </div>

        <div class="center-panel">
          <dv-border-box-13 class="panel map-panel">
            <div class="panel-inner">
              <div class="panel-title">攻击态势</div>

              <div class="map-wrap">
                <div class="map-chart-box">
                  <Map />
                </div>

                <div class="map-bottom">
                  <dv-border-box-8 class="map-stat">
                    <div class="map-stat-inner">
                      <div class="map-stat-title">今日告警</div>
                      <dv-digital-flop :config="alertConfig" class="digital-box" />
                    </div>
                  </dv-border-box-8>

                  <dv-border-box-8 class="map-stat">
                    <div class="map-stat-inner">
                      <div class="map-stat-title">拦截连接</div>
                      <dv-digital-flop :config="blockConfig" class="digital-box" />
                    </div>
                  </dv-border-box-8>

                  <dv-border-box-8 class="map-stat">
                    <div class="map-stat-inner">
                      <div class="map-stat-title">在线节点</div>
                      <dv-digital-flop :config="nodeConfig" class="digital-box" />
                    </div>
                  </dv-border-box-8>
                </div>
              </div>
            </div>
          </dv-border-box-13>

          <dv-border-box-12 class="panel attack-table-panel">
            <div class="panel-inner">
              <div class="panel-title">攻击流量监测</div>
              <dv-scroll-board :config="scrollConfig" class="scroll-board" />
            </div>
          </dv-border-box-12>
        </div>

        <div class="right-panel">
          <dv-border-box-12 class="panel water-panel">
            <div class="panel-inner">
              <div class="panel-title">系统资源状态</div>
              <div class="water-wrap">
                <div class="water-item">
                  <div class="water-title">CPU 使用率</div>
                  <dv-water-level-pond :config="cpuConfig" class="water-chart" />
                </div>

                <div class="water-item">
                  <div class="water-title">内存使用率</div>
                  <dv-water-level-pond :config="memoryConfig" class="water-chart" />
                </div>
              </div>
            </div>
          </dv-border-box-12>

          <dv-border-box-12 class="panel trend-panel">
            <div class="panel-inner">
              <div class="panel-title">最近 24 小时告警趋势</div>
              <div ref="trendChartRef" class="trend-chart"></div>
            </div>
          </dv-border-box-12>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import Map from './Map.vue'
import * as echarts from 'echarts'

const trendChartRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null

const scrollConfig = {
  header: ['时间', '源 IP', '攻击类型', '目标', '级别'],
  data: [
    ['16:12:04', '103.24.88.10', 'DDoS', 'PLC-GW-01', '高危'],
    ['16:12:21', '185.11.72.91', 'Port Scan', 'SCADA-02', '中危'],
    ['16:12:37', '45.155.204.8', 'SQL Injection', 'API-GW', '高危'],
    ['16:13:05', '91.202.133.7', 'Brute Force', 'VPN-NODE', '中危'],
    ['16:13:29', '178.62.14.9', 'Malware C2', 'EDGE-03', '高危'],
    ['16:13:42', '66.42.111.16', 'XSS Probe', 'WEB-UI', '低危'],
    ['16:14:02', '121.18.92.77', '异常流量', 'DB-SERVICE', '中危'],
    ['16:14:35', '109.87.33.21', 'Exploit Attempt', 'IOT-HUB', '高危'],
    ['16:14:59', '172.104.12.8', 'Bot Access', 'MQTT-BROKER', '中危'],
    ['16:15:11', '43.130.55.16', 'Recon', 'CHAIN-NODE', '低危']
  ],
  index: true,
  rowNum: 5,
  headerBGC: '#0f2d5c',
  oddRowBGC: 'rgba(8, 35, 78, 0.45)',
  evenRowBGC: 'rgba(8, 35, 78, 0.25)',
  waitTime: 2000,
  carousel: 'single',
  align: ['center', 'center', 'center', 'center', 'center']
}

const ringConfig = {
  radius: '60%',
  activeRadius: '68%',
  data: [
    { name: 'DDoS', value: 38 },
    { name: '扫描探测', value: 24 },
    { name: '暴力破解', value: 16 },
    { name: '恶意载荷', value: 13 },
    { name: '异常协议', value: 9 }
  ],
  lineWidth: 18,
  digitalFlopStyle: {
    fontSize: 22,
    fill: '#ffffff'
  },
  showOriginValue: true
}

const cpuConfig = {
  data: [68],
  shape: 'round',
  waveHeight: 20,
  formatter: '{value}%'
}

const memoryConfig = {
  data: [54],
  shape: 'round',
  waveHeight: 20,
  formatter: '{value}%'
}

const uptimeConfig = {
  number: [128],
  content: '{nt}',
  style: {
    fontSize: 42,
    fill: '#4dffff'
  }
}

const alertConfig = {
  number: [248],
  content: '{nt}',
  style: {
    fontSize: 26,
    fill: '#3de7ff'
  }
}

const blockConfig = {
  number: [1426],
  content: '{nt}',
  style: {
    fontSize: 26,
    fill: '#3de7ff'
  }
}

const nodeConfig = {
  number: [32],
  content: '{nt}',
  style: {
    fontSize: 26,
    fill: '#3de7ff'
  }
}

const renderTrendChart = () => {
  if (!trendChartRef.value) return

  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }

  trendChart.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: 36,
      right: 18,
      top: 28,
      bottom: 28
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [
        '00:00', '01:00', '02:00', '03:00', '04:00', '05:00',
        '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
        '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
        '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'
      ],
      axisLine: {
        lineStyle: {
          color: '#3b6ea8'
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: '#9fd8ff',
        fontSize: 10
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(90, 150, 220, 0.18)'
        }
      },
      axisLabel: {
        color: '#9fd8ff',
        fontSize: 10
      }
    },
    series: [
      {
        name: '告警数',
        type: 'line',
        smooth: true,
        data: [8, 6, 7, 5, 4, 3, 6, 11, 15, 18, 14, 12, 16, 19, 17, 22, 26, 20, 18, 16, 13, 11, 9, 7],
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: {
          width: 3,
          color: '#2de2ff'
        },
        itemStyle: {
          color: '#2de2ff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(45, 226, 255, 0.35)' },
            { offset: 1, color: 'rgba(45, 226, 255, 0.02)' }
          ])
        }
      }
    ]
  })

  setTimeout(() => {
    trendChart?.resize()
  }, 80)
}

const handleResize = () => {
  trendChart?.resize()
}

onMounted(async () => {
  await nextTick()
  renderTrendChart()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  trendChart = null
})
</script>

<style scoped>
.page-root {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background:
    radial-gradient(circle at center, rgba(24, 78, 145, 0.18), rgba(2, 8, 24, 0.96) 60%),
    linear-gradient(180deg, #07111f 0%, #030814 100%);
}

.screen {
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 16px 18px 14px;
  overflow: hidden;
  color: #fff;
  box-sizing: border-box;
}

.header {
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  overflow: visible;
}

.header-dec {
  width: 260px;
  height: 44px;
  flex: 0 0 260px;
}

.header-title {
  text-align: center;
  flex: 1;
  min-width: 0;
}

.title-cn {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #dff6ff;
  text-shadow: 0 0 12px rgba(40, 180, 255, 0.45);
}

.title-en {
  margin-top: 4px;
  font-size: 13px;
  color: #7bcfff;
  letter-spacing: 1px;
}

.main {
  display: grid;
  grid-template-columns: 23fr 52fr 25fr;
  gap: 14px;
  height: calc(100% - 80px);
  width: 100%;
  overflow: visible;
}

.left-panel,
.center-panel,
.right-panel {
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: visible;
}

.left-panel {
  display: grid;
  grid-template-rows: 34% 66%;
  gap: 14px;
}

.center-panel {
  display: grid;
  grid-template-rows: 70% 30%;
  gap: 14px;
}

.right-panel {
  display: grid;
  grid-template-rows: 52% 48%;
  gap: 14px;
}

.panel {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: visible;
  background: rgba(7, 17, 35, 0.32);
  box-sizing: border-box;
}

.panel-inner {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 12px 12px 10px;
  overflow: hidden;
}

.panel-title {
  height: 28px;
  line-height: 28px;
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid #2de2ff;
  font-size: 16px;
  font-weight: 700;
  color: #dff7ff;
}

.uptime-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100% - 38px);
  text-align: center;
}

.uptime-number {
  width: 100%;
  height: 80px;
}

.uptime-unit {
  margin-top: 6px;
  font-size: 14px;
  letter-spacing: 2px;
  color: #84dfff;
}

.uptime-desc {
  width: 84%;
  margin-top: 12px;
  line-height: 1.7;
  font-size: 13px;
  color: #9cc8e8;
}

.ring-chart-wrap {
  width: 100%;
  height: calc(100% - 38px);
}

.ring-chart {
  width: 100%;
  height: 100%;
}

.map-wrap {
  display: flex;
  flex-direction: column;
  height: calc(100% - 38px);
  min-height: 0;
}

.map-chart-box {
  flex: 1;
  min-height: 0;
  width: 100%;
  overflow: hidden;
}

.map-bottom {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 10px;
  height: 76px;
  flex: 0 0 76px;
}

.map-stat {
  overflow: visible;
}

.map-stat-inner {
  width: 100%;
  height: 100%;
  padding: 8px 10px 6px;
  box-sizing: border-box;
  overflow: hidden;
}

.map-stat-title {
  margin-bottom: 4px;
  font-size: 12px;
  color: #8ed8ff;
}

.digital-box {
  width: 100%;
  height: 34px;
}

.scroll-board {
  width: 100%;
  height: calc(100% - 38px);
}

.water-wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: calc(100% - 38px);
  overflow: hidden;
}

.water-item {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.water-title {
  margin-bottom: 8px;
  text-align: center;
  font-size: 15px;
  color: #b9eaff;
}

.water-chart {
  width: 100%;
  height: 170px;
  max-width: 210px;
}

.trend-chart {
  width: 100%;
  height: calc(100% - 38px);
}
</style>