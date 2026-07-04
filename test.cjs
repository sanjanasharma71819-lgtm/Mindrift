const http = require('http');
http.get('http://10.11.17.200:5000/api/gamification/badges', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Response:', data));
}).on('error', err => console.log('Error:', err.message));
