<template>
  <div class="relative w-full max-w-md">
    <form @submit.prevent="handleSearch" class="relative">
      <div class="relative">
        <svg class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          v-model="query"
          type="text"
          placeholder="Search city..."
          class="w-full pl-12 pr-10 py-3.5 bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl text-white placeholder-white/50 outline-none focus:border-sky-400/50 focus:bg-white/15 transition-all duration-300"
          @input="onInput"
          @focus="showResults = true"
          @blur="onBlur"
          @keydown.esc="showResults = false"
        />
        <button
          v-if="query"
          type="button"
          class="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
          @click="clearSearch"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </form>

    <!-- Dropdown results -->
    <transition name="dropdown">
      <div
        v-if="showResults && (searching || searchResults.length > 0)"
        class="absolute z-10 mt-2 w-full bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
      >
        <div v-if="searching" class="p-4 flex items-center justify-center space-x-2">
          <div class="w-5 h-5 border-2 border-sky-400 border-t-transparent rounded-full animate-spin"></div>
          <span class="text-white/70 text-sm">Searching...</span>
        </div>
        <ul v-else>
          <li
            v-for="city in searchResults"
            :key="`${city.latitude}-${city.longitude}-${city.name}`"
            class="px-4 py-3 flex items-center justify-between hover:bg-white/5 cursor-pointer transition-colors"
            @mousedown="selectCity(city)"
          >
            <div>
              <p class="font-medium text-white/90">{{ city.name }}</p>
              <p class="text-sm text-white/50">
                {{ city.admin1 ? city.admin1 + ', ' : '' }}{{ city.country }}
              </p>
            </div>
            <svg class="w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </li>
          <li v-if="searchResults.length === 0" class="px-4 py-3 text-white/50 text-sm">
            No cities found. Try a different search.
          </li>
        </ul>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useWeather } from '../composables/useWeather'

const { searchCity, searchResults, searching, fetchWeather } = useWeather()
const query = ref('')
const showResults = ref(false)
let debounceTimer = null

function onInput() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    searchCity(query.value)
  }, 300)
}

function onBlur() {
  setTimeout(() => {
    showResults.value = false
  }, 200)
}

function selectCity(city) {
  query.value = city.name
  showResults.value = false
  fetchWeather(city.latitude, city.longitude, `${city.name}, ${city.country}`)
}

function clearSearch() {
  query.value = ''
  searchResults.value = []
  showResults.value = false
}

function handleSearch() {
  if (query.value.trim()) {
    searchCity(query.value.trim())
  }
}
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>