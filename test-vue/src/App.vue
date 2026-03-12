<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import LiquidFill from './components/LiquidFill.vue'
import TrafficTable from './components/TrafficTable.vue'
import BigScreen from './components/BigScreen.vue'
import Map from './components/Map.vue'
import AlertTable from './components/AlertTable.vue'
import Chain from './components/ChainTable.vue'
import Test from './components/Test.vue'

const active = ref('系统总览')
const cpu = ref(0)
const mem = ref(0)

let timer: number | undefined
let inflight = false

async function loadMetrics() {
  if (inflight) return
  inflight = true
  try {
    const r = await fetch('http://192.168.88.129:8000/api/metrics', { cache: 'no-store' })
    const j = await r.json()
    cpu.value = (j.host.cpu_percent ?? 0) / 100
    mem.value = (j.host.mem_percent ?? 0) / 100
  } finally {
    inflight = false
  }
}

onMounted(async () => {
  await loadMetrics()
  timer = window.setInterval(loadMetrics, 500)
})

onBeforeUnmount(() => {
  if (timer !== undefined) window.clearInterval(timer)
})
</script>

<template>
  <el-container class="app-layout">
    <el-aside width="220px" class="aside">
      <div class="aside-title">
        工业物联网威胁检测系统
      </div>

      <el-menu default-active="active" @select="(key: string) => (active = key)" style="border-right: none">
        <el-menu-item index="系统总览">系统总览</el-menu-item>
        <el-menu-item index="链上数据">链上数据</el-menu-item>
        <el-menu-item index="告警列表">告警列表</el-menu-item>
        <el-menu-item index="流量列表">流量列表</el-menu-item>
        <el-menu-item index="系统配置">系统配置</el-menu-item>
      </el-menu>
    </el-aside>

    <el-container class="right-layout">
      <el-header class="page-header">
        <div class="page-title">{{ active }}</div>
      </el-header>

      <el-main class="page-main">
        <el-card class="main-card" body-class="main-card-body">
          <div v-if="active === '系统总览'" class="content-full">
            <BigScreen />
          </div>

          <div v-else-if="active === '告警列表'" class="content-full">
            <AlertTable />
          </div>

          <div v-else-if="active === '流量列表'" class="content-full">
            <TrafficTable />
          </div>
          <div v-else-if="active === '链上数据'" class="content-full">
            <Chain />
          </div>

          <div v-else class="content-full">
            
          </div>
        </el-card>
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.app-layout {
  height: 100%;
}

.aside {
  border-right: 1px solid var(--el-border-color);
}

.aside-title {
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  font-weight: 600;
}

.right-layout {
  height: 100%;
}

.page-header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.page-title {
  font-weight: 600;
}

.page-main {
  background: var(--el-bg-color-page);
  padding: 12px;
  box-sizing: border-box;
}

.main-card {
  height: 100%;
}

.content-full {
  width: 100%;
  height: 100%;
}
</style>

<style>
html,
body,
#app {
  height: 100%;
  margin: 0;
}

.main-card .el-card__body,
.main-card-body {
  height: 100%;
  padding: 0;
}
</style>
