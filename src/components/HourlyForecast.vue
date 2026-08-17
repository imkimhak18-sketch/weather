<template>
  <SectionCard title="Hourly Forecast" icon="clock">
    <div v-if="hourlyForecast.length === 0" class="text-white/50 text-center py-6">
      Loading hourly data...
    </div>
    <div v-else class="overflow-x-auto -mx-2 px-2">
      <div class="flex gap-3 min-w-max">
        <div
          v-for="(hour, index) in hourlyForecast"
          :key="index"
          :class="[
            'flex flex-col items-center gap-2 p-4 rounded-2xl transition-all duration-300 min-w-[72px]',
            isCurrentHour(index) ? 'bg-sky-500/20 border border-sky-400/30' : 'bg-white/5 hover:bg-white/10 border border-transparent'
          ]"
        >
          <span :class="['text-xs font-medium', isCurrentHour(index) ? 'text-sky-300' : 'text-white/50']">
            {{ isCurrentHour(index) ? 'Now' : formatHour(hour.time) }}
          </span>
          <span class="text-2xl">{{ getWeatherInfo(hour.weatherCode).icon }}</span>
          <span class="font-semibold">{{ hour.temp }}°</span>
          <div class="flex items-center gap-1 text-white/40 text-xs">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
            <span>{{ hour.precipitation }}%</span>
          </div>
        </div>
      </div>
    </div>
  </SectionCard>
</template>

<script setup>
import { useWeather } from '../composables/useWeather'
import SectionCard from './SectionCard.vue'

const { hourlyForecast, getWeatherInfo } = useWeather()

function isCurrentHour(index) {
  const hour = hourlyForecast.value[index]
  if (!hour) return false
  const now = new Date()
  return hour.time.getHours() === now.getHours() && hour.time.getDate() === now.getDate()
}

function formatHour(date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })
}
</script>