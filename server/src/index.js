const config = require('./config');
const db = require('./db');
const { seed } = require('./db/seed');
const reminders = require('./services/reminders');
const { createApp } = require('./app');

db.open();
if (config.seedOnStart) {
  const r = seed();
  if (r.seeded) console.log('[medeasy] Demo data seeded (fictional patients, incl. Lakshmi).');
}

reminders.start();
reminders.tick().catch((e) => console.error(e));

const app = createApp();
const server = app.listen(config.port, () => {
  console.log(`[medeasy] listening on http://localhost:${config.port} (demo mode: ${config.demoMode ? 'on' : 'off'}, extraction: ${config.extraction.engine})`);
});

function shutdown() {
  reminders.stop();
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
