// This is the server file for my vintage TV app. It serves the channels data and static files.

const channels = [
  {
    id: 1,
    name: 'Retro News',
    content: 'Breaking: Colour TV is the future! (1972 edition)',
    media: 'https://media.giphy.com/media/LHEEfjtUVPQ20W6ALv/giphy.gif'
  },
  {
    id: 2,
    name: 'Classic Tech',
    content: 'Did you know? The first TV remote was invented in 1950.',
    media: 'https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif'
  },
  {
    id: 3,
    name: 'Weather Channel',
    content: 'Tonight: Slight static with a chance of VHS rewind.',
    media: 'https://media.giphy.com/media/QRhtqYeEywJI4/giphy.gif'
  },
  {
    id: 4,
    name: 'Nosferatu 1922',
    content: 'Hutter is sent by his master to finalise a deal with Count Orlok.',
    media: '/trailer1.mp4' // custom video clip
  },
  {
    id: 5,
    name: 'Live Weather Channel',
    content: 'Loading real weather…',
    media: null // No media for weather, will show data
  },
  {
    id: 6,
    name: 'Kids Corner',
    content: 'Classic cartoons and educational shows for the little ones.',
    media: 'https://media.giphy.com/media/LHEEfjtUVPQ20W6ALv/giphy.gif'
  },
];

const express = require('express');
const path = require('path');
const https = require('https'); // For making HTTPS requests to the weather API

const app = express();
const PORT = 3000;

// Function to fetch live weather from Open-Meteo API for New York
function getWeather(callback) {
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=40.7128&longitude=-74.0060&current_weather=true';
  https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      try {
        const json = JSON.parse(data);
        const temp = json.current_weather.temperature;
        callback(`New York: ${temp}°C`);
      } catch (error) {
        callback('Weather unavailable');
      }
    });
  }).on('error', (error) => {
    callback('Weather unavailable');
  });
}

// Serve static files like HTML, CSS, JS, and media from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint that returns the channels data, updating weather channel with live data
app.get('/api/channels', (req, res) => {
  const weatherChannel = channels.find(c => c.id === 5);
  if (weatherChannel) {
    getWeather((weather) => {
      weatherChannel.content = weather;
      res.json(channels);
    });
  } else {
    res.json(channels);
  }
});

// Start the server on port 3000
app.listen(PORT, () => {
  console.log(`Vintage TV app running at http://localhost:${PORT}`);
});