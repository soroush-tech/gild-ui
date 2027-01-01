import { createRouter, createWebHistory } from 'vue-router'
import AboutPage from './pages/about/Page.vue'
// @if vee-validate
import FormPage from './pages/form/Page.vue'
// @endif
import HomePage from './pages/index/Page.vue'
// @if sample-data
import ItemPage from './pages/item/Page.vue'
import ItemsPage from './pages/items/Page.vue'
// @endif
import NotFound from './pages/NotFound.vue'

/** The app's pages, by path: a path with no page shows NotFound. https://router.vuejs.org/guide/ */
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomePage },
    { path: '/about', component: AboutPage },
    // @if sample-data
    { path: '/items', component: ItemsPage },
    { path: '/items/:id', component: ItemPage },
    // @endif
    // @if vee-validate
    { path: '/form', component: FormPage },
    // @endif
    { path: '/:path(.*)*', component: NotFound },
  ],
})
