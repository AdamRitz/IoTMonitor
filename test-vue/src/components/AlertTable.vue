<script setup lang="ts">
import { onMounted, ref } from 'vue'

type AlertItem = {
  ts: string
  signature: string
  category: string
  severity: number | null
  action: string
  in_iface: string
  pkt_src: string
  host: string
}

const rows = ref<AlertItem[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

function formatTime(ts: string) {
  if (!ts) return '-'
  return ts.replace('T', ' ').replace(/\.\d+\+\d+$/, '')
}

function severityText(severity: number | null) {
  if (severity === null || severity === undefined) return '-'
  if (severity === 1) return '高'
  if (severity === 2) return '中'
  if (severity === 3) return '低'
  return String(severity)
}

function severityTagType(severity: number | null) {
  if (severity === 1) return 'danger'
  if (severity === 2) return 'warning'
  if (severity === 3) return 'info'
  return ''
}

async function loadAlerts() {
  loading.value = true
  try {
    const r = await fetch(
      `http://192.168.88.129:8000/api/suricata/alerts?page=${currentPage.value}&page_size=${pageSize.value}`
    )
    const j = await r.json()
    console.log('alert api result =', j)

    total.value = j.count ?? 0

    rows.value = (j.data ?? []).map((item: any) => ({
      ts: item.timestamp ?? '',
      signature: item.signature ?? '',
      category: item.category ?? '',
      severity:
        item.severity !== '' && item.severity !== null ? Number(item.severity) : null,
      action: item.action ?? '',
      in_iface: item.in_iface ?? '',
      pkt_src: item.pkt_src ?? '',
      host: item.host ?? ''
    }))
  } catch (e) {
    console.error('loadAlerts failed', e)
  } finally {
    loading.value = false
  }
}

function handleCurrentChange(page: number) {
  currentPage.value = page
  loadAlerts()
}

onMounted(() => {
  loadAlerts()
})
</script>

<template>
  <div class="alert-table-wrap">
    <div class="table-box">
      <el-table :data="rows" v-loading="loading" stripe class="alert-table">
        <el-table-column label="时间" min-width="180">
          <template #default="{ row }">
            {{ formatTime(row.ts) }}
          </template>
        </el-table-column>

        <el-table-column prop="signature" label="告警名称" min-width="240" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" min-width="220" show-overflow-tooltip />

        <el-table-column label="风险等级" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="severityTagType(row.severity)">
              {{ severityText(row.severity) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="action" label="动作" width="100" align="center" />
        <el-table-column prop="in_iface" label="接口" width="100" align="center" />
        <el-table-column prop="pkt_src" label="来源" width="120" align="center" />
        <el-table-column prop="host" label="主机名" min-width="180" show-overflow-tooltip />
      </el-table>
    </div>

    <div class="pager">
      <el-pagination
        background
        layout="total, prev, pager, next"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<style scoped>
.alert-table-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.table-box {
  flex: 1;
  min-height: 0;
}

.alert-table {
  width: 100%;
  height: 100%;
}

.pager {
  margin-top: 16px;
  margin-right: 16px;
  margin-bottom: 16px;
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;
}
:deep(.el-table th.el-table__cell) {
  padding-top: 16px;
  padding-bottom: 16px;
}

:deep(.el-table .el-table__cell) {
  padding-top: 14px;
  padding-bottom: 14px;
}

:deep(.el-table__row) {
  height: 56px;
}
</style>
