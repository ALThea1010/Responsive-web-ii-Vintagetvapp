// This is the JavaScript file for the vintage TV app. It handles channel switching, weather fetching, and UI updates.

// Global variables to keep track of channels, current channel, and power state
let channels = [];
let currentChannelIndex = 0;
let isOn = true;

// Get references to HTML elements for updating the UI
const channelNameEl = document.getElementById('channel-name');
const channelTextEl = document.getElementById('channel-text');
const channelIndicatorEl = document.getElementById('channel-indicator');
const staticOverlayEl = document.getElementById('static-overlay');
const channelMediaEl = document.getElementById('channel-media');
const channelVideoEl = document.getElementById('channel-video');

const prevBtn = document.getElementById('prev-channel');
const nextBtn = document.getElementById('next-channel');
const powerBtn = document.getElementById('power-btn');

// Fetch channels from server
async function fetchChannels() {
  try {
    const res = await fetch('/api/channels');
    channels = await res.json();
    if (channels.length > 0) {
      currentChannelIndex = 0;
      renderChannel();
    }
  } catch (err) {
    console.error('Error fetching channels', err);
  }
}

// Render the current channel
async function renderChannel() {
  // If TV is off, show power off message
  if (!isOn) {
    channelNameEl.textContent = 'Power Off';
    channelTextEl.textContent = '';
    channelIndicatorEl.textContent = '-';
    channelMediaEl.classList.add('hidden');
    channelVideoEl.classList.add('hidden');
    return;
  }

  const channel = channels[currentChannelIndex];
  if (!channel) return;

  channelNameEl.textContent = channel.name;
  channelIndicatorEl.textContent = channel.id;

  // Handle media
  if (channel.media) {
    const isVideo = channel.media.includes('.mp4') || channel.media.includes('.webm') || channel.media.includes('.ogg');
    if (isVideo) {
      channelVideoEl.src = channel.media;
      channelVideoEl.classList.remove('hidden');
      channelMediaEl.classList.add('hidden');
      channelVideoEl.play().catch(() => {}); // Auto-play, ignore errors
    } else {
      channelMediaEl.src = channel.media;
      channelMediaEl.classList.remove('hidden');
      channelVideoEl.classList.add('hidden');
      channelMediaEl.onerror = () => {
        channelMediaEl.classList.add('hidden');
        if (channel.id !== 5) {
          channelTextEl.textContent = 'Content not available';
        }
      };
    }
  } else {
    channelMediaEl.classList.add('hidden');
    channelVideoEl.classList.add('hidden');
  }

  // Special handling for Live Weather Channel (Channel 5) - fetches real weather data
  if (channel.id === 5) {
    channelMediaEl.classList.add('hidden');
    channelVideoEl.classList.add('hidden');
    channelTextEl.textContent = 'Loading weather...';
    const weather = await fetchRealWeather();
    channelTextEl.textContent = weather;
    return;
  }

  // For normal channels, just display the text content
  channelTextEl.textContent = channel.content;
}

// Fetch real weather from Open-Meteo API for London
async function fetchRealWeather() {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current_weather=true';

    const res = await fetch(url);
    const data = await res.json();

    const temp = data.current_weather.temperature;
    const wind = data.current_weather.windspeed;
    const code = data.current_weather.weathercode;

    const icon = getWeatherIcon(code);
    const description = getWeatherDescription(code);

    return `🌤️  LIVE WEATHER REPORT  🌤️\n\n📍 Location: London, UK\n\n🌡️ Temperature: ${temp}°C ${icon}\n💨 Wind Speed: ${wind} km/h\n🌥️ Conditions: ${description}\n\n[Last updated: ${new Date().toLocaleTimeString()}]`;
  } catch (err) {
    console.error('Weather API error:', err);
    return '⚠️  WEATHER UNAVAILABLE  ⚠️\n\nUnable to load weather data right now.\nPlease check back later.';
  }
}

// Get weather icon based on code
function getWeatherIcon(code) {
  const icons = {
    0: '☀️', // Clear sky
    1: '🌤️', // Mainly clear
    2: '⛅', // Partly cloudy
    3: '☁️', // Overcast
    45: '🌫️', // Fog
    48: '🌫️', // Depositing rime fog
    51: '🌦️', // Light drizzle
    53: '🌦️', // Moderate drizzle
    55: '🌦️', // Dense drizzle
    56: '🌨️', // Light freezing drizzle
    57: '🌨️', // Dense freezing drizzle
    61: '🌧️', // Slight rain
    63: '🌧️', // Moderate rain
    65: '🌧️', // Heavy rain
    66: '🌨️', // Light freezing rain
    67: '🌨️', // Heavy freezing rain
    71: '❄️', // Slight snow fall
    73: '❄️', // Moderate snow fall
    75: '❄️', // Heavy snow fall
    77: '❄️', // Snow grains
    80: '🌦️', // Slight rain showers
    81: '🌦️', // Moderate rain showers
    82: '🌦️', // Violent rain showers
    85: '🌨️', // Slight snow showers
    86: '🌨️'  // Heavy snow showers
  };
  return icons[code] || '🌤️';
}

// Get weather description from code
function getWeatherDescription(code) {
  const descriptions = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
  };
  return descriptions[code] || 'Unknown';
}

// Show static animation before switching channels
function showStaticThen(fn) {
  staticOverlayEl.classList.remove('hidden');
  staticOverlayEl.style.opacity = '1';
  setTimeout(() => {
    staticOverlayEl.style.opacity = '0';
    setTimeout(() => {
      staticOverlayEl.classList.add('hidden');
      fn();
    }, 300);
  }, 500);
}

// Show static animation before switching channels
function showStaticThen(fn) {
  staticOverlayEl.classList.remove('hidden');
  staticOverlayEl.style.opacity = '1';
  setTimeout(() => {
    staticOverlayEl.style.opacity = '0';
    setTimeout(() => {
      staticOverlayEl.classList.add('hidden');
      fn();
    }, 300);
  }, 500);
}

// Next channel function
function nextChannel() {
  if (!isOn || channels.length === 0) return;
  currentChannelIndex = (currentChannelIndex + 1) % channels.length;
  showStaticThen(renderChannel);
}

// Previous channel function
function prevChannelFn() {
  if (!isOn || channels.length === 0) return;
  currentChannelIndex =
    (currentChannelIndex - 1 + channels.length) % channels.length;
  showStaticThen(renderChannel);
}

// Power toggle function
function togglePower() {
  isOn = !isOn;
  if (!isOn) {
    staticOverlayEl.classList.add('hidden');
  }
  renderChannel();
}

// Event listeners for buttons
nextBtn.addEventListener('click', nextChannel);
prevBtn.addEventListener('click', prevChannelFn);
powerBtn.addEventListener('click', togglePower);

// Initial load - fetch channels when page loads
fetchChannels();