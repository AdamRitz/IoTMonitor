<script setup lang="ts">
import { onMounted, ref } from 'vue'

type ChainItem = {
  ts: string
  tx_hash: string
  op_type: string
  data_content: string
  data_format: string
  source_device_id: string
  target_device_id: string
  access_policy: string
  oracle_id: string
  exec_status: string
  trigger_reason: string
}

const rows = ref<ChainItem[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

function formatTime(ts: string) {
  if (!ts) return '-'
  return ts.replace('T', ' ').replace(/\.\d+\+\d+$/, '')
}

async function loadChainData() {
  loading.value = true
  try {
    const mockData = [
      {
        timestamp: '2026-03-11T10:20:30.000+0800',
        tx_hash: '0x8a7f23bc91de4567abcd99887766554411223344',
        op_type: '传感器上传',
        data_content: '温度=72.5℃, 湿度=48%',
        data_format: 'JSON',
        source_device_id: 'sensor-001',
        target_device_id: 'gateway-01',
        access_policy: 'role:monitor',
        oracle_id: 'oracle-01',
        exec_status: '已上链',
        trigger_reason: '温度周期采集'
      },
      {
        timestamp: '2026-03-11T10:22:15.000+0800',
        tx_hash: '0x9b8c34de12fa5678abcd11223344556677889900',
        op_type: '控制命令',
        data_content: '关闭阀门 V-03',
        data_format: 'STRING',
        source_device_id: 'plc-001',
        target_device_id: 'valve-003',
        access_policy: 'attr:lineA&role:admin',
        oracle_id: 'oracle-02',
        exec_status: '执行成功',
        trigger_reason: '命中高温联动规则 TEMP_HIGH_01'
      },
      {
        timestamp: '2026-03-11T10:24:08.000+0800',
        tx_hash: '0x7c5d66ef3456ab7890cd1122aabb334455667788',
        op_type: '传感器上传',
        data_content: '压力=1.25MPa',
        data_format: 'JSON',
        source_device_id: 'sensor-002',
        target_device_id: 'gateway-01',
        access_policy: 'role:monitor',
        oracle_id: 'oracle-01',
        exec_status: '已上链',
        trigger_reason: '压力周期采集'
      },
      {
        timestamp: '2026-03-11T10:26:41.000+0800',
        tx_hash: '0x5d1a23ef67bc89de00112233445566778899aabb',
        op_type: '控制命令',
        data_content: '启动冷却风机 FAN-02',
        data_format: 'STRING',
        source_device_id: 'plc-002',
        target_device_id: 'fan-002',
        access_policy: 'attr:lineB&role:operator',
        oracle_id: 'oracle-03',
        exec_status: '执行成功',
        trigger_reason: '命中温控规则 COOLING_START_02'
      },
      {
        timestamp: '2026-03-11T10:29:17.000+0800',
        tx_hash: '0x33ab45cd67ef89ab12cd34ef56ab78cd90ef12ab',
        op_type: '传感器上传',
        data_content: '振动值=0.42g',
        data_format: 'JSON',
        source_device_id: 'sensor-003',
        target_device_id: 'gateway-02',
        access_policy: 'role:auditor',
        oracle_id: 'oracle-02',
        exec_status: '已上链',
        trigger_reason: '设备健康监测采集'
      },
      {
        timestamp: '2026-03-11T10:31:02.000+0800',
        tx_hash: '0x11cd22ef33ab44cd55ef66ab77cd88ef99ab00cd',
        op_type: '控制命令',
        data_content: '调整电机转速至 1200rpm',
        data_format: 'STRING',
        source_device_id: 'plc-003',
        target_device_id: 'motor-001',
        access_policy: 'attr:lineC&role:engineer',
        oracle_id: 'oracle-01',
        exec_status: '执行成功',
        trigger_reason: '人工下发控制任务'
      },
      {
        timestamp: '2026-03-11T10:33:45.000+0800',
        tx_hash: '0xaa12bb34cc56dd78ee90ff12aa34bb56cc78dd90',
        op_type: '传感器上传',
        data_content: '电流=15.8A, 电压=380V',
        data_format: 'JSON',
        source_device_id: 'sensor-004',
        target_device_id: 'gateway-03',
        access_policy: 'role:monitor',
        oracle_id: 'oracle-03',
        exec_status: '已上链',
        trigger_reason: '电力参数周期采集'
      },
      {
        timestamp: '2026-03-11T10:36:10.000+0800',
        tx_hash: '0xbb23cc45dd67ee89ff01aa23bb45cc67dd89ee01',
        op_type: '控制命令',
        data_content: '打开排气装置 EXH-01',
        data_format: 'STRING',
        source_device_id: 'plc-001',
        target_device_id: 'exhaust-01',
        access_policy: 'attr:lineA&role:admin',
        oracle_id: 'oracle-02',
        exec_status: '执行失败',
        trigger_reason: '命中有害气体超限规则 GAS_ALERT_01'
      },
      {
        timestamp: '2026-03-11T10:38:26.000+0800',
        tx_hash: '0xcc34dd56ee78ff90aa12bb34cc56dd78ee90ff12',
        op_type: '传感器上传',
        data_content: '烟雾浓度=126ppm',
        data_format: 'JSON',
        source_device_id: 'sensor-005',
        target_device_id: 'gateway-02',
        access_policy: 'role:safety',
        oracle_id: 'oracle-03',
        exec_status: '已上链',
        trigger_reason: '安全监测周期采集'
      },
      {
        timestamp: '2026-03-11T10:40:59.000+0800',
        tx_hash: '0xdd45ee67ff89aa01bb23cc45dd67ee89ff01aa23',
        op_type: '控制命令',
        data_content: '下发急停指令 STOP-ALL',
        data_format: 'STRING',
        source_device_id: 'plc-master',
        target_device_id: 'line-A-all',
        access_policy: 'attr:emergency&role:admin',
        oracle_id: 'oracle-01',
        exec_status: '执行成功',
        trigger_reason: '命中紧急停机规则 EMERGENCY_STOP_01'
      }
    ]

    total.value = mockData.length

    rows.value = mockData.map((item: any) => ({
      ts: item.timestamp ?? '',
      tx_hash: item.tx_hash ?? '',
      op_type: item.op_type ?? '',
      data_content: item.data_content ?? '',
      data_format: item.data_format ?? '',
      source_device_id: item.source_device_id ?? '',
      target_device_id: item.target_device_id ?? '',
      access_policy: item.access_policy ?? '',
      oracle_id: item.oracle_id ?? '',
      exec_status: item.exec_status ?? '',
      trigger_reason: item.trigger_reason ?? ''
    }))
  } catch (e) {
    console.error('loadChainData failed', e)
  } finally {
    loading.value = false
  }
}

function handleCurrentChange(page: number) {
  currentPage.value = page
  loadChainData()
}

onMounted(() => {
  loadChainData()
})
</script>

<template>
  <div class="chain-table-wrap">
    <div class="table-box"><el-table :data="rows" v-loading="loading" stripe class="chain-table">
      <el-table-column label="时间" min-width="180">
        <template #default="{ row }">
          {{ formatTime(row.ts) }}
        </template>
      </el-table-column>

      <el-table-column
        prop="tx_hash"
        label="交易哈希"
        min-width="220"
        show-overflow-tooltip
      />

      <el-table-column
        prop="op_type"
        label="操作类型"
        width="120"
        align="center"
        show-overflow-tooltip
      />

      <el-table-column
        prop="data_content"
        label="数据内容"
        min-width="220"
        show-overflow-tooltip
      />

      <el-table-column
        prop="data_format"
        label="数据格式"
        width="120"
        align="center"
        show-overflow-tooltip
      />

      <el-table-column
        prop="source_device_id"
        label="源设备标识"
        min-width="140"
        align="center"
        show-overflow-tooltip
      />

      <el-table-column
        prop="target_device_id"
        label="目标设备标识"
        min-width="140"
        align="center"
        show-overflow-tooltip
      />

      <el-table-column
        prop="access_policy"
        label="访问控制策略"
        min-width="180"
        show-overflow-tooltip
      />

      <el-table-column
        prop="oracle_id"
        label="预言机标识"
        width="120"
        align="center"
        show-overflow-tooltip
      />

      <el-table-column
        prop="exec_status"
        label="执行状态"
        width="120"
        align="center"
        show-overflow-tooltip
      />

      <el-table-column
        prop="trigger_reason"
        label="触发依据"
        min-width="220"
        show-overflow-tooltip
      />
    </el-table></div>
    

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
.chain-table-wrap {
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

.chain-table {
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
