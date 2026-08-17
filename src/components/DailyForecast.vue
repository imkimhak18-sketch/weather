<template>
  <SectionCard title="7-Day Forecast" icon="calendar">
    <div v-if="dailyForecast.length === 0" class="text-white/50 text-center py-6">
      Loading forecast data...
    </div>
    <div v-else class="space-y-2">
      <div
        v-for="(day, index) in dailyForecast"
        :key="index"
        :class="[
          'flex items-center justify-between gap-4 p-3.5 rounded-2xl transition-colors',
          index === 0 ? 'bg-sky-500/10 border border-sky-400/20' : 'bg-white/5 hover:bg-white/10 border border-transparent'
        ]"
      >
        <div class="w-24 shrink-0">
          <p :class="['font-medium', index === 0 ? 'text-sky-300' : 'text-white/90']">
            {{ index === 0 ? 'Today' : formatDay(day.date) }}
          </p>
          <p class="text-xs text-white/40">{{ formatShortDate(day.date) }}</p>
        </div>

        <div class="flex items-center gap-3 flex-1">
          <span class="text-2xl">{{ getWeatherInfo(day.weatherCode).icon }}</span>
          <span class="text-sm text-white/60 hidden sm:block">{{ getWeatherInfo(day.weatherCode).label }}</span>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <span class="text-white/40 text-sm w-10 text-right">{{ day.tempMin }}°</span>
          <!-- Temperature range bar -->
          <div class="w-24 sm:w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-sky-400 to-indigo-400 rounded-full"
              :style="rangeWidth(day)"
            ></div>
          </div>
          <span class="font-semibold w-10">{{ day.tempMax }}°</span>
        </div>

        <div class="hidden md:flex items-center gap-4 shrink-0 text-white/40 text-sm">
          <div class="flex items-center gap-1" title="Precipitation">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
            <span>{{ day.precipitationSum }} mm</span>
          </div>
        </div>
      </div>
    </div>
  </SectionCard>
</template>

<script setup>
import { useWeather } from '../composables/useWeather'
import SectionCard from './SectionCard.vue'

const { dailyForecast, getWeatherInfo } = useWeather()

function formatDay(date) {
  return date.toLocaleDateString('en-US', { weekday: 'short' })
}

function formatShortDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function rangeWidth(day) {
  // Calculate the temperature range as a percentage (relative to overall min/max)
  const temps = dailyForecast.value.flatMap(d => [d.tempMin, d.tempMax])
  const min = Math.min(...temps)
  const max = Math.max(...temps)
  const span = max - min || 1

  const start = ((day.tempMin - min) / span) * 100
  const width = ((day.tempMax - day.tempMin) / span) * 100

  return {
    marginLeft: `${Math.max(0, start)}%`,
    width: `${Math.max(8, width)}%`,
  }
}
</script>