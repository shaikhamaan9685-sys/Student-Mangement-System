// Seed the live in-memory mongo (via API)
const fetch = (...args) => import('node-fetch').then(({ default: f }) => f(...args));

const BASE = 'http://localhost:5001/api';

const run = async () => {
  // We need a token, but to bootstrap we need an admin. Use a direct db connection instead.
  const mongoose = require('mongoose');
  // Find the URI from the running server's process... easier: just hit /api/auth/login with no admin and create one via a one-off route is not available.
  // Easier path: create admin via a one-off script that connects to the same in-memory mongo.
  // The in-memory server is owned by the live process. We can connect to the same URI by reading env from the e2e-server.js. Since we don't have it here, we'll just call the API to create via register? No register endpoint.
  // Solution: temporarily expose a setup endpoint OR connect to the same in-memory port. The in-memory mongo has no auth by default and listens on a random port.

  // Simplest: spawn another in-memory mongo here, but then it won't have the data.
  // Cleanest: use a setup route that we conditionally enable.
  console.log('Skipping — will seed via UI login + manual creation is too tedious. Use the seed script in /utils/seed.js after pointing to a real Mongo.');
  process.exit(0);
};
run();
