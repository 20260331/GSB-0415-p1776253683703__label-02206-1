import { describe, it, expect, beforeEach } from 'vitest'
import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router'
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '@/store/user'

/**
 * 路由守卫单元测试
 * 覆盖：未登录跳转、已登录访问登录页重定向、角色权限控制
 */

// 简化路由配置（与 src/router/index.js 保持一致的 meta 结构）
const routes = [
  { path: '/login', name: 'Login', component: { template: '<div>Login</div>' }, meta: { title: '登录' } },
  {
    path: '/',
    component: { template: '<router-view />' },
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      { path: 'dashboard', name: 'Dashboard', component: { template: '<div>Dashboard</div>' }, meta: { title: '首页概览', roles: ['admin', 'shop_admin'] } },
      { path: 'system/users', name: 'UserManagement', component: { template: '<div>Users</div>' }, meta: { title: '用户管理', module: '系统管理', roles: ['admin'] } },
      { path: 'shop/list', name: 'ShopManagement', component: { template: '<div>Shops</div>' }, meta: { title: '店铺管理', module: '店铺管理', roles: ['admin', 'shop_admin'] } }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/login' }
]

function createTestRouter() {
  const router = createRouter({ history: createMemoryHistory(), routes })

  // 复制与 src/router/index.js 相同的守卫逻辑
  router.beforeEach((to, from, next) => {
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

  return router
}

describe('路由守卫', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('未登录时访问受保护页面应跳转到登录页', async () => {
    const router = createTestRouter()
    await router.push('/dashboard')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('已登录时访问登录页应重定向到首页', async () => {
    const store = useUserStore()
    await store.login('admin', 'admin123')

    const router = createTestRouter()
    await router.push('/login')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/dashboard')
  })

  it('admin 角色应能访问系统管理页面', async () => {
    const store = useUserStore()
    await store.login('admin', 'admin123')

    const router = createTestRouter()
    await router.push('/system/users')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/system/users')
  })

  it('shop_admin 角色访问系统管理页面应被重定向到首页', async () => {
    const store = useUserStore()
    await store.login('test', 'test123')

    const router = createTestRouter()
    await router.push('/system/users')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/dashboard')
  })

  it('shop_admin 角色应能访问店铺管理页面', async () => {
    const store = useUserStore()
    await store.login('test', 'test123')

    const router = createTestRouter()
    await router.push('/shop/list')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/shop/list')
  })
})
