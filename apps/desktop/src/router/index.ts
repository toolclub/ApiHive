import { createRouter, createWebHashHistory } from 'vue-router'
import RequestView from '../views/RequestView.vue'
import CollectionView from '../views/CollectionView.vue'
import HistoryView from '../views/HistoryView.vue'
import EnvironmentView from '../views/EnvironmentView.vue'
import MockView from '../views/MockView.vue'
import PluginView from '../views/PluginView.vue'
import SettingsView from '../views/SettingsView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/request/new' },
    { path: '/request/new', component: RequestView },
    { path: '/request/:requestId', component: RequestView },
    { path: '/collection/:collectionId', component: CollectionView },
    { path: '/history', component: HistoryView },
    { path: '/environment', component: EnvironmentView },
    { path: '/mock', component: MockView },
    { path: '/plugins', component: PluginView },
    { path: '/settings', component: SettingsView },
  ],
})

export default router
