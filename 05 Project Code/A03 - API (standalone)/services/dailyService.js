// ============================================================
// Service: Daily.co video API (external API)
// The API key stays on the server and is never sent to the browser.
// ============================================================
require('dotenv').config();

const DAILY_URL = 'https://api.daily.co/v1/rooms';

// Creates a video room that closes automatically after 3 hours
async function createRoom(roomName) {
  if (!process.env.DAILY_API_KEY) {
    throw new Error('DAILY_API_KEY is missing in the .env file');
  }

  const response = await fetch(DAILY_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.DAILY_API_KEY}`
    },
    body: JSON.stringify({
      name: roomName,
      properties: {
        exp: Math.floor(Date.now() / 1000) + 3 * 60 * 60,
        enable_chat: true
      }
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.info || data.error || 'Daily.co could not create the room');
  }
  return { name: data.name, url: data.url };
}

module.exports = { createRoom };
