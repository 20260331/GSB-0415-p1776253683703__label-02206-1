<template>
  <div class="dashboard">
    <div class="page-header">
      <span class="page-title">首页概览</span>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-row">
      <div class="stat-card" v-for="item in statCards" :key="item.title" :style="{ borderTop: `3px solid ${item.color}` }">
        <div class="stat-info">
          <div class="stat-value">{{ item.value }}</div>
          <div class="stat-label">{{ item.title }}</div>
        </div>
        <el-icon :size="40" :color="item.color" class="stat-icon">
          <component :is="item.icon" />
        </el-icon>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div class="page-card">
      <h3 class="section-title">快捷入口</h3>
      <div class="quick-entry-row">
        <div class="quick-entry" v-for="entry in quickEntries" :key="entry.title" @click="$router.push(entry.path)">
          <el-icon :size="28" :color="entry.color"><component :is="entry.icon" /></el-icon>
          <span>{{ entry.title }}</span>
        </div>
      </div>
    </div>

    <!-- 最近操作 -->
    <div class="page-card">
      <h3 class="section-title">最近操作记录</h3>
      <el-table :data="recentLogs" stripe style="width: 100%">
        <el-table-column prop="time" label="时间" width="180" />
        <el-table-column prop="user" label="操作人" width="120" />
        <el-table-column prop="action" label="操作内容" />
        <el-table-column prop="module" label="所属模块" width="140">
          <template #default="{ row }">
            <el-tag size="small" :type="row.tagType">{{ row.module }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const isAdmin = computed(() => userStore.userInfo?.role === 'admin')

const allStatCards = [
  { title: '店铺总数', value: 128, color: '#409eff', icon: 'Shop' },
  { title: '商品总数', value: 3562, color: '#67c23a', icon: 'Goods' },
  { title: '分销档案', value: 256, color: '#e6a23c', icon: 'Document' },
  { title: '系统用户', value: 45, color: '#f56c6c', icon: 'User', adminOnly: true }
]

const allQuickEntries = [
  { title: '用户管理', path: '/system/users', icon: 'User', color: '#409eff', adminOnly: true },
  { title: '店铺管理', path: '/shop/list', icon: 'Shop', color: '#67c23a' },
  { title: '商品管理', path: '/goods/list', icon: 'Goods', color: '#e6a23c' },
  { title: '分销档案', path: '/distribution/list', icon: 'Document', color: '#f56c6c' }
]

const allRecentLogs = [
  { time: '2025-06-15 14:30', user: '管理员', action: '新增店铺「旗舰店A」', module: '店铺管理', tagType: 'success' },
  { time: '2025-06-15 13:20', user: '张三', action: '修改商品条码信息', module: '商品管理', tagType: 'warning' },
  { time: '2025-06-15 11:00', user: '管理员', action: '新增分销档案', module: '唯品分销', tagType: 'danger' },
  { time: '2025-06-14 17:45', user: '李四', action: '更新角色权限', module: '系统管理', tagType: '', adminOnly: true },
  { time: '2025-06-14 16:30', user: '管理员', action: '新增用户「王五」', module: '系统管理', tagType: '', adminOnly: true }
]

const statCards = computed(() => allStatCards.filter(c => !c.adminOnly || isAdmin.value))
const quickEntries = computed(() => allQuickEntries.filter(e => !e.adminOnly || isAdmin.value))
const recentLogs = computed(() => allRecentLogs.filter(l => !l.adminOnly || isAdmin.value))
</script>

<style lang="scss" scoped>
.stat-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}

.stat-card {
  flex: 1 1 200px;
  min-width: 200px;
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s, box-shadow 0.3s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  }

  .stat-value {
    font-size: 28px;
    font-weight: 700;
    color: #303133;
    white-space: nowrap;
  }

  .stat-label {
    font-size: 14px;
    color: #909399;
    margin-top: 4px;
    white-space: nowrap;
  }

  .stat-icon {
    opacity: 0.8;
    flex-shrink: 0;
  }
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  padding-left: 10px;
  border-left: 3px solid #409eff;
}

.quick-entry-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.quick-entry {
  flex: 1 1 200px;
  min-width: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 24px 16px;
  background: #f8f9fc;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;

  &:hover {
    background: #ecf5ff;
    border-color: #409eff;
    transform: translateY(-2px);
  }

  span {
    font-size: 14px;
    color: #606266;
    white-space: nowrap;
  }
}
</style>
