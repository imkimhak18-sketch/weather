import { ref, computed } from 'vue'

const API_BASE = 'https://api.open-meteo.com/v1/forecast'
const GEOCODE_BASE = 'https://geocoding-api.open-meteo.com/v1/search'

// Shared state at module level so all components share the same data
const weatherData = ref(null)
const location = ref(null)
const loading = ref(false)
const error = ref('')
const searchResults = ref([])
const searching = ref(false)

export function useWeather() {
  const currentWeather = computed(() => {
    if (!weatherData.value) return null
    return weatherData.value.current
  })

  const hourlyForecast = computed(() => {
    if (!weatherData.value) return []
    const { hourly } = weatherData.value
    const now = new Date()
    const nowHour = now.getHours()

    const startIndex = Math.max(0, hourly.time.findIndex(t => {
      const hour = new Date(t).getHours()
      return hour >= nowHour
    }))

    return hourly.time.slice(startIndex, startIndex + 24).map((time, i) => {
      const idx = startIndex + i
      return {
        time: new Date(time),
        temp: Math.round(hourly.temperature_2m[idx]),
        feelsLike: Math.round(hourly.apparent_temperature[idx]),
        weatherCode: hourly.weather_code[idx],
        precipitation: hourly.precipitation_probability[idx] || 0,
        windSpeed: Math.round(hourly.wind_speed_10m[idx] * 3.6), // km/h
        humidity: hourly.relative_humidity_2m[idx],
      }
    })
  })

  const dailyForecast = computed(() => {
    if (!weatherData.value) return []
    const { daily } = weatherData.value
    return daily.time.map((date, i) => ({
      date: new Date(date),
      tempMax: Math.round(daily.temperature_2m_max[i]),
      tempMin: Math.round(daily.temperature_2m_min[i]),
      sunrise: daily.sunrise[i],
      sunset: daily.sunset[i],
      precipitationSum: daily.precipitation_sum[i],
      weatherCode: daily.weather_code[i],
    }))
  })

  // WMO Weather interpretation codes
  const weatherDescriptions = {
    0: { label: 'Clear sky', icon: '☀️' },
    1: { label: 'Mainly clear', icon: '🌤️' },
    2: { label: 'Partly cloudy', icon: '⛅' },
    3: { label: 'Overcast', icon: '☁️' },
    45: { label: 'Foggy', icon: '🌫️' },
    48: { label: 'Depositing rime fog', icon: '🌫️' },
    51: { label: 'Light drizzle', icon: '🌦️' },
    53: { label: 'Drizzle', icon: '🌦️' },
    55: { label: 'Heavy drizzle', icon: '🌧️' },
    61: { label: 'Light rain', icon: '🌧️' },
    63: { label: 'Rain', icon: '🌧️' },
    65: { label: 'Heavy rain', icon: '🌧️' },
    66: { label: 'Freezing rain', icon: '🌧️' },
    67: { label: 'Heavy freezing rain', icon: '🌧️' },
    71: { label: 'Light snow', icon: '🌨️' },
    73: { label: 'Snow', icon: '🌨️' },
    75: { label: 'Heavy snow', icon: '❄️' },
    77: { label: 'Snow grains', icon: '❄️' },
    80: { label: 'Light showers', icon: '🌦️' },
    81: { label: 'Showers', icon: '🌧️' },
    82: { label: 'Heavy showers', icon: '⛈️' },
    85: { label: 'Snow showers', icon: '🌨️' },
    86: { label: 'Heavy snow showers', icon: '❄️' },
    95: { label: 'Thunderstorm', icon: '⛈️' },
    96: { label: 'Thunderstorm w/ hail', icon: '⛈️' },
    99: { label: 'Thunderstorm w/ heavy hail', icon: '⛈️' },
  }

  function getWeatherInfo(code) {
    return weatherDescriptions[code] || { label: 'Unknown', icon: '🌡️' }
  }

  async function searchCity(query) {
    if (!query || query.trim().length < 2) {
      searchResults.value = []
      return
    }
    searching.value = true
    try {
      const url = `${GEOCODE_BASE}?name=${encodeURIComponent(query)}&count=8&language=en&format=json`
      const res = await fetch(url)
      const data = await res.json()
      searchResults.value = data.results || []
    } catch (e) {
      searchResults.value = []
    } finally {
      searching.value = false
    }
  }

  async function fetchWeather(lat, lon, name) {
    loading.value = true
    error.value = ''
    location.value = name ? { name } : { name: 'Current Location' }
    try {
      const url = `${API_BASE}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum&timezone=auto&forecast_days=7`
      const res = await fetch(url)
      if (!res.ok) throw new Error('Failed to fetch weather data')
      weatherData.value = await res.json()
    } catch (e) {
      error.value = e.message || 'Could not load weather data. Please try again.'
      weatherData.value = null
    } finally {
      loading.value = false
    }
  }

  async function getCurrentLocationWeather() {
    if (!navigator.geolocation) {
      error.value = 'Geolocation is not supported by your browser.'
      return
    }
    loading.value = true
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        const name = await reverseGeocode(latitude, longitude)
        await fetchWeather(latitude, longitude, name)
      },
      () => {
        // Fallback to a default location (e.g. New York)
        fetchWeather(40.7128, -74.0060, 'New York')
      }
    )
  }

  async function reverseGeocode(lat, lon) {
    try {
      const geoUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
      const res = await fetch(geoUrl)
      const data = await res.json()
      return data.city || data.locality || data.principalSubdivision || 'Your Location'
    } catch (e) {
      return 'Your Location'
    }
  }

  return {
    weatherData,
    location,
    loading,
    error,
    searchResults,
    searching,
    currentWeather,
    hourlyForecast,
    dailyForecast,
    getWeatherInfo,
    searchCity,
    fetchWeather,
    getCurrentLocationWeather,
  }
}