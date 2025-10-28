<template>
  <div class="contain">
    <!-- 折叠按钮区域 -->
    <el-radio-group 
      v-model="isCollapse" 
      style="margin-bottom: 20px; padding-left: 20px; padding-top: 10px"
    >
      <el-radio-button :value="false">展开</el-radio-button>
      <el-radio-button :value="true">折叠</el-radio-button>
    </el-radio-group>


     <el-menu
    :default-active="activeIndex"
    class="el-menu-demo"
    mode="horizontal"
    :ellipsis="false"
    @select="handleSelect"
  >

    <el-menu-item index=""></el-menu-item>
    <el-sub-menu index="">
      <template #title>导航</template>
      <el-menu-item index="/good">商品</el-menu-item>
      <el-menu-item index="/shuju">数据</el-menu-item>
      <el-menu-item index="/giuge">规格</el-menu-item>
      <el-menu-item index="/user">用户</el-menu-item>
    </el-sub-menu>
  </el-menu>
  
    <!-- Element Plus 菜单组件 -->
    <el-menu
      default-active="/good" 
      class="el-menu-vertical-demo"
      :collapse="isCollapse"
      @open="handleOpen"
      @close="handleClose"
      background-color="#ffffff;" 
      text-color="#333"
      active-text-color="#409EFF"
      router
    >
      <el-menu-item index="/good">
                <el-icon><Location/></el-icon>
        <template #title>
          商品
        </template>
      </el-menu-item>
      <el-menu-item index="/shuju">
        <el-icon><IconMenu /></el-icon>
        <template #title>数据</template>
      </el-menu-item>
      <el-menu-item index="guige">
        <el-icon><Document /></el-icon>
        <template #title>规格</template>
      </el-menu-item>
      <el-menu-item index="/user">
        <el-icon><Setting /></el-icon>
        <template #title>用户</template>
      </el-menu-item>
    </el-menu>

    <!-- 路由视图（内容区域） -->
    <router-view 
      class="content" 
      :style="{ marginLeft: isCollapse ? '64px' : '200px' }"  
    ></router-view>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import {
  Document,
  Menu as IconMenu,
  Location,
  Setting,
} from '@element-plus/icons-vue'

const isCollapse = ref(true)

// 移除类型注解
const handleOpen = (key, keyPath) => {
  console.log('菜单展开:', key, keyPath)
}
const handleClose = (key, keyPath) => {
  console.log('菜单关闭:', key, keyPath)
}
</script>

<style scoped>
.contain {
  position: relative;
  min-height: 100vh; /* 确保占满全屏高度 */
}
.el-menu--horizontal > .el-menu-item:nth-child(1) {
  margin-right: auto;
}
/* 菜单样式优化 */
.el-menu-vertical-demo {
  position: fixed;
  top: 60px; 
  bottom: 0;
  transition: width 0.3s; 
}

/* 内容区域样式 */
.content {
  padding: 20px;
  background-color: #faffff;
  min-height: 90vh;
  transition: margin-left 0.3s; /* 边距跟随折叠动画 */
}

/* 折叠状态下的菜单宽度 */
.el-menu--collapse {
  width: 64px !important;
}
.menu {
  position: fixed;
  width: 200px;
  top:0;
  bottom:0;
  background-color: #ffffff;
}

.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: 200px;
  min-height: 400px;
}
</style>