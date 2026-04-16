/**
 * 应用入口文件
 *
 * 初始化流程：
 * 1. 创建 Vue 3 应用实例
 * 2. 全局注册 Element Plus 图标组件（按需注册也可，此处为简化采用全量注册）
 * 3. 安装 Pinia 状态管理、Vue Router 路由、Element Plus UI 库（中文语言包）
 * 4. 挂载到 #app DOM 节点
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import router from './router'
import '@/styles/global.scss'

const app = createApp(App)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
app.use(ElementPlus, { locale: zhCn })
app.mount('#app')
