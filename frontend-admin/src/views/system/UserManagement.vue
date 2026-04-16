<template>
  <div class="user-management">
    <div class="page-header">
      <span class="page-title">用户管理</span>
    </div>

    <!-- 搜索区域 -->
    <div class="search-area">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="用户名">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="searchForm.name" placeholder="请输入姓名" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 120px">
            <el-option label="启用" value="启用" />
            <el-option label="禁用" value="禁用" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 表格区域 -->
    <div class="table-area">
      <div class="table-toolbar">
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增用户</el-button>
      </div>
      <el-table :data="tableData" v-loading="tableLoading" stripe border style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="phone" label="手机号" width="140" />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ row.role }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === '启用' ? 'success' : 'danger'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="120" />
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
              <el-button type="warning" link size="small" @click="handleResetPwd(row)">重置密码</el-button>
              <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="520px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formData.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="formData.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="formData.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="超级管理员" value="超级管理员" />
            <el-option label="店铺管理员" value="店铺管理员" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="formData.statusBool" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { mockUsers } from '@/mock/data'

const CACHE_KEY = 'cache_users'
function loadData() {
  const cached = localStorage.getItem(CACHE_KEY)
  return cached ? JSON.parse(cached) : [...mockUsers]
}
function saveData() {
  localStorage.setItem(CACHE_KEY, JSON.stringify(allData.value))
}

const searchForm = reactive({ username: '', name: '', status: '' })
const allData = ref(loadData())
const dialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const submitLoading = ref(false)
const formRef = ref(null)
const editingId = ref(null)

const formData = reactive({
  username: '', name: '', phone: '', email: '', role: '', statusBool: true
})

const phoneValidator = (rule, value, callback) => {
  if (value && !/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('请输入正确的手机号'))
  } else {
    callback()
  }
}
const emailValidator = (rule, value, callback) => {
  if (value && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) {
    callback(new Error('请输入正确的邮箱地址'))
  } else {
    callback()
  }
}

const formRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ validator: phoneValidator, trigger: 'blur' }],
  email: [{ validator: emailValidator, trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const pagination = reactive({ page: 1, size: 10, total: 0 })
const tableLoading = ref(false)
let loadingTimer = null

const triggerTableLoading = () => {
  tableLoading.value = true
  if (loadingTimer) {
    clearTimeout(loadingTimer)
  }
  loadingTimer = setTimeout(() => {
    tableLoading.value = false
    loadingTimer = null
  }, 350)
}

const tableData = computed(() => {
  let data = allData.value
  if (searchForm.username) data = data.filter(d => d.username.includes(searchForm.username))
  if (searchForm.name) data = data.filter(d => d.name.includes(searchForm.name))
  if (searchForm.status) data = data.filter(d => d.status === searchForm.status)
  pagination.total = data.length
  const start = (pagination.page - 1) * pagination.size
  return data.slice(start, start + pagination.size)
})

watch(() => [pagination.page, pagination.size], (next, prev) => {
  if (!prev) return
  if (next[0] !== prev[0] || next[1] !== prev[1]) {
    triggerTableLoading()
  }
})

onMounted(() => {
  triggerTableLoading()
})

onBeforeUnmount(() => {
  if (loadingTimer) {
    clearTimeout(loadingTimer)
  }
})

const handleSearch = () => {
  pagination.page = 1
  triggerTableLoading()
}
const handleReset = () => {
  Object.assign(searchForm, { username: '', name: '', status: '' })
  pagination.page = 1
  triggerTableLoading()
}

const handleAdd = () => {
  editingId.value = null
  dialogTitle.value = '新增用户'
  Object.assign(formData, { username: '', name: '', phone: '', email: '', role: '', statusBool: true })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  editingId.value = row.id
  dialogTitle.value = '编辑用户'
  Object.assign(formData, { ...row, statusBool: row.status === '启用' })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  setTimeout(() => {
    if (editingId.value) {
      const idx = allData.value.findIndex(d => d.id === editingId.value)
      if (idx !== -1) {
        allData.value[idx] = { ...allData.value[idx], ...formData, status: formData.statusBool ? '启用' : '禁用' }
      }
      ElMessage.success('编辑成功')
    } else {
      allData.value.unshift({
        id: allData.value.length + 1,
        ...formData,
        status: formData.statusBool ? '启用' : '禁用',
        createTime: new Date().toISOString().slice(0, 10)
      })
      ElMessage.success('新增成功')
    }
    saveData()
    dialogVisible.value = false
    submitLoading.value = false
  }, 500)
}

const handleResetPwd = (row) => {
  ElMessageBox.confirm(`确定重置用户「${row.name}」的密码？重置后密码为：123456`, '提示', { type: 'warning' })
    .then(() => {
      // 实际更新用户密码
      const idx = allData.value.findIndex(d => d.id === row.id)
      if (idx !== -1) {
        allData.value[idx].password = '123456'
        saveData()
      }
      ElMessage.success('密码已重置为默认密码：123456')
    })
    .catch(() => {})
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除用户「${row.name}」？`, '警告', { type: 'error' })
    .then(() => {
      allData.value = allData.value.filter(d => d.id !== row.id)
      ElMessage.success('删除成功')
      saveData()
    })
    .catch(() => {})
}
</script>

<style lang="scss" scoped>
.table-toolbar {
  margin-bottom: 16px;
}
</style>
