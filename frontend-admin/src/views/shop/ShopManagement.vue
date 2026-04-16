<template>
  <div class="shop-management">
    <div class="page-header">
      <span class="page-title">店铺管理</span>
      <div class="header-stats">
        <div class="stat-item">
          <span class="stat-value">{{ stats.total }}</span>
          <span class="stat-label">总店铺</span>
        </div>
        <div class="stat-item">
          <span class="stat-value active">{{ stats.active }}</span>
          <span class="stat-label">营业中</span>
        </div>
        <div class="stat-item">
          <span class="stat-value inactive">{{ stats.inactive }}</span>
          <span class="stat-label">已暂停</span>
        </div>
      </div>
    </div>

    <div class="search-area">
      <el-form :inline="true" :model="search_form" class="search-form">
        <div class="search-row">
          <el-form-item label="关键词">
            <el-input
              v-model="search_form.keyword"
              placeholder="店铺名/编码/SAP编码"
              clearable
              style="width: 220px"
              @keyup.enter="handle_search"
            />
          </el-form-item>
          <el-form-item label="品牌">
            <el-select v-model="search_form.brand" placeholder="全部" clearable style="width: 120px">
              <el-option v-for="b in brands" :key="b" :label="b" :value="b" />
            </el-select>
          </el-form-item>
          <el-form-item label="渠道">
            <el-select v-model="search_form.channel" placeholder="全部" clearable style="width: 120px">
              <el-option v-for="c in channels" :key="c" :label="c" :value="c" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="search_form.status" placeholder="全部" clearable style="width: 100px">
              <el-option label="营业中" value="营业中" />
              <el-option label="暂停营业" value="暂停营业" />
            </el-select>
          </el-form-item>
          <el-form-item label="结算方式">
            <el-select v-model="search_form.settlement_method" placeholder="全部" clearable style="width: 100px">
              <el-option label="月结" value="月结" />
              <el-option label="半月结" value="半月结" />
              <el-option label="季结" value="季结" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="handle_search">搜索</el-button>
            <el-button :icon="Refresh" @click="handle_reset">重置</el-button>
          </el-form-item>
        </div>
        <div class="quick-filters">
          <span class="filter-label">快捷筛选：</span>
          <el-tag
            v-for="tag in quick_filters"
            :key="tag.value"
            :type="active_quick_filter === tag.value ? 'primary' : 'info'"
            @click="handle_quick_filter(tag.value)"
            style="cursor: pointer"
          >
            {{ tag.label }}
          </el-tag>
        </div>
      </el-form>
    </div>

    <div class="table-area">
      <div class="table-toolbar">
        <div class="toolbar-left">
          <el-button type="primary" :icon="Plus" @click="handle_add">新增店铺</el-button>
          <el-button type="success" :icon="Download" :loading="export_loading" @click="handle_export">导出</el-button>
          <el-button
            v-if="selected_rows.length > 0"
            type="warning"
            @click="handle_batch_edit"
          >
            批量编辑 ({{ selected_rows.length }})
          </el-button>
        </div>
        <div class="toolbar-right">
          <el-radio-group v-model="view_mode" size="small">
            <el-radio-button value="table">表格</el-radio-button>
            <el-radio-button value="card">卡片</el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <el-table
        v-show="view_mode === 'table'"
        :data="table_data"
        v-loading="table_loading"
        stripe
        border
        style="width: 100%"
        :header-cell-style="{ background: '#fafafa' }"
        @selection-change="handle_selection_change"
        @row-dblclick="handle_edit"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column prop="id" label="ID" width="50" align="center" />
        <el-table-column prop="name" label="店铺信息" min-width="200">
          <template #default="{ row }">
            <div class="shop-info-cell">
              <div class="shop-name">{{ row.name }}</div>
              <div class="shop-codes">
                <el-tag type="info" size="small">{{ row.code }}</el-tag>
                <el-tag v-if="row.sap_code" type="info" size="small" effect="plain">SAP: {{ row.sap_code }}</el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="brand" label="品牌" width="90" />
        <el-table-column prop="channel" label="渠道" width="80" />
        <el-table-column prop="brand_fee_rate" label="品牌费提点" width="100" align="center">
          <template #default="{ row }">
            <span :class="get_fee_rate_class(row.brand_fee_rate)">{{ row.brand_fee_rate || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="company" label="公司主体" width="140" show-overflow-tooltip />
        <el-table-column prop="settlement_method" label="结算方式" width="90" />
        <el-table-column prop="short_name" label="简称" width="70" />
        <el-table-column prop="status" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === '营业中' ? 'success' : 'warning'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link size="small" @click="handle_edit(row)">编辑</el-button>
              <el-button type="success" link size="small" @click="handle_toggle_status(row)">
                {{ row.status === '营业中' ? '暂停' : '启用' }}
              </el-button>
              <el-button type="danger" link size="small" @click="handle_delete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div v-show="view_mode === 'card'" class="card-view">
        <div
          v-for="item in table_data"
          :key="item.id"
          class="shop-card"
          @dblclick="handle_edit(item)"
        >
          <div class="card-header">
            <div class="card-title">
              <span class="shop-name">{{ item.name }}</span>
              <el-tag :type="item.status === '营业中' ? 'success' : 'warning'" size="small">
                {{ item.status }}
              </el-tag>
            </div>
            <div class="card-actions">
              <el-button type="primary" link size="small" @click.stop="handle_edit(item)">编辑</el-button>
              <el-button type="danger" link size="small" @click.stop="handle_delete(item)">删除</el-button>
            </div>
          </div>
          <div class="card-body">
            <div class="info-row">
              <span class="label">编码：</span>
              <span class="value">{{ item.code }}</span>
              <span v-if="item.sap_code" class="label">SAP：</span>
              <span class="value">{{ item.sap_code }}</span>
            </div>
            <div class="info-row">
              <span class="label">品牌：</span>
              <span class="value">{{ item.brand }}</span>
              <span class="label">渠道：</span>
              <span class="value">{{ item.channel }}</span>
            </div>
            <div class="info-row">
              <span class="label">品牌费：</span>
              <span class="value" :class="get_fee_rate_class(item.brand_fee_rate)">
                {{ item.brand_fee_rate || '-' }}
              </span>
              <span class="label">结算：</span>
              <span class="value">{{ item.settlement_method }}</span>
            </div>
            <div class="info-row full-width">
              <span class="label">公司主体：</span>
              <span class="value">{{ item.company }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="pagination-wrapper">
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
      v-model="batch_drawer_visible"
      title="批量编辑"
      size="500px"
      destroy-on-close
      direction="rtl"
    >
      <el-form
        ref="batch_form_ref"
        :model="batch_form_data"
        label-width="110px"
        class="shop-form"
      >
        <div class="form-section">
          <div class="section-title">选择要修改的字段</div>
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="品牌">
                <el-select v-model="batch_form_data.brand" placeholder="不修改" clearable style="width: 100%">
                  <el-option v-for="b in brands" :key="b" :label="b" :value="b" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="渠道">
                <el-select v-model="batch_form_data.channel" placeholder="不修改" clearable style="width: 100%">
                  <el-option v-for="c in channels" :key="c" :label="c" :value="c" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="结算方式">
                <el-select v-model="batch_form_data.settlement_method" placeholder="不修改" clearable style="width: 100%">
                  <el-option label="月结" value="月结" />
                  <el-option label="半月结" value="半月结" />
                  <el-option label="季结" value="季结" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="状态">
                <el-select v-model="batch_form_data.status" placeholder="不修改" clearable style="width: 100%">
                  <el-option label="营业中" value="营业中" />
                  <el-option label="暂停营业" value="暂停营业" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div class="batch-info">
          <el-alert
            :title="`已选择 ${selected_rows.length} 家店铺`"
            type="info"
            :closable="false"
            show-icon
          />
        </div>
      </el-form>
      <template #footer>
        <div style="text-align: right">
          <el-button @click="batch_drawer_visible = false">取消</el-button>
          <el-button type="primary" :loading="batch_submit_loading" @click="handle_batch_submit">
            确认修改
          </el-button>
        </div>
      </template>
    </el-drawer>

    <el-drawer
      v-model="drawer_visible"
      :title="drawer_title"
      size="600px"
      destroy-on-close
      direction="rtl"
    >
      <el-form
        ref="form_ref"
        :model="form_data"
        :rules="form_rules"
        label-width="110px"
        class="shop-form"
      >
        <div class="form-section">
          <div class="section-title">基本信息</div>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="店铺名" prop="name">
                <el-input v-model="form_data.name" placeholder="请输入店铺名" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="简称" prop="short_name">
                <el-input v-model="form_data.short_name" placeholder="请输入简称" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="店铺编码" prop="code">
                <el-input v-model="form_data.code" placeholder="字母数字下划线" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="SAP编码" prop="sap_code">
                <el-input v-model="form_data.sap_code" placeholder="可选" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">品牌与渠道</div>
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

        <div class="form-section">
          <div class="section-title">财务信息</div>
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="公司主体" prop="company">
                <el-input v-model="form_data.company" placeholder="请输入公司主体全称" />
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
                <el-input
                  v-model="form_data.settlement_note"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入结算说明"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>
      <template #footer>
        <div style="text-align: right">
          <el-button @click="drawer_visible = false">取消</el-button>
          <el-button type="primary" :loading="submit_loading" @click="handle_submit">
            保存
          </el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
/**
 * 店铺管理页面 - 对外API接口
 *
 * 命名规范：使用下划线连接的小写形式
 * 所有对外函数均标明参数类型和返回值类型
 *
 * 主要功能：
 * - 店铺列表查询（支持多条件搜索、快捷筛选）
 * - 新增/编辑店铺（抽屉式表单，减少切换）
 * - 批量操作（批量编辑、状态切换）
 * - 数据导出（CSV格式）
 */

import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Download } from '@element-plus/icons-vue'
import { mock_shops } from '@/mock/data'

const CACHE_KEY = 'cache_shops'

/**
 * 迁移旧格式数据到新格式（驼峰命名转下划线命名）
 * @param {Object} item - 旧格式数据对象
 * @returns {Object} 新格式数据对象
 */
function migrate_shop_data(item) {
  return {
    id: item.id,
    name: item.name,
    code: item.code,
    sap_code: item.sap_code || item.sapCode || '',
    brand_fee_rate: item.brand_fee_rate || item.brandFeeRate || '',
    brand: item.brand,
    channel: item.channel,
    company: item.company,
    short_name: item.short_name || item.shortName || '',
    settlement_method: item.settlement_method || item.settlementMethod || '',
    settlement_note: item.settlement_note || item.settlementNote || '',
    status: item.status
  }
}

/**
 * 检查是否需要数据迁移
 * @param {Array} data - 待检查的数据
 * @returns {boolean} 是否需要迁移
 */
function need_migration(data) {
  if (data.length === 0) return false
  const first = data[0]
  return first.hasOwnProperty('sapCode') || first.hasOwnProperty('brandFeeRate') ||
         first.hasOwnProperty('shortName') || first.hasOwnProperty('settlementMethod')
}

/**
 * 从localStorage加载数据
 * @returns {Array} 店铺数据数组
 */
function load_data() {
  const cached = localStorage.getItem(CACHE_KEY)
  let data = cached ? JSON.parse(cached) : [...mock_shops]
  
  if (need_migration(data)) {
    data = data.map(migrate_shop_data)
    save_data(data)
    console.log('店铺数据已自动迁移到新格式')
  }
  
  return data
}

/**
 * 保存数据到localStorage
 * @param {Array} data - 要保存的店铺数据
 * @returns {void}
 */
function save_data(data) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(data))
}

/**
 * 获取店铺统计信息
 * @param {Array} data - 店铺数据数组
 * @returns {Object} 统计对象 {total, active, inactive}
 */
function get_stats(data) {
  const total = data.length
  const active = data.filter(d => d.status === '营业中').length
  return { total, active, inactive: total - active }
}

const brands = ['耐克', '阿迪达斯', '李宁', '安踏', '特步']
const channels = ['天猫', '京东', '唯品会', '拼多多', '抖音']
const quick_filters = [
  { label: '全部', value: 'all' },
  { label: '营业中', value: 'active' },
  { label: '已暂停', value: 'inactive' },
  { label: '月结', value: 'monthly' },
  { label: '高提点(>5%)', value: 'high_fee' }
]

const search_form = reactive({
  keyword: '',
  brand: '',
  channel: '',
  status: '',
  settlement_method: ''
})

const all_data = ref(load_data())
const drawer_visible = ref(false)
const drawer_title = ref('新增店铺')
const submit_loading = ref(false)
const form_ref = ref(null)
const editing_id = ref(null)
const export_loading = ref(false)
const table_loading = ref(false)
const view_mode = ref('table')
const active_quick_filter = ref('all')
const selected_rows = ref([])
const batch_drawer_visible = ref(false)
const batch_form_ref = ref(null)
const batch_submit_loading = ref(false)
const batch_form_data = reactive({
  brand: '',
  channel: '',
  settlement_method: '',
  status: ''
})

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

const stats = computed(() => get_stats(all_data.value))

const brand_fee_rate_validator = (rule, value, callback) => {
  if (!value) {
    callback()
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

const code_validator = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入店铺编码'))
  } else if (!/^[a-zA-Z0-9_]{4,20}$/.test(value)) {
    callback(new Error('店铺编码为4-20位字母、数字或下划线'))
  } else {
    callback()
  }
}

const sap_code_validator = (rule, value, callback) => {
  if (!value) {
    callback()
  } else if (!/^[a-zA-Z0-9-]{4,20}$/.test(value)) {
    callback(new Error('SAP编码为4-20位字母、数字或横杠'))
  } else {
    callback()
  }
}

const form_rules = {
  name: [
    { required: true, message: '请输入店铺名', trigger: 'blur' },
    { min: 2, max: 50, message: '店铺名长度为2-50个字符', trigger: 'blur' }
  ],
  code: [{ required: true, validator: code_validator, trigger: 'blur' }],
  sap_code: [{ validator: sap_code_validator, trigger: 'blur' }],
  brand_fee_rate: [{ validator: brand_fee_rate_validator, trigger: 'blur' }],
  brand: [{ required: true, message: '请选择品牌', trigger: 'change' }],
  channel: [{ required: true, message: '请选择渠道', trigger: 'change' }],
  company: [{ max: 100, message: '公司主体不超过100个字符', trigger: 'blur' }],
  short_name: [{ max: 20, message: '简称不超过20个字符', trigger: 'blur' }],
  settlement_method: [{ required: true, message: '请选择结算方式', trigger: 'change' }]
}

const pagination = reactive({ page: 1, size: 10, total: 0 })
let loading_timer = null

const trigger_table_loading = () => {
  table_loading.value = true
  if (loading_timer) clearTimeout(loading_timer)
  loading_timer = setTimeout(() => {
    table_loading.value = false
    loading_timer = null
  }, 350)
}

const table_data = computed(() => {
  let data = all_data.value

  if (search_form.keyword) {
    const kw = search_form.keyword.toLowerCase()
    data = data.filter(d =>
      d.name.toLowerCase().includes(kw) ||
      d.code.toLowerCase().includes(kw) ||
      (d.sap_code && d.sap_code.toLowerCase().includes(kw))
    )
  }

  if (search_form.brand) data = data.filter(d => d.brand === search_form.brand)
  if (search_form.channel) data = data.filter(d => d.channel === search_form.channel)
  if (search_form.status) data = data.filter(d => d.status === search_form.status)
  if (search_form.settlement_method) {
    data = data.filter(d => d.settlement_method === search_form.settlement_method)
  }

  if (active_quick_filter.value !== 'all') {
    switch (active_quick_filter.value) {
      case 'active':
        data = data.filter(d => d.status === '营业中')
        break
      case 'inactive':
        data = data.filter(d => d.status === '暂停营业')
        break
      case 'monthly':
        data = data.filter(d => d.settlement_method === '月结')
        break
      case 'high_fee':
        data = data.filter(d => {
          if (!d.brand_fee_rate) return false
          const rate = parseFloat(d.brand_fee_rate.replace('%', ''))
          return rate > 5
        })
        break
    }
  }

  pagination.total = data.length
  const start = (pagination.page - 1) * pagination.size
  return data.slice(start, start + pagination.size)
})

watch(() => [pagination.page, pagination.size], (next, prev) => {
  if (prev && (next[0] !== prev[0] || next[1] !== prev[1])) {
    trigger_table_loading()
  }
})

onMounted(() => {
  trigger_table_loading()
})

onBeforeUnmount(() => {
  if (loading_timer) clearTimeout(loading_timer)
})

/**
 * 执行搜索
 * @returns {void}
 */
const handle_search = () => {
  pagination.page = 1
  trigger_table_loading()
}

/**
 * 重置搜索条件
 * @returns {void}
 */
const handle_reset = () => {
  Object.assign(search_form, {
    keyword: '',
    brand: '',
    channel: '',
    status: '',
    settlement_method: ''
  })
  active_quick_filter.value = 'all'
  pagination.page = 1
  trigger_table_loading()
}

/**
 * 快捷筛选处理
 * @param {string} value - 筛选值
 * @returns {void}
 */
const handle_quick_filter = (value) => {
  active_quick_filter.value = value
  pagination.page = 1
  trigger_table_loading()
}

/**
 * 新增店铺
 * @returns {void}
 */
const handle_add = () => {
  editing_id.value = null
  drawer_title.value = '新增店铺'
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
  drawer_visible.value = true
}

/**
 * 编辑店铺
 * @param {Object} row - 店铺数据对象
 * @returns {void}
 */
const handle_edit = (row) => {
  editing_id.value = row.id
  drawer_title.value = '编辑店铺'
  Object.assign(form_data, {
    ...row,
    brand_fee_rate: row.brand_fee_rate ? row.brand_fee_rate.replace('%', '') : ''
  })
  drawer_visible.value = true
}

/**
 * 提交表单
 * @returns {Promise<void>}
 */
const handle_submit = async () => {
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
      const max_id = all_data.value.length > 0 ? Math.max(...all_data.value.map(d => d.id)) : 0
      all_data.value.unshift({ id: max_id + 1, ...submit_data })
      ElMessage.success('新增成功')
    }
    save_data(all_data.value)
    drawer_visible.value = false
    submit_loading.value = false
  }, 500)
}

/**
 * 切换店铺状态
 * @param {Object} row - 店铺数据对象
 * @returns {void}
 */
const handle_toggle_status = (row) => {
  const new_status = row.status === '营业中' ? '暂停营业' : '营业中'
  ElMessageBox.confirm(
    `确定将店铺「${row.name}」${new_status === '营业中' ? '启用' : '暂停'}？`,
    '确认',
    { type: 'warning' }
  ).then(() => {
    const idx = all_data.value.findIndex(d => d.id === row.id)
    if (idx !== -1) {
      all_data.value[idx].status = new_status
      save_data(all_data.value)
      ElMessage.success('状态更新成功')
    }
  }).catch(() => {})
}

/**
 * 删除店铺
 * @param {Object} row - 店铺数据对象
 * @returns {void}
 */
const handle_delete = (row) => {
  ElMessageBox.confirm(`确定删除店铺「${row.name}」？`, '警告', { type: 'error' })
    .then(() => {
      all_data.value = all_data.value.filter(d => d.id !== row.id)
      save_data(all_data.value)
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

/**
 * 导出CSV
 * @returns {void}
 */
const handle_export = () => {
  export_loading.value = true
  try {
    const headers = ['ID', '店铺名', '店铺编码', 'SAP店铺编码', '品牌费提点', '品牌', '渠道', '公司主体', '简称', '财务结算方式', '结算说明', '状态']
    const rows = all_data.value.map(d => [
      d.id, d.name, d.code, d.sap_code, d.brand_fee_rate,
      d.brand, d.channel, d.company, d.short_name,
      d.settlement_method, d.settlement_note, d.status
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

/**
 * 表格选择变化处理
 * @param {Array} selection - 选中的行数组
 * @returns {void}
 */
const handle_selection_change = (selection) => {
  selected_rows.value = selection
}

/**
 * 批量编辑
 * @returns {void}
 */
const handle_batch_edit = () => {
  Object.assign(batch_form_data, {
    brand: '',
    channel: '',
    settlement_method: '',
    status: ''
  })
  batch_drawer_visible.value = true
}

/**
 * 批量编辑提交
 * @returns {Promise<void>}
 */
const handle_batch_submit = async () => {
  if (selected_rows.value.length === 0) {
    ElMessage.warning('请先选择要编辑的店铺')
    return
  }

  const has_change = Object.values(batch_form_data).some(v => v !== '')
  if (!has_change) {
    ElMessage.warning('请至少选择一个要修改的字段')
    return
  }

  batch_submit_loading.value = true
  const update_count = selected_rows.value.length
  setTimeout(() => {
    const update_data = {}
    if (batch_form_data.brand) update_data.brand = batch_form_data.brand
    if (batch_form_data.channel) update_data.channel = batch_form_data.channel
    if (batch_form_data.settlement_method) update_data.settlement_method = batch_form_data.settlement_method
    if (batch_form_data.status) update_data.status = batch_form_data.status

    selected_rows.value.forEach(row => {
      const idx = all_data.value.findIndex(d => d.id === row.id)
      if (idx !== -1) {
        all_data.value[idx] = { ...all_data.value[idx], ...update_data }
      }
    })

    save_data(all_data.value)
    batch_drawer_visible.value = false
    selected_rows.value = []
    ElMessage.success(`成功修改 ${update_count} 家店铺`)
    batch_submit_loading.value = false
  }, 500)
}

/**
 * 根据费率获取样式类名
 * @param {string} rate - 费率字符串
 * @returns {string} 样式类名
 */
const get_fee_rate_class = (rate) => {
  if (!rate) return ''
  const num = parseFloat(rate.replace('%', ''))
  if (num > 8) return 'text-danger'
  if (num > 5) return 'text-warning'
  return 'text-success'
}
</script>

<style lang="scss" scoped>
.shop-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
  }

  .header-stats {
    display: flex;
    gap: 24px;

    .stat-item {
      text-align: center;

      .stat-value {
        display: block;
        font-size: 24px;
        font-weight: 600;
        color: #303133;

        &.active { color: #67c23a; }
        &.inactive { color: #e6a23c; }
      }

      .stat-label {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}

.search-area {
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;

  .search-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .quick-filters {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #f0f0f0;
    display: flex;
    align-items: center;
    gap: 8px;

    .filter-label {
      font-size: 13px;
      color: #606266;
      margin-right: 4px;
    }
  }
}

.table-area {
  background: #fff;
  padding: 16px;
  border-radius: 8px;

  .table-toolbar {
    margin-bottom: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.shop-info-cell {
  .shop-name {
    font-weight: 500;
    margin-bottom: 4px;
  }

  .shop-codes {
    display: flex;
    gap: 4px;
  }
}

.table-actions {
  display: flex;
  justify-content: center;
  gap: 4px;
}

.text-success { color: #67c23a; }
.text-warning { color: #e6a23c; }
.text-danger { color: #f56c6c; }

.card-view {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;

  .shop-card {
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid #f0f0f0;

      .card-title {
        display: flex;
        align-items: center;
        gap: 8px;

        .shop-name {
          font-weight: 600;
          font-size: 15px;
        }
      }
    }

    .card-body {
      .info-row {
        display: flex;
        margin-bottom: 8px;
        font-size: 13px;

        &.full-width {
          display: block;
        }

        .label {
          color: #909399;
          min-width: 60px;
        }

        .value {
          color: #303133;
          margin-right: 16px;
        }
      }
    }
  }
}

.pagination-wrapper {
  margin-top: 16px;
  text-align: right;
}

.shop-form {
  padding: 0 16px;

  .form-section {
    margin-bottom: 24px;

    .section-title {
      font-size: 15px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 2px solid #409eff;
    }
  }

  .batch-info {
    margin-top: 24px;
  }
}
</style>
