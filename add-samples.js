const SQLite = require('expo-sqlite');

async function init() {
  const db = await SQLite.openDatabaseAsync('weedtracker.db');
  
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS strains (
      id TEXT PRIMARY KEY,
      brand TEXT,
      name TEXT,
      type TEXT,
      thcLevel REAL,
      cbdLevel REAL,
      terpenes TEXT,
      description TEXT,
      source TEXT,
      createdAt TEXT
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      strainId TEXT,
      rating REAL,
      effects TEXT,
      flavors TEXT,
      comment TEXT,
      dateConsumed TEXT,
      createdAt TEXT
    );
    CREATE TABLE IF NOT EXISTS journal (
      id TEXT PRIMARY KEY,
      strainId TEXT,
      title TEXT,
      content TEXT,
      mood TEXT,
      symptoms TEXT,
      date TEXT,
      createdAt TEXT
    );
  `);
  
  // Add sample strain
  await db.runAsync(
    `INSERT OR REPLACE INTO strains (id, brand, name, type, thcLevel, cbdLevel, terpenes, description, source, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    'sample-strain-1', 'Cookies', 'Wedding Cake', 'hybrid', 25, 0.1, '["Limonene","Caryophyllene","Myrcene"]', 'Sweet, earthy strain with relaxing effects', 'Local Dispensary', new Date().toISOString()
  );

  // Add sample review
  await db.runAsync(
    `INSERT OR REPLACE INTO reviews (id, strainId, rating, effects, flavors, comment, dateConsumed, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    'sample-review-1', 'sample-strain-1', 5, '["Relaxed","Happy","Euphoric"]', '["Sweet","Earthy","Vanilla"]', 'Amazing strain! Perfect for evening relaxation.', new Date().toISOString(), new Date().toISOString()
  );

  // Add sample journal entry
  await db.runAsync(
    `INSERT OR REPLACE INTO journal (id, strainId, title, content, mood, symptoms, date, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    'sample-journal-1', 'sample-strain-1', 'First time trying Wedding Cake', 'Tried this at a friends place. Really enjoyed the smooth smoke and the relaxing high. Great for watching movies.', 'relaxed', '["Dry mouth"]', new Date().toISOString(), new Date().toISOString()
  );
  
  console.log('Sample data added!');
}

init().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });