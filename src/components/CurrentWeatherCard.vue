<template>
  <div class="relative overflow-hidden rounded-3xl glass-morphism p-8">
    <!-- Decorative gradient blobs -->
    <div class="absolute -top-20 -right-20 w-64 h-64 bg-sky-500/20 rounded-full blur-3xl"></div>
    <div class="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl"></div>

    <div class="relative z-10">
      <div class="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <!-- Location & description -->
        <div>
          <div class="flex items-center gap-2 mb-1">
            <svg class="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <h1 class="text-2xl md:text-3xl font-semibold text-white">{{ location?.name || 'Loading...' }}</h1>
          </div>
          <p class="text-white/60 mb-6">{{ formattedDate }}</p>
          <div class="text-7xl md:text-8xl font-light text-white leading-none">
            {{ currentTemperature }}°
          </div>
          <div class="flex items-center gap-2 mt-3">
            <span class="text-4xl">{{ weatherInfo.icon }}</span>
            <span class="text-xl text-white/70">{{ weatherInfo.label }}</span>
          </div>
          <p class="text-white/50 mt-2">Feels like {{ feelsLike }}°</p>
        </div>

        <!-- Stats grid -->
        <div class="grid grid-cols-2 gap-3 min-w-[220px]">
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-white/50 text-xs mb-1 uppercase tracking-wider">Humidity</p>
            <p class="text-xl font-semibold">{{ humidity }}%</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-white/50 text-xs mb-1 uppercase tracking-wider">Wind</p>
            <p class="text-xl font-semibold">{{ windSpeed }} km/h</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-white/50 text-xs mb-1 uppercase tracking-wider">Precip.</p>
            <p class="text-xl font-semibold">{{ precipitation }} mm</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-white/50 text-xs mb-1 uppercase tracking-wider">Pressure</p>
            <p class="text-xl font-semibold">{{ pressure }} hPa</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useWeather } from '../composables/useWeather'

const { currentWeather, location, getWeatherInfo } = useWeather()

const formattedDate = computed(() => {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
})

const currentTemperature = computed(() => currentWeather.value?.temperature_2m || '--')
const feelsLike = computed(() => Math.round(currentWeather.value?.apparent_temperature || 0))
const humidity = computed(() => currentWeather.value?.relative_humidity_2m || '--')
const windSpeed = computed(() => Math.round((currentWeather.value?.wind_speed_10m || 0) * 3.6))
const precipitation = computed(() => currentWeather.value?.precipitation || 0)
const pressure = computed(() => Math.round(currentWeather.value?.pressure_msl || 0))
const weatherInfo = computed(() => getWeatherInfo(currentWeather.value?.weather_code))

// Expose for parent
defineExpose({})
</script>