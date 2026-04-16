import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '@/store/user'

/**
 * 用户 Store 单元测试
 * 覆盖：登录成功/失败、登出、localStorage 持久化
 */
describe('useUserStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('初始状态应为未登录', () => {
    const store = useUserStore()
    expect(store.isLoggedIn).toBe(false)
    expect(store.token).toBe('')
    expect(store.userInfo).toBeNull()
  })

  it('使用正确的账号密码应登录成功', async () => {
    const store = useUserStore()
    const user = await store.login('admin', 'admin123')

    expect(user.username).toBe('admin')
    expect(user.role).toBe('admin')
    expect(store.isLoggedIn).toBe(true)
    expect(store.token).toBeTruthy()
    // 验证 localStorage 持久化
    expect(localStorage.getItem('token')).toBe(store.token)
    expect(JSON.parse(localStorage.getItem('userInfo'))).toEqual(store.userInfo)
  })

  it('使用错误的密码应登录失败', async () => {
    const store = useUserStore()
    await expect(store.login('admin', 'wrong')).rejects.toThrow('用户名或密码错误')
    expect(store.isLoggedIn).toBe(false)
  })

  it('shop_admin 角色应正确登录', async () => {
    const store = useUserStore()
    const user = await store.login('test', 'test123')

    expect(user.role).toBe('shop_admin')
    expect(store.isLoggedIn).toBe(true)
  })

  it('登出后应清除所有状态和 localStorage', async () => {
    const store = useUserStore()
    await store.login('admin', 'admin123')
    expect(store.isLoggedIn).toBe(true)

    store.logout()

    expect(store.isLoggedIn).toBe(false)
    expect(store.token).toBe('')
    expect(store.userInfo).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('userInfo')).toBeNull()
  })

  it('应从 localStorage 恢复登录状态', () => {
    // 模拟之前已登录的状态
    localStorage.setItem('token', 'existing_token')
    localStorage.setItem('userInfo', JSON.stringify({ username: 'admin', name: '系统管理员', role: 'admin' }))

    // 重新创建 pinia 和 store，模拟页面刷新
    setActivePinia(createPinia())
    const store = useUserStore()

    expect(store.isLoggedIn).toBe(true)
    expect(store.token).toBe('existing_token')
    expect(store.userInfo.username).toBe('admin')
  })
})
