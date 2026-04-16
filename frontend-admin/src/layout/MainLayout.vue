<template>
  <div class="main-layout">
    <!-- 侧边栏 -->
    <aside class="sidebar" :class="{ collapsed: isCollapsed }">
      <div class="sidebar-header">
        <el-icon :size="28" color="#409eff"><ShoppingCart /></el-icon>
        <span v-show="!isCollapsed" class="sidebar-title">联营商管理</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapsed"
        :collapse-transition="true"
        background-color="#001529"
        text-color="#ffffffb3"
        active-text-color="#ffffff"
        router
        class="sidebar-menu"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataAnalysis /></el-icon>
          <template #title>首页概览</template>
        </el-menu-item>

        <el-sub-menu index="system" v-if="userRole === 'admin'">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/users">
            <el-icon><User /></el-icon>
            <template #title>用户管理</template>
          </el-menu-item>
          <el-menu-item index="/system/roles">
            <el-icon><UserFilled /></el-icon>
            <template #title>角色管理</template>
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="shop">
          <template #title>
            <el-icon><Shop /></el-icon>
            <span>店铺管理</span>
          </template>
          <el-menu-item index="/shop/list">
            <el-icon><OfficeBuilding /></el-icon>
            <template #title>店铺列表</template>
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="goods">
          <template #title>
            <el-icon><Goods /></el-icon>
            <span>商品管理</span>
          </template>
          <el-menu-item index="/goods/list">
            <el-icon><Box /></el-icon>
            <template #title>商品列表</template>
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="distribution">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>唯品分销档案</span>
          </template>
          <el-menu-item index="/distribution/list">
            <el-icon><Files /></el-icon>
            <template #title>分销档案</template>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </aside>

    <!-- 右侧内容区 -->
    <div class="main-content">
      <!-- 顶部导航 -->
      <header class="top-header">
        <div class="header-left">
          <el-icon
            class="collapse-btn"
            :size="20"
            @click="isCollapsed = !isCollapsed"
          >
            <Fold v-if="!isCollapsed" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item v-if="currentRoute.meta.module">
              {{ currentRoute.meta.module }}
            </el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentRoute.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" class="user-avatar">
                {{ userStore.userInfo?.name?.charAt(0) || 'U' }}
              </el-avatar>
              <span class="user-name">{{ userStore.userInfo?.name || '用户' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- 页面内容 -->
      <main class="page-container">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
/**
 * 主布局组件
 *
 * 职责：
 * - 渲染侧边栏导航菜单（根据用户角色动态显示/隐藏菜单项）
 * - 渲染顶部导航栏（面包屑 + 用户信息下拉菜单）
 * - 提供侧边栏折叠/展开功能
 * - 包裹 <router-view> 并添加路由切换过渡动画
 *
 * 权限控制：
 * - "系统管理"菜单组仅对 admin 角色可见（v-if="userRole === 'admin'"）
 * - 其他菜单对所有已登录角色可见
 */
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/store/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const isCollapsed = ref(false) // 侧边栏是否折叠

const activeMenu = computed(() => route.path) // 当前激活的菜单项（与路由路径同步）
const currentRoute = computed(() => route) // 当前路由对象（用于面包屑显示）
const userRole = computed(() => userStore.userInfo?.role || '') // 当前用户角色（用于菜单权限控制）

/**
 * 处理用户下拉菜单命令
 * @param {string} command - 命令标识（目前仅支持 'logout'）
 */
const handleCommand = async (command) => {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      userStore.logout()
      ElMessage.success('已退出登录')
      router.push('/login')
    } catch {
      // 取消
    }
  }
}
</script>

<style lang="scss" scoped>
.main-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 220px;
  background: #001529;
  display: flex;
  flex-direction: column;
  transition: width 0.3s cubic-bezier(0.2, 0, 0, 1);
  flex-shrink: 0;
  border-right: 1px solid rgba(0, 0, 0, 0.12);
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;

  &.collapsed {
    width: 64px;

    .sidebar-header {
      padding: 16px 0;
      justify-content: center;
    }
  }
}

.sidebar-header {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);

  .sidebar-title {
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
  }
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  overflow-y: auto;
  overflow-x: hidden;

  &:not(.el-menu--collapse) {
    width: 220px;
  }

  // 统一子菜单展开动画
  :deep(.el-sub-menu__title),
  :deep(.el-menu-item) {
    transition: all 0.3s cubic-bezier(0.2, 0, 0, 1);
    overflow: hidden;
    white-space: nowrap;
  }

  .el-menu-item.is-active {
    background-color: #1890ff !important;
    border-right: 3px solid #fff;
  }
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f0f2f5;
}

.top-header {
  height: 64px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  border-bottom: 1px solid #e4e7ed;
  z-index: 10;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;

  .collapse-btn {
    cursor: pointer;
    color: #606266;
    transition: color 0.3s;

    &:hover {
      color: #409eff;
    }
  }
}

.header-right {
  .user-info {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 8px;
    transition: background 0.3s;

    &:hover {
      background: #f5f7fa;
    }
  }

  .user-avatar {
    background: linear-gradient(135deg, #1a73e8, #1565c0);
    color: #fff;
    font-size: 14px;
  }

  .user-name {
    font-size: 14px;
    color: #303133;
  }
}

.page-container {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

// 路由过渡动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
