<template>
  <div class="user-container">
    <div class="header-section">
      <h1>用户列表</h1>
      <el-button type="primary" @click="refreshUsers">
        <el-icon><Refresh /></el-icon>
        刷新数据
      </el-button>
    </div>
    
    <!-- 数据统计卡片 -->
    <el-card class="stats-card" v-if="!loading && !error">
      <div class="stats-content">
        <el-statistic 
          title="用户总数" 
          :value="users.length"
          value-style="color: #1989fa"
        />
      </div>
    </el-card>
    
    <!-- 加载状态 -->
    <div class="loading-container" v-if="loading">
      <el-spinner class="loading-spinner" />
      <p>正在获取用户数据...</p>
    </div>
    
    <!-- 错误提示 -->
    <el-alert 
      v-else-if="error" 
      type="error" 
      :title="error" 
      show-icon 
      :closable="false"
      class="error-alert"
    />
    
    <!-- 用户表格 -->
    <div class="table-container" v-else>
      <el-table 
        v-loading="loading" 
        :data="paginatedUsers" 
        style="width: 100%" 
        border
        stripe
        :row-style="{ cursor: 'pointer' }"
        @row-click="handleRowClick"
      >
        <el-table-column 
          prop="id" 
          label="用户ID" 
          width="80"
          sortable
          align="center"
        />
        <el-table-column 
          prop="name" 
          label="姓名" 
          width="150"
          sortable
          show-overflow-tooltip
        >
          <template #default="scope">
            <div class="name-cell">
              <el-avatar 
                :size="32" 
                :src="`https://ui-avatars.com/api/?name=${encodeURIComponent(scope.row.name)}&background=random&color=fff`" 
                class="user-avatar"
              />
              <span>{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column 
          prop="username" 
          label="用户名" 
          width="120"
          sortable
          show-overflow-tooltip
        />
        <el-table-column 
          prop="email" 
          label="邮箱" 
          min-width="200"
          show-overflow-tooltip
        >
          <template #default="scope">
            <a :href="`mailto:${scope.row.email}`" class="email-link">
              {{ scope.row.email }}
            </a>
          </template>
        </el-table-column>
        <el-table-column 
          label="地址" 
          min-width="280"
          show-overflow-tooltip
        >
          <template #default="scope">
            <div class="address-cell">
              <el-icon><Location /></el-icon>
              <div>
                <p class="address-street">{{ scope.row.address.street }}, {{ scope.row.address.suite }}</p>
                <p class="address-city">{{ scope.row.address.city }}, {{ scope.row.address.zipcode }}</p>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column 
          prop="phone" 
          label="电话" 
          width="150"
          show-overflow-tooltip
        />
        <el-table-column 
          prop="website" 
          label="网站" 
          min-width="150"
          show-overflow-tooltip
        >
          <template #default="scope">
            <a :href="`https://${scope.row.website}`" target="_blank" class="website-link">
              {{ scope.row.website }}
            </a>
          </template>
        </el-table-column>
        <el-table-column 
          label="公司" 
          min-width="250"
          show-overflow-tooltip
        >
          <template #default="scope">
            <div class="company-cell">
              <el-tag type="success">{{ scope.row.company.name }}</el-tag>
              <p class="company-phrase">{{ scope.row.company.catchPhrase }}</p>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页组件 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[5, 10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="users.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          class="pagination"
        />
      </div>
    </div>
    
    <!-- 用户详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="`用户详情 - ${selectedUser?.name || ''}`"
      width="60%"
      center
    >
      <div v-if="selectedUser" class="user-details">
        <div class="detail-header">
          <el-avatar 
            :size="80" 
            :src="`https://ui-avatars.com/api/?name=${encodeURIComponent(selectedUser.name)}&background=random&color=fff`" 
          />
          <div class="detail-info">
            <h2>{{ selectedUser.name }}</h2>
            <p class="username">{{ selectedUser.username }}</p>
          </div>
        </div>
        
        <el-divider />
        
        <el-descriptions :column="2" border>
          <el-descriptions-item label="邮箱">{{ selectedUser.email }}</el-descriptions-item>
          <el-descriptions-item label="电话">{{ selectedUser.phone }}</el-descriptions-item>
          <el-descriptions-item label="网站">{{ selectedUser.website }}</el-descriptions-item>
          <el-descriptions-item label="公司">
            <div>
              <p>{{ selectedUser.company.name }}</p>
              <p class="company-bs">{{ selectedUser.company.bs }}</p>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="地址" :span="2">
            <div>
              <p>{{ selectedUser.address.street }}, {{ selectedUser.address.suite }}</p>
              <p>{{ selectedUser.address.city }}, {{ selectedUser.address.zipcode }}</p>
              <p>坐标: {{ selectedUser.address.geo.lat }}, {{ selectedUser.address.geo.lng }}</p>
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  ElAlert, 
  ElTable, 
  ElTableColumn, 
  ElSpinner, 
  ElButton,
  ElCard,
  ElStatistic,
  ElPagination,
  ElDialog,
  ElAvatar,
  ElTag,
  ElDivider,
  ElDescriptions,
  ElDescriptionsItem
} from 'element-plus'
import { 
  Refresh,
  Location
} from '@element-plus/icons-vue'

// 状态定义
const users = ref([])
const loading = ref(false)
const error = ref('')
const currentPage = ref(1)
const pageSize = ref(5)
const dialogVisible = ref(false)
const selectedUser = ref(null)

// 计算分页后的数据
const paginatedUsers = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize.value
  return users.value.slice(startIndex, startIndex + pageSize.value)
})

// 获取用户数据
const fetchUsers = async () => {
  loading.value = true
  error.value = ''
  
  try {
    console.log('正在获取用户数据...')
    const response = await fetch('http://jsonplaceholder.typicode.com/users')
    
    if (!response.ok) {
      throw new Error(`HTTP错误，状态码: ${response.status}`)
    }
    
    const data = await response.json()
    users.value = data
    console.log('用户数据获取成功，共', data.length, '条数据')
  } catch (err) {
    console.error('获取用户数据失败:', err)
    error.value = `获取用户数据失败: ${err.message}`
  } finally {
    loading.value = false
  }
}

// 刷新数据
const refreshUsers = () => {
  currentPage.value = 1
  fetchUsers()
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 行点击处理
const handleRowClick = (row) => {
  selectedUser.value = row
  dialogVisible.value = true
}

// 组件挂载时获取数据
onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.user-container {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-section h1 {
  margin: 0;
  color: #333;
  font-size: 28px;
  font-weight: 600;
}

.stats-card {
  margin-bottom: 20px;
}

.stats-content {
  padding: 10px 0;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.loading-spinner {
  margin-bottom: 20px;
  font-size: 48px;
}

.error-alert {
  margin: 20px 0;
}

.table-container {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.el-table {
  border-radius: 8px 8px 0 0;
}

.el-table :deep(.el-table__header) {
  background-color: #fafafa;
}

.name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  background-color: #409eff;
}

.address-cell {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.address-street {
  margin: 0 0 4px 0;
  font-weight: 500;
}

.address-city {
  margin: 0;
  color: #606266;
}

.company-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.company-phrase {
  margin: 0;
  color: #606266;
  font-size: 12px;
}

.email-link, .website-link {
  color: #409eff;
  text-decoration: none;
  transition: color 0.3s;
}

.email-link:hover, .website-link:hover {
  color: #66b1ff;
  text-decoration: underline;
}

.pagination-container {
  padding: 20px;
  border-top: 1px solid #ebeef5;
}

.pagination {
  display: flex;
  justify-content: flex-end;
}

.user-details {
  padding: 20px 0;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.detail-info h2 {
  margin: 0 0 8px 0;
}

.username {
  margin: 0;
  color: #606266;
}

.company-bs {
  margin: 4px 0 0 0;
  color: #606266;
  font-size: 14px;
}
</style>