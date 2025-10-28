<template>
  <div class="goods-container">
    <h2>商品管理</h2>
    <el-table :data="currentPageData" stripe style="width: 100%">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="id" label="商品id" width="180" />
      <el-table-column prop="title" label="专辑名称" />
      <el-table-column label="选项">
        <template #default="scope">
          <el-button size="small" @click="handleEdit(scope.$index, scope.row)">
            编辑
          </el-button>
          <el-button
            size="small"
            type="danger"
            @click="handleDelete(scope.$index, scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 编辑对话框 -->
    <el-dialog v-model="dialogVisible" title="编辑专辑">
      <el-form :model="form" label-width="80px">
        <el-form-item label="商品id">
          <el-input v-model.number="form.id" type="number" />
        </el-form-item>
        <el-form-item label="专辑名称">
          <el-input v-model="form.title" type="text" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveEdit">保存</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 分页组件 -->
    <div class="pagination-container">
      <el-pagination 
        v-model:current-page="currentPage" 
        v-model:page-size="pageSize" 
        layout="total, prev, pager, next, jumper" 
        :total="total"
        :page-sizes="[10, 20, 50]"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

// 分页相关变量
const currentPage = ref(1)       // 当前页码
const pageSize = ref(10)         // 每页显示数量
const total = ref(0)             // 总数据量
const allData = ref([])          // 存储所有数据

// 表格数据 - 计算当前页需要展示的数据
const currentPageData = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize.value
  const endIndex = startIndex + pageSize.value
  return allData.value.slice(startIndex, endIndex)
})

// 编辑对话框
const dialogVisible = ref(false)
// 表单数据
const form = ref({})

// 获取商品列表
const fetchGoods = async () => {
  console.log('正在请求商品数据...');
  try {
    const response = await axios.get('https://jsonplaceholder.typicode.com/albums')
    console.log('获取商品数据成功:', response.data);
    allData.value = response.data
    total.value = response.data.length  // 设置总数据量
    ElMessage.success(`成功获取 ${response.data.length} 条专辑数据`);
  } catch (error) {
    console.error('获取商品失败！', error)
    ElMessage.error('获取专辑列表失败，请检查网络连接或服务器状态');
  }
}

// 处理编辑
const handleEdit = (index, row) => {
  console.log('编辑商品:', index, row);
  // 深拷贝，避免直接修改原数据
  form.value = { ...row }
  dialogVisible.value = true
}

// 保存编辑
const saveEdit = async () => {
  console.log('保存编辑:', form.value);
  try {
    await axios.put(`https://jsonplaceholder.typicode.com/albums/${form.value.id}`, form.value)
    dialogVisible.value = false
    ElMessage.success('编辑成功')
    // 重新获取商品列表
    fetchGoods()
  } catch (error) {
    console.error('编辑商品失败！', error)
    ElMessage.error('编辑失败')
  }
}

// 处理删除
const handleDelete = async (index, row) => {
  ElMessageBox.confirm(
    `确定要删除商品「${row.title}」吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await axios.delete(`https://jsonplaceholder.typicode.com/albums/${row.id}`)
      ElMessage.success('删除成功')
      // 重新获取商品列表
      fetchGoods()
    } catch (error) {
      console.error('删除商品失败！', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {
    // 取消删除操作
    ElMessage.info('已取消删除')
  });
}

// 分页大小改变时触发
const handleSizeChange = (val) => {
  console.log(`每页 ${val} 条`);
  pageSize.value = val
  currentPage.value = 1  // 重置到第一页
}

// 当前页改变时触发
const handleCurrentChange = (val) => {
  console.log(`当前页: ${val}`);
  currentPage.value = val
}

// 页面加载时获取商品列表
onMounted(() => {
  console.log('组件已挂载，开始获取商品数据');
  fetchGoods()
})
</script>

<style scoped>
.pagination-container {
  margin-top: 20px;
  text-align: right;
}
.goods-container {
  padding: 20px;
}
h2 {
  margin-bottom: 20px;
}
</style>