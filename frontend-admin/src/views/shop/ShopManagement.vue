<template>
  <div class="shop_management">
    <div class="page_header">
      <span class="page_title">店铺管理</span>
    </div>

    <div class="search_area">
      <el-form :inline="true" :model="search_form">
        <el-form-item label="关键词">
          <el-input
            v-model="search_form.keyword"
            placeholder="店铺名/编码/SAP编码"
            clearable
            style="width: 200px"
            @input="handle_search_debounced"
          />
        </el-form-item>
        <el-form-item label="品牌">
          <el-select v-model="search_form.brand" placeholder="全部品牌" clearable style="width: 120px" @change="handle_search">
            <el-option v-for="b in brands" :key="b" :label="b" :value="b" />
          </el-select>
        </el-form-item>
        <el-form-item label="渠道">
          <el-select v-model="search_form.channel" placeholder="全部渠道" clearable style="width: 120px" @change="handle_search">
            <el-option v-for="c in channels" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="search_form.status" placeholder="全部状态" clearable style="width: 100px" @change="handle_search">
            <el-option label="营业中" value="营业中" />
            <el-option label="暂停营业" value="暂停营业" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button :icon="Refresh" @click="handle_reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="quick_filters">
      <el-tag
        v-for="tag in quick_filters"
        :key="tag.value"
        :type="active_filter === tag.value ? 'primary' : 'info'"
        class="filter_tag"
        @click="handle_quick_filter(tag.value)"
      >
        {{ tag.label }} ({{ tag.count }})
      </el-tag>
    </div>

    <div class="table_area">
      <div class="table_toolbar">
        <el-button type="primary" :icon="Plus" @click="handle_add">新增店铺</el-button>
        <el-button type="success" :icon="Download" :loading="export_loading" @click="handle_export">导出</el-button>
      </div>
      <el-table
        :data="table_data"
        v-loading="table_loading"
        stripe
        border
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa' }"
        row-key="id"
        :expand-row-keys="expand_keys"
        @expand-change="handle_expand_change"
      >
        <el-table-column type="expand" width="50">
          <template #default="{ row }">
            <div class="expand_content">
              <div class="expand_item">
                <span class="label">SAP店铺编码：</span>
                <span class="value">{{ row.sap_code || '-' }}</span>
              </div>
              <div class="expand_item">
                <span class="label">公司主体：</span>
                <span class="value">{{ row.company || '-' }}</span>
              </div>
              <div class="expand_item">
                <span class="label">简称：</span>
                <span class="value">{{ row.short_name || '-' }}</span>
              </div>
              <div class="expand_item">
                <span class="label">财务结算方式：</span>
                <span class="value">{{ row.settlement_method || '-' }}</span>
              </div>
              <div class="expand_item">
                <span class="label">结算说明：</span>
                <span class="value">{{ row.settlement_note || '-' }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="name" label="店铺名" min-width="160">
          <template #default="{ row }">
            <div class="shop_name_cell">
              <span class="shop_name">{{ row.name }}</span>
              <el-tag size="small" type="info" class="shop_code">{{ row.code }}</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="brand" label="品牌" width="90" />
        <el-table-column prop="channel" label="渠道" width="80" />
        <el-table-column prop="brand_fee_rate" label="品牌费提点" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === '营业中' ? 'success' : 'warning'" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row }">
            <div class="table_actions">
              <el-button type="primary" link size="small" @click="handle_edit(row)">编辑</el-button>
              <el-button type="success" link size="small" @click="handle_copy(row)">复制</el-button>
              <el-button type="danger" link size="small" @click="handle_delete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination_wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </div>

    <el-drawer
      v-model="drawer_visible"
      :title="drawer_title"
      size="600px"
      :before-close="handle_drawer_close"
      destroy-on-close
    >
      <el-form ref="form_ref" :model="form_data" :rules="form_rules" label-width="110px">
        <div class="form_section">
          <div class="section_title">基本信息</div>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="店铺名" prop="name">
                <el-input v-model="form_data.name" placeholder="请输入店铺名" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="店铺编码" prop="code">
                <el-input v-model="form_data.code" placeholder="字母数字下划线" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="SAP编码" prop="sap_code">
                <el-input v-model="form_data.sap_code" placeholder="SAP店铺编码" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="简称" prop="short_name">
                <el-input v-model="form_data.short_name" placeholder="店铺简称" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form_section">
          <div class="section_title">品牌渠道</div>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="品牌" prop="brand">
                <el-select v-model="form_data.brand" placeholder="请选择品牌" style="width: 100%">
                  <el-option v-for="b in brands" :key="b" :label="b" :value="b" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="渠道" prop="channel">
                <el-select v-model="form_data.channel" placeholder="请选择渠道" style="width: 100%">
                  <el-option v-for="c in channels" :key="c" :label="c" :value="c" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="品牌费提点" prop="brand_fee_rate">
                <el-input v-model="form_data.brand_fee_rate" placeholder="如 5">
                  <template #append>%</template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="状态" prop="status">
                <el-select v-model="form_data.status" placeholder="请选择" style="width: 100%">
                  <el-option label="营业中" value="营业中" />
                  <el-option label="暂停营业" value="暂停营业" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form_section">
          <div class="section_title">财务信息</div>
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="公司主体" prop="company">
                <el-input v-model="form_data.company" placeholder="请输入公司全称" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="结算方式" prop="settlement_method">
                <el-select v-model="form_data.settlement_method" placeholder="请选择" style="width: 100%">
                  <el-option label="月结" value="月结" />
                  <el-option label="半月结" value="半月结" />
                  <el-option label="季结" value="季结" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="结算说明" prop="settlement_note">
                <el-input v-model="form_data.settlement_note" type="textarea" :rows="3" placeholder="请输入结算说明" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>
      <template #footer>
        <div class="drawer_footer">
          <el-button @click="drawer_visible = false">取消</el-button>
          <el-button type="primary" :loading="submit_loading" @click="handle_submit">保存</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
/**
 * 店铺管理页面
 *
 * 功能特性：
 * 1. 关键词实时搜索（店铺名、编码、SAP编码）
 * 2. 快捷筛选标签（全部、营业中、暂停营业、各渠道）
 * 3. 表格展开行显示详细信息
 * 4. 抽屉式表单（替代弹窗，减少切换）
 * 5. 复制新增功能
 * 6. 表单分区域布局
 *
 * 数据持久化：localStorage
 */
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Plus, Download } from '@element-plus/icons-vue'
import { mock_shops } from '@/mock/data'

const CACHE_KEY = 'cache_shops'

const brands = ['耐克', '阿迪达斯', '李宁', '安踏', '特步']
const channels = ['天猫', '京东', '唯品会', '拼多多', '抖音']

const search_form = reactive({
  keyword: '',
  brand: '',
  channel: '',
  status: ''
})

const all_data = ref(load_data())
const drawer_visible = ref(false)
const drawer_title = ref('新增店铺')
const submit_loading = ref(false)
const form_ref = ref(null)
const editing_id = ref(null)
const export_loading = ref(false)
const table_loading = ref(false)
const expand_keys = ref([])
const active_filter = ref('all')
let search_timer = null
let loading_timer = null

const form_data = reactive({
  name: '',
  code: '',
  sap_code: '',
  brand_fee_rate: '',
  brand: '',
  channel: '',
  company: '',
  short_name: '',
  settlement_method: '',
  settlement_note: '',
  status: '营业中'
})

/**
 * 字段映射（camelCase 到 snake_case）
 * @type {Object<string, string>}
 */
const field_mapping = {
  sapCode: 'sap_code',
  brandFeeRate: 'brand_fee_rate',
  settlementMethod: 'settlement_method',
  settlementNote: 'settlement_note',
  shortName: 'short_name'
}

/**
 * 迁移单条数据的字段名
 * @param {Object} item - 原始数据
 * @returns {Object} 迁移后的数据
 */
function migrate_item(item) {
  const result = { ...item }
  for (const [old_key, new_key] of Object.entries(field_mapping)) {
    if (old_key in result && !(new_key in result)) {
      result[new_key] = result[old_key]
    }
  }
  return result
}

/**
 * 从 localStorage 加载数据并处理兼容性
 * @returns {Array} 店铺数据列表
 */
function load_data() {
  const cached = localStorage.getItem(CACHE_KEY)
  if (cached) {
    const data = JSON.parse(cached)
    const migrated = data.map(migrate_item)
    if (JSON.stringify(migrated) !== JSON.stringify(data)) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(migrated))
    }
    return migrated
  }
  return [...mock_shops]
}

/**
 * 保存数据到 localStorage
 * @returns {void}
 */
function save_data() {
  localStorage.setItem(CACHE_KEY, JSON.stringify(all_data.value))
}

/**
 * 触发表格加载动画
 * @returns {void}
 */
function trigger_table_loading() {
  table_loading.value = true
  if (loading_timer) {
    clearTimeout(loading_timer)
  }
  loading_timer = setTimeout(() => {
    table_loading.value = false
    loading_timer = null
  }, 300)
}

/**
 * 快捷筛选统计
 * @type {Array<{label: string, value: string, count: number}>}
 */
const quick_filters = computed(() => {
  const data = all_data.value
  return [
    { label: '全部', value: 'all', count: data.length },
    { label: '营业中', value: '营业中', count: data.filter(d => d.status === '营业中').length },
    { label: '暂停营业', value: '暂停营业', count: data.filter(d => d.status === '暂停营业').length },
    { label: '天猫', value: '天猫', count: data.filter(d => d.channel === '天猫').length },
    { label: '京东', value: '京东', count: data.filter(d => d.channel === '京东').length }
  ]
})

/**
 * 表格数据（含搜索过滤和分页）
 * @type {Array}
 */
const table_data = computed(() => {
  let data = all_data.value

  if (search_form.keyword) {
    const kw = search_form.keyword.toLowerCase()
    data = data.filter(d =>
      (d.name && d.name.toLowerCase().includes(kw)) ||
      (d.code && d.code.toLowerCase().includes(kw)) ||
      (d.sap_code && d.sap_code.toLowerCase().includes(kw))
    )
  }

  if (search_form.brand) {
    data = data.filter(d => d.brand === search_form.brand)
  }

  if (search_form.channel) {
    data = data.filter(d => d.channel === search_form.channel)
  }

  if (search_form.status) {
    data = data.filter(d => d.status === search_form.status)
  }

  pagination.total = data.length
  const start = (pagination.page - 1) * pagination.size
  return data.slice(start, start + pagination.size)
})

const pagination = reactive({ page: 1, size: 10, total: 0 })

/**
 * 品牌费提点验证器
 * @param {Object} rule - 验证规则
 * @param {string} value - 输入值
 * @param {Function} callback - 回调函数
 * @returns {void}
 */
const brand_fee_rate_validator = (rule, value, callback) => {
  if (!value) {
    callback()
  } else if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    callback(new Error('请输入有效数字，最多2位小数'))
  } else {
    const num = parseFloat(value)
    if (num < 0 || num > 100) {
      callback(new Error('范围为0-100'))
    } else {
      callback()
    }
  }
}

/**
 * 店铺编码验证器
 * @param {Object} rule - 验证规则
 * @param {string} value - 输入值
 * @param {Function} callback - 回调函数
 * @returns {void}
 */
const code_validator = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入店铺编码'))
  } else if (!/^[a-zA-Z0-9_]{4,20}$/.test(value)) {
    callback(new Error('4-20位字母、数字或下划线'))
  } else {
    callback()
  }
}

/**
 * SAP编码验证器
 * @param {Object} rule - 验证规则
 * @param {string} value - 输入值
 * @param {Function} callback - 回调函数
 * @returns {void}
 */
const sap_code_validator = (rule, value, callback) => {
  if (!value) {
    callback()
  } else if (!/^[a-zA-Z0-9-]{4,20}$/.test(value)) {
    callback(new Error('4-20位字母、数字或横杠'))
  } else {
    callback()
  }
}

const form_rules = {
  name: [
    { required: true, message: '请输入店铺名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度为2-50个字符', trigger: 'blur' }
  ],
  code: [{ required: true, validator: code_validator, trigger: 'blur' }],
  sap_code: [{ validator: sap_code_validator, trigger: 'blur' }],
  brand_fee_rate: [{ validator: brand_fee_rate_validator, trigger: 'blur' }],
  brand: [{ required: true, message: '请选择品牌', trigger: 'change' }],
  channel: [{ required: true, message: '请选择渠道', trigger: 'change' }],
  company: [{ max: 100, message: '不超过100个字符', trigger: 'blur' }],
  short_name: [{ max: 20, message: '不超过20个字符', trigger: 'blur' }],
  settlement_method: [{ required: true, message: '请选择结算方式', trigger: 'change' }]
}

/**
 * 处理快捷筛选点击
 * @param {string} value - 筛选值
 * @returns {void}
 */
function handle_quick_filter(value) {
  active_filter.value = value
  if (value === 'all') {
    search_form.status = ''
    search_form.channel = ''
  } else if (value === '营业中' || value === '暂停营业') {
    search_form.status = value
    search_form.channel = ''
  } else {
    search_form.channel = value
    search_form.status = ''
  }
  pagination.page = 1
  trigger_table_loading()
}

/**
 * 处理搜索
 * @returns {void}
 */
function handle_search() {
  pagination.page = 1
  active_filter.value = ''
  trigger_table_loading()
}

/**
 * 防抖搜索
 * @returns {void}
 */
function handle_search_debounced() {
  if (search_timer) {
    clearTimeout(search_timer)
  }
  search_timer = setTimeout(() => {
    handle_search()
  }, 300)
}

/**
 * 重置搜索条件
 * @returns {void}
 */
function handle_reset() {
  Object.assign(search_form, { keyword: '', brand: '', channel: '', status: '' })
  active_filter.value = 'all'
  pagination.page = 1
  trigger_table_loading()
}

/**
 * 处理展开行变化
 * @param {Object} row - 当前操作的行
 * @param {Array} expanded_rows - 所有展开的行
 * @returns {void}
 */
function handle_expand_change(row, expanded_rows) {
  expand_keys.value = expanded_rows.map(r => r.id)
}

/**
 * 新增店铺
 * @returns {void}
 */
function handle_add() {
  editing_id.value = null
  drawer_title.value = '新增店铺'
  reset_form_data()
  drawer_visible.value = true
}

/**
 * 编辑店铺
 * @param {Object} row - 店铺数据行
 * @returns {void}
 */
function handle_edit(row) {
  editing_id.value = row.id
  drawer_title.value = '编辑店铺'
  Object.assign(form_data, {
    ...row,
    brand_fee_rate: row.brand_fee_rate ? row.brand_fee_rate.replace('%', '') : ''
  })
  drawer_visible.value = true
}

/**
 * 复制新增店铺
 * @param {Object} row - 店铺数据行
 * @returns {void}
 */
function handle_copy(row) {
  editing_id.value = null
  drawer_title.value = '复制新增'
  Object.assign(form_data, {
    ...row,
    id: undefined,
    code: row.code + '_copy',
    name: row.name + ' (副本)',
    brand_fee_rate: row.brand_fee_rate ? row.brand_fee_rate.replace('%', '') : ''
  })
  drawer_visible.value = true
}

/**
 * 重置表单数据
 * @returns {void}
 */
function reset_form_data() {
  Object.assign(form_data, {
    name: '',
    code: '',
    sap_code: '',
    brand_fee_rate: '',
    brand: '',
    channel: '',
    company: '',
    short_name: '',
    settlement_method: '',
    settlement_note: '',
    status: '营业中'
  })
}

/**
 * 关闭抽屉前回调
 * @param {Function} done - 关闭回调
 * @returns {void}
 */
function handle_drawer_close(done) {
  if (submit_loading.value) {
    done()
    return
  }
  done()
}

/**
 * 提交表单
 * @returns {Promise<void>}
 */
async function handle_submit() {
  const valid = await form_ref.value.validate().catch(() => false)
  if (!valid) return

  submit_loading.value = true
  const submit_data = { ...form_data }

  if (submit_data.brand_fee_rate && !submit_data.brand_fee_rate.endsWith('%')) {
    submit_data.brand_fee_rate = submit_data.brand_fee_rate + '%'
  }

  setTimeout(() => {
    if (editing_id.value) {
      const idx = all_data.value.findIndex(d => d.id === editing_id.value)
      if (idx !== -1) {
        all_data.value[idx] = { ...all_data.value[idx], ...submit_data }
      }
      ElMessage.success('编辑成功')
    } else {
      all_data.value.unshift({ id: Date.now(), ...submit_data })
      ElMessage.success('新增成功')
    }
    save_data()
    drawer_visible.value = false
    submit_loading.value = false
  }, 500)
}

/**
 * 删除店铺
 * @param {Object} row - 店铺数据行
 * @returns {void}
 */
function handle_delete(row) {
  ElMessageBox.confirm(`确定删除店铺「${row.name}」？`, '警告', { type: 'warning' })
    .then(() => {
      all_data.value = all_data.value.filter(d => d.id !== row.id)
      ElMessage.success('删除成功')
      save_data()
    })
    .catch(() => {})
}

/**
 * 导出CSV
 * @returns {void}
 */
function handle_export() {
  export_loading.value = true
  try {
    const headers = ['ID', '店铺名', '店铺编码', 'SAP店铺编码', '品牌费提点', '品牌', '渠道', '公司主体', '简称', '财务结算方式', '结算说明', '状态']
    const rows = all_data.value.map(d => [
      d.id, d.name, d.code, d.sap_code, d.brand_fee_rate, d.brand, d.channel,
      d.company, d.short_name, d.settlement_method, d.settlement_note, d.status
    ])
    const csv_content = '\uFEFF' + [headers, ...rows].map(r => r.map(c => `"${c ?? ''}"`).join(',')).join('\n')
    const blob = new Blob([csv_content], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `店铺管理_${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败')
  } finally {
    export_loading.value = false
  }
}

watch(() => [pagination.page, pagination.size], () => {
  trigger_table_loading()
})

onMounted(() => {
  trigger_table_loading()
})

onBeforeUnmount(() => {
  if (loading_timer) clearTimeout(loading_timer)
  if (search_timer) clearTimeout(search_timer)
})
</script>

<style lang="scss" scoped>
.quick_filters {
  margin-bottom: 16px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  .filter_tag {
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      transform: translateY(-1px);
    }
  }
}

.table_toolbar {
  margin-bottom: 16px;
  display: flex;
  gap: 8px;
}

.shop_name_cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;

  .shop_name {
    font-weight: 500;
  }

  .shop_code {
    font-size: 11px;
  }
}

.expand_content {
  padding: 12px;
  background: #fafafa;
  border-radius: 4px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px 24px;

  .expand_item {
    display: flex;
    gap: 8px;

    .label {
      color: #909399;
      white-space: nowrap;
    }

    .value {
      color: #303133;
    }
  }
}

.table_actions {
  display: flex;
  gap: 4px;
  justify-content: center;
}

.form_section {
  margin-bottom: 24px;

  .section_title {
    font-size: 15px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid #ebeef5;
  }
}

.drawer_footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #ebeef5;
}

.pagination_wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
