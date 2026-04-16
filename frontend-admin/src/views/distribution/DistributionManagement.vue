<template>
  <div class="distribution-management">
    <div class="page-header">
      <span class="page-title">唯品分销档案</span>
    </div>

    <div class="search-area">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="品牌名称">
          <el-select v-model="searchForm.brandName" placeholder="请选择品牌" clearable style="width: 140px">
            <el-option v-for="b in brands" :key="b" :label="b" :value="b" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouse" placeholder="请选择仓库" clearable style="width: 140px">
            <el-option v-for="w in warehouses" :key="w" :label="w" :value="w" />
          </el-select>
        </el-form-item>
        <el-form-item label="联营商名称">
          <el-input v-model="searchForm.partnerName" placeholder="请输入联营商名称" clearable />
        </el-form-item>
        <el-form-item label="结算方式">
          <el-select v-model="searchForm.settlementMethod" placeholder="请选择" clearable style="width: 120px">
            <el-option label="月结" value="月结" />
            <el-option label="半月结" value="半月结" />
            <el-option label="季结" value="季结" />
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
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增档案</el-button>
        <el-button type="success" :icon="Download" :loading="exportLoading" @click="handleExport">导出</el-button>
      </div>
      <el-table :data="tableData" v-loading="tableLoading" stripe border style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="brandName" label="品牌名称" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ row.brandName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warehouse" label="仓库" width="100" />
        <el-table-column prop="partnerName" label="联营商名称" min-width="140" />
        <el-table-column prop="shareRatio" label="分成比例" width="100" align="center">
          <template #default="{ row }">
            <span style="color: #e6a23c; font-weight: 600;">{{ row.shareRatio }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="distributionRatio" label="分销比例" width="100" align="center">
          <template #default="{ row }">
            <span style="color: #409eff; font-weight: 600;">{{ row.distributionRatio }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="settlementMethod" label="结算方式" width="100">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ row.settlementMethod }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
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
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="品牌名称" prop="brandName">
          <el-select v-model="formData.brandName" placeholder="请选择品牌" style="width: 100%">
            <el-option v-for="b in brands" :key="b" :label="b" :value="b" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库" prop="warehouse">
          <el-select v-model="formData.warehouse" placeholder="请选择仓库" style="width: 100%">
            <el-option v-for="w in warehouses" :key="w" :label="w" :value="w" />
          </el-select>
        </el-form-item>
        <el-form-item label="联营商名称" prop="partnerName">
          <el-input v-model="formData.partnerName" placeholder="请输入联营商名称" />
        </el-form-item>
        <el-form-item label="分成比例" prop="shareRatio">
          <el-input v-model="formData.shareRatio" placeholder="如 30%">
            <template #append>%</template>
          </el-input>
        </el-form-item>
        <el-form-item label="分销比例" prop="distributionRatio">
          <el-input v-model="formData.distributionRatio" placeholder="如 70%">
            <template #append>%</template>
          </el-input>
        </el-form-item>
        <el-form-item label="结算方式" prop="settlementMethod">
          <el-select v-model="formData.settlementMethod" placeholder="请选择" style="width: 100%">
            <el-option label="月结" value="月结" />
            <el-option label="半月结" value="半月结" />
            <el-option label="季结" value="季结" />
          </el-select>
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
/**
 * 唯品分销档案管理页面
 *
 * 数据流：
 * 1. 初始化时从 localStorage 加载数据，若无缓存则使用 mock/data.js 中的初始数据
 * 2. 增删改操作后调用 saveData() 将最新数据同步写入 localStorage
 * 3. 搜索/分页通过 computed 实时过滤，不修改原始数据
 *
 * 功能：搜索筛选、分页、新增、编辑、删除、CSV 导出
 */
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Download } from '@element-plus/icons-vue'
import { mockDistributions } from '@/mock/data'

/** localStorage 缓存 key，用于持久化分销档案数据 */
const CACHE_KEY = 'cache_distributions'

/** 从 localStorage 加载数据，无缓存时回退到 mock 初始数据 */
function loadData() {
  const cached = localStorage.getItem(CACHE_KEY)
  return cached ? JSON.parse(cached) : [...mockDistributions]
}

/** 将当前数据快照写入 localStorage，实现浏览器端持久化 */
function saveData() {
  localStorage.setItem(CACHE_KEY, JSON.stringify(allData.value))
}

const brands = ['耐克', '阿迪达斯', '李宁', '安踏', '特步']
const warehouses = ['华南仓', '华东仓', '华北仓']

const searchForm = reactive({ brandName: '', warehouse: '', partnerName: '', settlementMethod: '' })
const allData = ref(loadData())
const dialogVisible = ref(false)
const dialogTitle = ref('新增档案')
const submitLoading = ref(false)
const formRef = ref(null)
const editingId = ref(null)
const exportLoading = ref(false)

const formData = reactive({ brandName: '', warehouse: '', partnerName: '', shareRatio: '', distributionRatio: '', settlementMethod: '' })

// 联营商名称验证：2-50个字符
const partnerNameValidator = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入联营商名称'))
  } else if (value.length < 2 || value.length > 50) {
    callback(new Error('联营商名称长度为2-50个字符'))
  } else {
    callback()
  }
}

// 比例验证：0-100的数字，最多2位小数
const ratioValidator = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入比例'))
  } else if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    callback(new Error('请输入有效数字，最多2位小数'))
  } else {
    const num = parseFloat(value)
    if (num < 0 || num > 100) {
      callback(new Error('比例范围为0-100'))
    } else {
      callback()
    }
  }
}

const formRules = {
  brandName: [{ required: true, message: '请选择品牌', trigger: 'change' }],
  warehouse: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  partnerName: [{ required: true, validator: partnerNameValidator, trigger: 'blur' }],
  shareRatio: [{ required: true, validator: ratioValidator, trigger: 'blur' }],
  distributionRatio: [{ required: true, validator: ratioValidator, trigger: 'blur' }],
  settlementMethod: [{ required: true, message: '请选择结算方式', trigger: 'change' }]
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

/**
 * 表格展示数据（计算属性）
 * 根据搜索条件实时过滤 allData，并进行前端分页
 * - 精确匹配：品牌名称、仓库、结算方式
 * - 模糊匹配：联营商名称（includes）
 */
const tableData = computed(() => {
  let data = allData.value
  if (searchForm.brandName) data = data.filter(d => d.brandName === searchForm.brandName)
  if (searchForm.warehouse) data = data.filter(d => d.warehouse === searchForm.warehouse)
  if (searchForm.partnerName) data = data.filter(d => d.partnerName.includes(searchForm.partnerName))
  if (searchForm.settlementMethod) data = data.filter(d => d.settlementMethod === searchForm.settlementMethod)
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
  Object.assign(searchForm, { brandName: '', warehouse: '', partnerName: '', settlementMethod: '' })
  pagination.page = 1
  triggerTableLoading()
}

const handleAdd = () => {
  editingId.value = null
  dialogTitle.value = '新增档案'
  Object.assign(formData, { brandName: '', warehouse: '', partnerName: '', shareRatio: '', distributionRatio: '', settlementMethod: '' })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  editingId.value = row.id
  dialogTitle.value = '编辑档案'
  Object.assign(formData, {
    ...row,
    shareRatio: row.shareRatio ? row.shareRatio.replace('%', '') : '',
    distributionRatio: row.distributionRatio ? row.distributionRatio.replace('%', '') : ''
  })
  dialogVisible.value = true
}

/**
 * 提交表单（新增或编辑）
 * - 表单校验通过后，使用 setTimeout 模拟异步请求延迟
 * - 分成比例和分销比例自动补 % 后缀
 * - 新增时 unshift 到数组头部，编辑时原地更新
 * - 操作完成后调用 saveData() 持久化
 */
const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  // 自动补 % 后缀
  const submitData = { ...formData }
  if (submitData.shareRatio && !submitData.shareRatio.endsWith('%')) {
    submitData.shareRatio = submitData.shareRatio + '%'
  }
  if (submitData.distributionRatio && !submitData.distributionRatio.endsWith('%')) {
    submitData.distributionRatio = submitData.distributionRatio + '%'
  }
  setTimeout(() => {
    if (editingId.value) {
      const idx = allData.value.findIndex(d => d.id === editingId.value)
      if (idx !== -1) allData.value[idx] = { ...allData.value[idx], ...submitData }
      ElMessage.success('编辑成功')
    } else {
      allData.value.unshift({ id: allData.value.length + 1, ...submitData })
      ElMessage.success('新增成功')
    }
    saveData()
    dialogVisible.value = false
    submitLoading.value = false
  }, 500)
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除该分销档案？`, '警告', { type: 'error' })
    .then(() => { allData.value = allData.value.filter(d => d.id !== row.id); ElMessage.success('删除成功'); saveData() })
    .catch(() => {})
}

/**
 * 导出 CSV
 * - 使用 BOM (\uFEFF) 确保 Excel 正确识别 UTF-8 编码
 * - 通过创建临时 <a> 标签触发浏览器下载
 * - 导出完成后释放 ObjectURL 避免内存泄漏
 */
const handleExport = () => {
  exportLoading.value = true
  try {
    const headers = ['ID', '品牌名称', '仓库', '联营商名称', '分成比例', '分销比例', '结算方式']
    const rows = allData.value.map(d => [d.id, d.brandName, d.warehouse, d.partnerName, d.shareRatio, d.distributionRatio, d.settlementMethod])
    const csvContent = '\uFEFF' + [headers, ...rows].map(r => r.map(c => `"${c ?? ''}"`).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `分销档案_${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败')
  } finally {
    exportLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.table-toolbar {
  margin-bottom: 16px;
  display: flex;
  gap: 8px;
}
</style>
