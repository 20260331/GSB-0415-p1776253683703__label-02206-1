<template>
  <div class="role-management">
    <div class="page-header">
      <span class="page-title">角色管理</span>
    </div>

    <div class="search-area">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="角色名称">
          <el-input v-model="searchForm.name" placeholder="请输入角色名称" clearable />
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

    <div class="table-area">
      <div class="table-toolbar">
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增角色</el-button>
      </div>
      <el-table :data="tableData" v-loading="tableLoading" stripe border style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="name" label="角色名称" width="140" />
        <el-table-column prop="code" label="角色编码" width="160" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="userCount" label="用户数" width="80" align="center">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ row.userCount }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === '启用' ? 'success' : 'danger'" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="120" />
        <el-table-column label="操作" width="180" align="center" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
              <el-button type="warning" link size="small" @click="handlePermission(row)">权限</el-button>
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
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="80px">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入角色编码" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入描述" />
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

    <!-- 权限弹窗 -->
    <el-dialog v-model="permDialogVisible" title="分配权限" width="480px">
      <el-tree
        :data="permissionTree"
        show-checkbox
        default-expand-all
        node-key="id"
        :default-checked-keys="checkedKeys"
        ref="treeRef"
      />
      <template #footer>
        <el-button @click="permDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePermission">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { mockRoles } from '@/mock/data'

const CACHE_KEY = 'cache_roles'
function loadData() {
  const cached = localStorage.getItem(CACHE_KEY)
  return cached ? JSON.parse(cached) : [...mockRoles]
}
function saveData() {
  localStorage.setItem(CACHE_KEY, JSON.stringify(allData.value))
}

const searchForm = reactive({ name: '', status: '' })
const allData = ref(loadData())
const dialogVisible = ref(false)
const permDialogVisible = ref(false)
const dialogTitle = ref('新增角色')
const submitLoading = ref(false)
const formRef = ref(null)
const treeRef = ref(null)
const editingId = ref(null)
const editingRoleId = ref(null)
const checkedKeys = ref([])

const formData = reactive({ name: '', code: '', description: '', statusBool: true })
const formRules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }]
}

const permissionTree = [
  { id: 1, label: '系统管理', children: [{ id: 11, label: '用户管理' }, { id: 12, label: '角色管理' }] },
  { id: 2, label: '店铺管理', children: [{ id: 21, label: '店铺列表' }] },
  { id: 3, label: '商品管理', children: [{ id: 31, label: '商品列表' }] },
  { id: 4, label: '唯品分销档案', children: [{ id: 41, label: '分销档案' }] }
]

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
  Object.assign(searchForm, { name: '', status: '' })
  pagination.page = 1
  triggerTableLoading()
}

const handleAdd = () => {
  editingId.value = null
  dialogTitle.value = '新增角色'
  Object.assign(formData, { name: '', code: '', description: '', statusBool: true })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  editingId.value = row.id
  dialogTitle.value = '编辑角色'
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
      if (idx !== -1) allData.value[idx] = { ...allData.value[idx], ...formData, status: formData.statusBool ? '启用' : '禁用' }
      ElMessage.success('编辑成功')
    } else {
      allData.value.unshift({ id: allData.value.length + 1, ...formData, status: formData.statusBool ? '启用' : '禁用', userCount: 0, createTime: new Date().toISOString().slice(0, 10) })
      ElMessage.success('新增成功')
    }
    saveData()
    dialogVisible.value = false
    submitLoading.value = false
  }, 500)
}

const handlePermission = (row) => {
  editingRoleId.value = row.id
  // 从角色数据中读取已保存的权限
  checkedKeys.value = row.permissions || []
  permDialogVisible.value = true
}

const handleSavePermission = () => {
  // 获取选中的权限节点（包括半选状态的父节点）
  const checkedNodes = treeRef.value.getCheckedKeys()
  // 更新角色的权限数据
  const idx = allData.value.findIndex(d => d.id === editingRoleId.value)
  if (idx !== -1) {
    allData.value[idx].permissions = checkedNodes
    saveData()
  }
  ElMessage.success('权限保存成功')
  permDialogVisible.value = false
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除角色「${row.name}」？`, '警告', { type: 'error' })
    .then(() => { allData.value = allData.value.filter(d => d.id !== row.id); ElMessage.success('删除成功'); saveData() })
    .catch(() => {})
}
</script>

<style lang="scss" scoped>
.table-toolbar { margin-bottom: 16px; }
</style>
