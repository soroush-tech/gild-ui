import { createRouter, createWebHistory } from 'vue-router'
import AboutPage from './pages/about/Page.vue'
import FormPage from './pages/form/Page.vue'
import HomePage from './pages/index/Page.vue'
import ItemPage from './pages/item/Page.vue'
import ItemsPage from './pages/items/Page.vue'
import NotFound from './pages/NotFound.vue'

/** The app's pages, by path: a path with no page shows NotFound. https://router.vuejs.org/guide/ */
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomePage },
    { path: '/about', component: AboutPage },
    { path: '/items', component: ItemsPage },
    { path: '/items/:id', component: ItemPage },
    { path: '/form', component: FormPage },
    { path: '/:path(.*)*', component: NotFound },
  ],
})
