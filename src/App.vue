<template>
  <div class="min-h-screen relative overflow-hidden">
    <!-- Background gradient -->
    <div class="fixed inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 -z-10"></div>
    <!-- Decorative animated blobs -->
    <div class="fixed -top-40 -left-40 w-[500px] h-[500px] bg-sky-600/10 rounded-full blur-3xl animate-pulse -z-10"></div>
    <div class="fixed -bottom-40 -right-40 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl animate-pulse -z-10" style="animation-delay: 1s"></div>

    <div class="container mx-auto px-4 py-6 md:py-10 max-w-6xl">
      <!-- Header -->
      <header class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 md:mb-12">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gradient-to-br from-sky-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
          </div>
          <h1 class="text-2xl md:text-3xl font-bold">
            <span class="text-gradient">Weather</span>
          </h1>
        </div>

        <div class="flex items-center gap-3">
          <SearchBar />
          <button
            @click="getCurrentLocationWeather"
            class="p-3.5 bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl hover:bg-white/20 transition-all duration-300 group"
            title="Use my location"
          >
            <svg class="w-5 h-5 text-white/70 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </header>

      <!-- Loading state -->
      <div v-if="loading && !weatherData" class="flex flex-col items-center justify-center py-20">
        <div class="w-12 h-12 border-4 border-sky-400 border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-4 text-white/60">Loading weather data...</p>
      </div>

      <!-- Error state -->
      <div v-else-if="error && !weatherData" class="glass-morphism rounded-3xl p-10 text-center">
        <p class="text-4xl mb-4">😕</p>
        <h2 class="text-xl font-semibold text-white mb-2">Oops, something went wrong</h2>
        <p class="text-white/60 mb-6">{{ error }}</p>
        <button
          @click="getCurrentLocationWeather"
          class="px-6 py-3 bg-gradient-to-r from-sky-500 to-indigo-500 rounded-xl font-medium hover:opacity-90 transition-all"
        >
          Try Again
        </button>
      </div>

      <!-- Main content -->
      <main v-else class="space-y-6">
        <transition name="fade" mode="out-in">
          <div :key="weatherData?.current?.time" class="space-y-6">
            <CurrentWeatherCard />

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <!-- Hourly forecast spans 2 columns on large screens -->
              <div class="lg:col-span-2">
                <HourlyForecast />
              </div>
              <!-- Additional info card -->
              <div class="space-y-6">
                <SectionCard title="Todays Highlights" icon="info">
                  <div class="space-y-4">
                    <div class="flex items-center justify-between">
                      <div>
                        <p class="text-white/50 text-xs uppercase tracking-wider">Sunrise</p>
                        <p class="text-lg font-semibold">{{ formatTime(firstDay.sunrise) }}</p>
                      </div>
                      <span class="text-2xl">🌅</span>
                    </div>
                    <div class="flex items-center justify-between">
                      <div>
                        <p class="text-white/50 text-xs uppercase tracking-wider">Sunset</p>
                        <p class="text-lg font-semibold">{{ formatTime(firstDay.sunset) }}</p>
                      </div>
                      <span class="text-2xl">🌇</span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard title="Weather Details" icon="info">
                  <div class="space-y-3">
                    <div v-for="detail in weatherDetails" :key="detail.label" class="flex items-center justify-between">
                      <span class="text-white/60 text-sm">{{ detail.label }}</span>
                      <span class="font-medium">{{ detail.value }}</span>
                    </div>
                  </div>
                </SectionCard>
              </div>
            </div>

            <!-- Daily forecast -->
            <DailyForecast />
          </div>
        </transition>
      </main>

      <!-- Footer -->
      <footer class="mt-12 pt-8 border-t border-white/5 text-center text-sm text-white/40">
        <p>Data provided by Open-Meteo.com</p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import SearchBar from './components/SearchBar.vue'
import CurrentWeatherCard from './components/CurrentWeatherCard.vue'
import HourlyForecast from './components/HourlyForecast.vue'
import DailyForecast from './components/DailyForecast.vue'
import SectionCard from './components/SectionCard.vue'
import { useWeather } from './composables/useWeather'

const {
  weatherData,
  loading,
  error,
  currentWeather,
  dailyForecast,
  getCurrentLocationWeather,
} = useWeather()

const firstDay = computed(() => {
  return dailyForecast.value[0] || {}
})

const weatherDetails = computed(() => {
  if (!currentWeather.value) return []
  return [
    { label: 'Wind Direction', value: `${currentWeather.value.wind_direction_10m}°` },
    { label: 'Humidity', value: `${Math.round(currentWeather.value.relative_humidity_2m)}%` },
    { label: 'Pressure', value: `${Math.round(currentWeather.value.pressure_msl)} hPa` },
    { label: 'Precipitation', value: `${currentWeather.value.precipitation} mm` },
  ]
})

function formatTime(timeString) {
  if (!timeString) return '--'
  return new Date(timeString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

onMounted(() => {
  getCurrentLocationWeather()
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>