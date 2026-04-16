import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mockUsers } from '@/mock/data'

/**
 * 从 localStorage 获取用户数据，支持密码重置后的新密码
 * 若无缓存则使用 mock 初始数据
 */
function getUsers() {
  const cached = localStorage.getItem('cache_users')
  return cached ? JSON.parse(cached) : [...mockUsers]
}

/**
 * 用户状态管理 Store
 *
 * 职责：
 * - 管理用户登录/登出状态
 * - 通过 localStorage 持久化 token 和用户信息，支持页面刷新后保持登录
 * - 提供 isLoggedIn 计算属性供路由守卫和组件使用
 */
export const useUserStore = defineStore('user', () => {
  // 从 localStorage 恢复登录状态，实现刷新页面后免重新登录
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))

  /** 是否已登录（基于 token 是否存在判断） */
  const isLoggedIn = computed(() => !!token.value)

  /**
   * 模拟登录
   * @param {string} username - 用户名
   * @param {string} password - 密码
   * @returns {Promise<Object>} 登录成功返回用户信息，失败抛出错误
   *
   * 使用 setTimeout 模拟网络延迟（800ms），
   * 实际项目中应替换为真实的 API 请求（如 axios.post('/api/login', ...)）
   */
  function login(username, password) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 从 localStorage 获取最新用户数据（支持密码重置）
        const users = getUsers()
        const user = users.find(
          u => u.username === username && u.password === password
        )
        if (user) {
          // 生成伪 token（时间戳 + 随机字符串），实际项目中由后端签发 JWT
          const fakeToken = `token_${Date.now()}_${Math.random().toString(36).slice(2)}`
          token.value = fakeToken
          // 角色映射：超级管理员 -> admin，店铺管理员 -> shop_admin
          const role = user.role === '超级管理员' ? 'admin' : 'shop_admin'
          userInfo.value = { username: user.username, name: user.name, role }
          // 持久化到 localStorage，使刷新页面后仍保持登录
          localStorage.setItem('token', fakeToken)
          localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
          resolve(userInfo.value)
        } else {
          reject(new Error('用户名或密码错误'))
        }
      }, 800)
    })
  }

  /**
   * 登出
   * 清除内存中的状态和 localStorage 中的持久化数据
   */
  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  return { token, userInfo, isLoggedIn, login, logout }
})
