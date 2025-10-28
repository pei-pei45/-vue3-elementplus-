import LayOut from '@/component/LayOut.vue'
import GooD from '@/views/GooD.vue'
import GuiGe from '@/views/GuiGe.vue'
import ShuJu from '@/views/ShuJu.vue'
import UseR from '@/views/UseR.vue'
import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    // 改为 path: '/' 或 path: '*'（匹配所有根路径，包括带斜杠的情况）
    path: '/', 
    component: LayOut,
    children: [
      {
        // 子路由路径不要以 / 开头，改为相对路径（由父路由自动拼接）
        path: 'good', // 等价于 /good
        name: 'good',
        component: GooD
      },
      {
        path: 'guige', // 等价于 /guige
        name: 'guige',
        component: GuiGe
      },
      {
        path: 'shuju', // 等价于 /shuju
        name: 'shuju',
        component: ShuJu
      },
      {
        path: 'user', // 等价于 /user
        name: 'user',
        component: UseR
      },
      // 可选：设置默认子路由，访问 / 时自动跳转到某个子页面
      {
        path: '', 
        redirect: 'good' // 例如默认跳转到 /good
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router