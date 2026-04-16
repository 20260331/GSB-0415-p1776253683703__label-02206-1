/**
 * 路由配置
 *
 * 路由结构：
 * - /login          — 登录页（无需认证）
 * - /               — 主布局（需要认证，requiresAuth: true）
 *   - /dashboard    — 首页概览（admin + shop_admin 可访问）
 *   - /system/*     — 系统管理（仅 admin 可访问）
 *   - /shop/*       — 店铺管理（admin + shop_admin 可访问）
 *   - /goods/*      — 商品管理（admin + shop_admin 可访问）
 *   - /distribution/* — 唯品分销档案（admin + shop_admin 可访问）
 *
 * meta 字段说明：
 * - title: 页面标题（用于 document.title 和面包屑）
 * - module: 所属模块名（用于面包屑显示）
 * - requiresAuth: 是否需要登录
 * - roles: 允许访问的角色列表
 */
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginView.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: '首页概览', roles: ['admin', 'shop_admin'] }
      },
      // 系统管理 — 仅 admin
      {
        path: 'system/users',
        name: 'UserManagement',
        component: () => import('@/views/system/UserManagement.vue'),
        meta: { title: '用户管理', module: '系统管理', roles: ['admin'] }
      },
      {
        path: 'system/roles',
        name: 'RoleManagement',
        component: () => import('@/views/system/RoleManagement.vue'),
        meta: { title: '角色管理', module: '系统管理', roles: ['admin'] }
      },
      // 店铺管理
      {
        path: 'shop/list',
        name: 'ShopManagement',
        component: () => import('@/views/shop/ShopManagement.vue'),
        meta: { title: '店铺管理', module: '店铺管理', roles: ['admin', 'shop_admin'] }
      },
      // 商品管理
      {
        path: 'goods/list',
        name: 'GoodsManagement',
        component: () => import('@/views/goods/GoodsManagement.vue'),
        meta: { title: '商品管理', module: '商品管理', roles: ['admin', 'shop_admin'] }
      },
      // 唯品分销档案
      {
        path: 'distribution/list',
        name: 'DistributionManagement',
        component: () => import('@/views/distribution/DistributionManagement.vue'),
        meta: { title: '唯品分销档案', module: '唯品分销档案', roles: ['admin', 'shop_admin'] }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

/**
 * 全局前置路由守卫
 *
 * 权限控制逻辑：
 * 1. 设置页面标题
 * 2. 未登录用户访问受保护页面 → 重定向到 /login
 * 3. 已登录用户访问 /login → 重定向到首页 /
 * 4. 已登录用户访问需要特定角色的页面：
 *    - 角色匹配 → 放行
 *    - 角色不匹配且目标不是首页 → 重定向到 /dashboard
 *    - 角色不匹配且目标是首页（防止死循环） → 强制登出并跳转 /login
 */
router.beforeEach((to, from, next) => {
  // 动态设置浏览器标签页标题
  document.title = `${to.meta.title || ''} - 电商联营商商品管理系统`
  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
  } else if (to.path === '/login' && userStore.isLoggedIn) {
    next('/')
  } else if (to.meta.roles && userStore.userInfo) {
    const userRole = userStore.userInfo.role
    if (to.meta.roles.includes(userRole)) {
      next()
    } else {
      // 无权限：如果目标不是首页就跳首页，否则强制登出防止死循环
      if (to.path !== '/dashboard') {
        next('/dashboard')
      } else {
        userStore.logout()
        next('/login')
      }
    }
  } else {
    next()
  }
})

export default router
