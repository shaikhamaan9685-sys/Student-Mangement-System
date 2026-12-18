// Start the real server.js with an in-memory Mongo for live testing
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://placeholder';
process.env.JWT_SECRET = 'live_test_secret';
process.env.PORT = process.env.PORT || '5001';
process.env.CLIENT_URL = 'http://localhost:5173';

const { MongoMemoryServer } = require('mongodb-memory-server');

(async () => {
  const mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  // re-require so server picks up the URI
  delete require.cache[require.resolve('../server.js')];
  require('../server.js');
  console.log('Live server started with in-memory MongoDB on port', process.env.PORT);
  // Keep alive
  setInterval(() => {}, 1 << 30);
})();
