<template>
  <div class="shop-management">
    <div class="page-header">
      <span class="page-title">店铺管理</span>
    </div>

    <div class="search-area">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="店铺名">
          <el-input v-model="searchForm.name" placeholder="请输入店铺名" clearable />
        </el-form-item>
        <el-form-item label="品牌">
          <el-select v-model="searchForm.brand" placeholder="请选择品牌" clearable style="width: 140px">
            <el-option v-for="b in brands" :key="b" :label="b" :value="b" />
          </el-select>
        </el-form-item>
        <el-form-item label="渠道">
          <el-select v-model="searchForm.channel" placeholder="请选择渠道" clearable style="width: 140px">
            <el-option v-for="c in channels" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 120px">
            <el-option label="营业中" value="营业中" />
            <el-option label="暂停营业" value="暂停营业" />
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
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增店铺</el-button>
        <el-button type="success" :icon="Download" :loading="exportLoading" @click="handleExport">导出</el-button>
      </div>
      <el-table :data="tableData" v-loading="tableLoading" stripe border style="width: 100%" :header-cell-style="{ background: '#fafafa' }">
        <el-table-column prop="id" label="ID" width="50" align="center" />
        <el-table-column prop="name" label="店铺名" min-width="140" />
        <el-table-column prop="code" label="店铺编码" width="100" />
        <el-table-column prop="sapCode" label="SAP店铺编码" width="120" />
        <el-table-column prop="brandFeeRate" label="品牌费提点" width="100" align="center" />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="channel" label="渠道" width="80" />
        <el-table-column prop="company" label="公司主体" min-width="160" show-overflow-tooltip />
        <el-table-column prop="shortName" label="简称" width="80" />
        <el-table-column prop="settlementMethod" label="财务结算方式" width="110" />
        <el-table-column prop="settlementNote" label="结算说明" min-width="140" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === '营业中' ? 'success' : 'warning'" size="small">{{ row.status }}</el-tag>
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
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="680px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="店铺名" prop="name">
              <el-input v-model="formData.name" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="店铺编码" prop="code">
              <el-input v-model="formData.code" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="SAP编码" prop="sapCode">
              <el-input v-model="formData.sapCode" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌费提点" prop="brandFeeRate">
              <el-input v-model="formData.brandFeeRate" placeholder="如 5">
                <template #append>%</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌" prop="brand">
              <el-select v-model="formData.brand" placeholder="请选择" style="width: 100%">
                <el-option v-for="b in brands" :key="b" :label="b" :value="b" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="渠道" prop="channel">
              <el-select v-model="formData.channel" placeholder="请选择" style="width: 100%">
                <el-option v-for="c in channels" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公司主体" prop="company">
              <el-input v-model="formData.company" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="简称" prop="shortName">
              <el-input v-model="formData.shortName" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结算方式" prop="settlementMethod">
              <el-select v-model="formData.settlementMethod" placeholder="请选择" style="width: 100%">
                <el-option label="月结" value="月结" />
                <el-option label="半月结" value="半月结" />
                <el-option label="季结" value="季结" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
                <el-option label="营业中" value="营业中" />
                <el-option label="暂停营业" value="暂停营业" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="结算说明">
              <el-input v-model="formData.settlementNote" type="textarea" :rows="2" placeholder="请输入结算说明" />
            </el-form-item>
          </el-col>
        </el-row>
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
 * 店铺管理页面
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
import { mockShops } from '@/mock/data'

/** localStorage 缓存 key，用于持久化店铺数据 */
const CACHE_KEY = 'cache_shops'

/** 从 localStorage 加载数据，无缓存时回退到 mock 初始数据 */
function loadData() {
  const cached = localStorage.getItem(CACHE_KEY)
  return cached ? JSON.parse(cached) : [...mockShops]
}

/** 将当前数据快照写入 localStorage，实现浏览器端持久化 */
function saveData() {
  localStorage.setItem(CACHE_KEY, JSON.stringify(allData.value))
}

const brands = ['耐克', '阿迪达斯', '李宁', '安踏', '特步']
const channels = ['天猫', '京东', '唯品会', '拼多多', '抖音']

const searchForm = reactive({ name: '', brand: '', channel: '', status: '' })
const allData = ref(loadData())
const dialogVisible = ref(false)
const dialogTitle = ref('新增店铺')
const submitLoading = ref(false)
const formRef = ref(null)
const editingId = ref(null)
const exportLoading = ref(false)

const formData = reactive({
  name: '', code: '', sapCode: '', brandFeeRate: '', brand: '', channel: '',
  company: '', shortName: '', settlementMethod: '', settlementNote: '', status: '营业中'
})

// 品牌费提点验证：0-100的数字，最多2位小数
const brandFeeRateValidator = (rule, value, callback) => {
  if (!value) {
    callback() // 非必填
  } else if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    callback(new Error('请输入有效数字，最多2位小数'))
  } else {
    const num = parseFloat(value)
    if (num < 0 || num > 100) {
      callback(new Error('品牌费提点范围为0-100'))
    } else {
      callback()
    }
  }
}

// 店铺编码验证：字母、数字、下划线，4-20位
const codeValidator = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入店铺编码'))
  } else if (!/^[a-zA-Z0-9_]{4,20}$/.test(value)) {
    callback(new Error('店铺编码为4-20位字母、数字或下划线'))
  } else {
    callback()
  }
}

// SAP编码验证：字母、数字、横杠，格式如 SAP-A001
const sapCodeValidator = (rule, value, callback) => {
  if (!value) {
    callback() // 非必填
  } else if (!/^[a-zA-Z0-9-]{4,20}$/.test(value)) {
    callback(new Error('SAP编码为4-20位字母、数字或横杠'))
  } else {
    callback()
  }
}

const formRules = {
  name: [
    { required: true, message: '请输入店铺名', trigger: 'blur' },
    { min: 2, max: 50, message: '店铺名长度为2-50个字符', trigger: 'blur' }
  ],
  code: [{ required: true, validator: codeValidator, trigger: 'blur' }],
  sapCode: [{ validator: sapCodeValidator, trigger: 'blur' }],
  brandFeeRate: [{ validator: brandFeeRateValidator, trigger: 'blur' }],
  brand: [{ required: true, message: '请选择品牌', trigger: 'change' }],
  channel: [{ required: true, message: '请选择渠道', trigger: 'change' }],
  company: [{ max: 100, message: '公司主体不超过100个字符', trigger: 'blur' }],
  shortName: [{ max: 20, message: '简称不超过20个字符', trigger: 'blur' }],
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
 * - 精确匹配：品牌、渠道、状态
 * - 模糊匹配：店铺名（includes）
 */
const tableData = computed(() => {
  let data = allData.value
  if (searchForm.name) data = data.filter(d => d.name.includes(searchForm.name))
  if (searchForm.brand) data = data.filter(d => d.brand === searchForm.brand)
  if (searchForm.channel) data = data.filter(d => d.channel === searchForm.channel)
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
  Object.assign(searchForm, { name: '', brand: '', channel: '', status: '' })
  pagination.page = 1
  triggerTableLoading()
}

const handleAdd = () => {
  editingId.value = null
  dialogTitle.value = '新增店铺'
  Object.assign(formData, { name: '', code: '', sapCode: '', brandFeeRate: '', brand: '', channel: '', company: '', shortName: '', settlementMethod: '', settlementNote: '', status: '营业中' })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  editingId.value = row.id
  dialogTitle.value = '编辑店铺'
  Object.assign(formData, {
    ...row,
    brandFeeRate: row.brandFeeRate ? row.brandFeeRate.replace('%', '') : ''
  })
  dialogVisible.value = true
}

/**
 * 提交表单（新增或编辑）
 * - 表单校验通过后，使用 setTimeout 模拟异步请求延迟
 * - 品牌费提点自动补 % 后缀
 * - 新增时 unshift 到数组头部，编辑时原地更新
 * - 操作完成后调用 saveData() 持久化
 */
const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  const submitData = { ...formData }
  if (submitData.brandFeeRate && !submitData.brandFeeRate.endsWith('%')) {
    submitData.brandFeeRate = submitData.brandFeeRate + '%'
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
  ElMessageBox.confirm(`确定删除店铺「${row.name}」？`, '警告', { type: 'error' })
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
    const headers = ['ID', '店铺名', '店铺编码', 'SAP店铺编码', '品牌费提点', '品牌', '渠道', '公司主体', '简称', '财务结算方式', '结算说明', '状态']
    const rows = allData.value.map(d => [d.id, d.name, d.code, d.sapCode, d.brandFeeRate, d.brand, d.channel, d.company, d.shortName, d.settlementMethod, d.settlementNote, d.status])
    const csvContent = '\uFEFF' + [headers, ...rows].map(r => r.map(c => `"${c ?? ''}"`).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `店铺管理_${new Date().toISOString().slice(0, 10)}.csv`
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
