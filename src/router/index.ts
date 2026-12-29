import type { RouteRecordRaw } from 'vue-router';
import { createRouter, createWebHistory } from 'vue-router';
import RegisterView from '@/pages/registerView.vue';
import ReturnCheck from '@/pages/ReturnCheck.vue';
export const routerHistory = createWebHistory();

const routes: RouteRecordRaw[] = [
  {
    path: '/items/:itemId',
    name: 'item-detail',
    component: () => import('@/pages/ItemDetailView.vue'),
    // API 接続までの表示確認用。personal / equipment で両方の画面を確認する。
    props: (route) => ({
      kind: route.params['itemId'] === 'equipment' ? 'equipment' : 'personal',
    }),
  },
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/pages/DashBoard.vue'),
  },
  {
    path: '/items',
    name: 'items',
    component: () => import('@/pages/ItemList.vue'),
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
  },
  {
    path: '/return-check/:itemId/:transactionId',
    name: 'return-check',
    component: ReturnCheck,
  },
  {
    path: '/playground',
    name: 'playground',
    component: () => import('@/pages/Playground.vue'),
  },
  {
    path: '/request',
    name: 'request',
    component: () => import('@/pages/RequestView.vue'),
  },
];

export default createRouter({
  history: routerHistory,
  routes,
});
