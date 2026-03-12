import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import * as echarts from 'echarts'
import DataV from '@kjgl77/datav-vue3';
import 'echarts-liquidfill'
const app = createApp(App)
app.use(DataV);
app.use(ElementPlus)
app.mount('#app')