<script setup lang="ts">
import { onMounted, ref } from 'vue'

type TrafficItem = {
  ts: string
  src_ip: string
  src_port: number | null
  dst_ip: string
  dst_port: number | null
  proto: string
  protocol: string
  method: string
  url: string
  status: number | null
  host: string
}

const rows = ref<TrafficItem[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

function formatTime(ts: string) {
  if (!ts) return '-'
  return ts.replace('T', ' ').replace(/\.\d+\+\d+$/, '')
}

async function loadTraffic() {
  loading.value = true
  try {
    const r = await fetch(
      `http://192.168.88.129:8000/api/suricata/table?page=${currentPage.value}&page_size=${pageSize.value}`
    )
    const j = await r.json()

    total.value = j.count ?? 0

    rows.value = (j.data ?? []).map((item: any) => ({
      ts: item.timestamp ?? '',
      src_ip: item.src_ip ?? '',
      src_port: item.src_port !== '' && item.src_port !== null ? Number(item.src_port) : null,
      dst_ip: item.dest_ip ?? '',
      dst_port: item.dest_port !== '' && item.dest_port !== null ? Number(item.dest_port) : null,
      proto: item.proto ?? '',
      protocol: item.event_type ?? '',
      method: item.method ?? '',
      url: item.url ?? '',
      status: item.status !== '' && item.status !== null ? Number(item.status) : null,
      host: item.host ?? ''
    }))
  } catch (e) {
    console.error('loadTraffic failed', e)
  } finally {
    loading.value = false
  }
}

function handleCurrentChange(page: number) {
  currentPage.value = page
  loadTraffic()
}

onMounted(() => {
  loadTraffic()
})
</script>

<template>
  <div class="traffic-table-wrap">
    <el-table :data="rows" v-loading="loading" stripe class="traffic-table">
      <el-table-column label="时间" min-width="180">
        <template #default="{ row }">
          {{ formatTime(row.ts) }}
        </template>
      </el-table-column>

      <el-table-column prop="src_ip" label="源 IP" min-width="140" />
      <el-table-column prop="src_port" label="源端口" width="90" align="center" />
      <el-table-column prop="dst_ip" label="目标 IP" min-width="140" />
      <el-table-column prop="dst_port" label="目标端口" width="90" align="center" />
      <el-table-column prop="proto" label="传输层协议" width="110" align="center" />
      <el-table-column prop="protocol" label="事件类型" width="130" align="center" />
      <el-table-column prop="host" label="主机名" min-width="160" show-overflow-tooltip />
    </el-table>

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
.traffic-table-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.traffic-table {
  flex: 1;
  min-height: 0;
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
