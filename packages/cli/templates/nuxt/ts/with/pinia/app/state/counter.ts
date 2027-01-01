import { defineStore } from 'pinia'
import { ref } from 'vue'

/** A count: a Pinia store, which any component can read. Make it your own, or add a store. */
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const increment = () => {
    count.value += 1
  }
  return { count, increment }
})
