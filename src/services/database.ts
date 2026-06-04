import * as SQLite from 'expo-sqlite';
import { Strain, Review, JournalEntry } from '../types';

interface StrainRow {
  id: string;
  brand: string;
  name: string;
  type: string;
  thcLevel: number;
  cbdLevel: number;
  terpenes: string;
  description: string;
  source: string;
  createdAt: string;
}

interface ReviewRow {
  id: string;
  strainId: string;
  rating: number;
  effects: string;
  flavors: string;
  comment: string;
  dateConsumed: string;
  createdAt: string;
}

interface JournalRow {
  id: string;
  strainId: string | null;
  title: string;
  content: string;
  mood: string;
  symptoms: string;
  date: string;
  createdAt: string;
}

let db: SQLite.SQLiteDatabase | null = null;

const getDb = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('weedtracker.db');
  }
  return db;
};

export const initDatabase = async (): Promise<void> => {
  const database = await getDb();
  
  await database.execAsync(`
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
      createdAt TEXT,
      FOREIGN KEY (strainId) REFERENCES strains(id)
    );
    
    CREATE TABLE IF NOT EXISTS journal (
      id TEXT PRIMARY KEY,
      strainId TEXT,
      title TEXT,
      content TEXT,
      mood TEXT,
      symptoms TEXT,
      date TEXT,
      createdAt TEXT,
      FOREIGN KEY (strainId) REFERENCES strains(id)
    );
    
    CREATE INDEX IF NOT EXISTS idx_reviews_strainId ON reviews(strainId);
    CREATE INDEX IF NOT EXISTS idx_journal_strainId ON journal(strainId);
  `);
};

// Strains
export const searchStrains = async (query: string): Promise<Strain[]> => {
  const database = await getDb();
  
  const results = await database.getAllAsync<StrainRow>(
    `SELECT * FROM strains WHERE brand LIKE ? OR name LIKE ? ORDER BY name LIMIT 20`,
    `%${query}%`, `%${query}%`
  );
  
  return results.map(row => ({
    id: row.id,
    brand: row.brand,
    name: row.name,
    type: row.type as Strain['type'],
    thcLevel: row.thcLevel,
    cbdLevel: row.cbdLevel,
    terpenes: row.terpenes ? JSON.parse(row.terpenes) : [],
    description: row.description,
    source: row.source,
    createdAt: row.createdAt,
  }));
};

export const saveStrain = async (strain: Strain): Promise<void> => {
  const database = await getDb();
  
  await database.runAsync(
    `INSERT OR REPLACE INTO strains (id, brand, name, type, thcLevel, cbdLevel, terpenes, description, source, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    strain.id,
    strain.brand,
    strain.name,
    strain.type,
    strain.thcLevel,
    strain.cbdLevel,
    JSON.stringify(strain.terpenes),
    strain.description,
    strain.source,
    strain.createdAt
  );
};

export const getAllStrains = async (): Promise<Strain[]> => {
  const database = await getDb();
  
  const results = await database.getAllAsync<StrainRow>(`SELECT * FROM strains ORDER BY createdAt DESC`);
  
  return results.map(row => ({
    id: row.id,
    brand: row.brand,
    name: row.name,
    type: row.type as Strain['type'],
    thcLevel: row.thcLevel,
    cbdLevel: row.cbdLevel,
    terpenes: row.terpenes ? JSON.parse(row.terpenes) : [],
    description: row.description,
    source: row.source,
    createdAt: row.createdAt,
  }));
};

export const getStrainById = async (id: string): Promise<Strain | null> => {
  const database = await getDb();
  
  const result = await database.getFirstAsync<StrainRow>(
    `SELECT * FROM strains WHERE id = ?`,
    id
  );
  
  if (!result) return null;
  
  return {
    id: result.id,
    brand: result.brand,
    name: result.name,
    type: result.type as Strain['type'],
    thcLevel: result.thcLevel,
    cbdLevel: result.cbdLevel,
    terpenes: result.terpenes ? JSON.parse(result.terpenes) : [],
    description: result.description,
    source: result.source,
    createdAt: result.createdAt,
  };
};

export const deleteStrain = async (id: string): Promise<void> => {
  const database = await getDb();
  await database.runAsync(`DELETE FROM strains WHERE id = ?`, id);
};

// Reviews
export const saveReview = async (review: Review): Promise<void> => {
  const database = await getDb();
  
  await database.runAsync(
    `INSERT OR REPLACE INTO reviews (id, strainId, rating, effects, flavors, comment, dateConsumed, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    review.id,
    review.strainId,
    review.rating,
    JSON.stringify(review.effects),
    JSON.stringify(review.flavors),
    review.comment,
    review.dateConsumed,
    review.createdAt
  );
};

export const getAllReviews = async (): Promise<Review[]> => {
  const database = await getDb();
  
  const results = await database.getAllAsync<ReviewRow>(`SELECT * FROM reviews ORDER BY createdAt DESC`);
  
  return results.map(row => ({
    id: row.id,
    strainId: row.strainId,
    rating: row.rating,
    effects: row.effects ? JSON.parse(row.effects) : [],
    flavors: row.flavors ? JSON.parse(row.flavors) : [],
    comment: row.comment,
    dateConsumed: row.dateConsumed,
    createdAt: row.createdAt,
  }));
};

export const getReviewsByStrain = async (strainId: string): Promise<Review[]> => {
  const database = await getDb();
  
  const results = await database.getAllAsync<ReviewRow>(
    `SELECT * FROM reviews WHERE strainId = ? ORDER BY createdAt DESC`,
    strainId
  );
  
  return results.map(row => ({
    id: row.id,
    strainId: row.strainId,
    rating: row.rating,
    effects: row.effects ? JSON.parse(row.effects) : [],
    flavors: row.flavors ? JSON.parse(row.flavors) : [],
    comment: row.comment,
    dateConsumed: row.dateConsumed,
    createdAt: row.createdAt,
  }));
};

export const deleteReview = async (id: string): Promise<void> => {
  const database = await getDb();
  await database.runAsync(`DELETE FROM reviews WHERE id = ?`, id);
};

// Journal
export const saveJournalEntry = async (entry: JournalEntry): Promise<void> => {
  const database = await getDb();
  
  await database.runAsync(
    `INSERT OR REPLACE INTO journal (id, strainId, title, content, mood, symptoms, date, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    entry.id,
    entry.strainId || null,
    entry.title,
    entry.content,
    entry.mood,
    JSON.stringify(entry.symptoms),
    entry.date,
    entry.createdAt
  );
};

export const getAllJournalEntries = async (): Promise<JournalEntry[]> => {
  const database = await getDb();
  
  const results = await database.getAllAsync<JournalRow>(`SELECT * FROM journal ORDER BY date DESC`);
  
  return results.map(row => ({
    id: row.id,
    strainId: row.strainId || undefined,
    title: row.title,
    content: row.content,
    mood: row.mood as JournalEntry['mood'],
    symptoms: row.symptoms ? JSON.parse(row.symptoms) : [],
    date: row.date,
    createdAt: row.createdAt,
  }));
};

export const deleteJournalEntry = async (id: string): Promise<void> => {
  const database = await getDb();
  await database.runAsync(`DELETE FROM journal WHERE id = ?`, id);
};

export const clearAllData = async (): Promise<void> => {
  const database = await getDb();
  await database.execAsync(`
    DELETE FROM reviews;
    DELETE FROM journal;
    DELETE FROM strains;
  `);
};

export const seedSampleData = async (): Promise<void> => {
  const database = await getDb();
  
  const existingStrains = await database.getAllAsync('SELECT id FROM strains LIMIT 1');
  if (existingStrains.length > 0) return;
  
  await database.runAsync(
    `INSERT OR REPLACE INTO strains (id, brand, name, type, thcLevel, cbdLevel, terpenes, description, source, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    'sample-strain-1', 'Cookies', 'Wedding Cake', 'hybrid', 25, 0.1, '["Limonene","Caryophyllene","Myrcene"]', 'Sweet, earthy strain with relaxing effects', 'Local Dispensary', new Date().toISOString()
  );

  await database.runAsync(
    `INSERT OR REPLACE INTO reviews (id, strainId, rating, effects, flavors, comment, dateConsumed, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    'sample-review-1', 'sample-strain-1', 5, '["Relaxed","Happy","Euphoric"]', '["Sweet","Earthy","Vanilla"]', 'Amazing strain! Perfect for evening relaxation.', new Date().toISOString(), new Date().toISOString()
  );

  await database.runAsync(
    `INSERT OR REPLACE INTO journal (id, strainId, title, content, mood, symptoms, date, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    'sample-journal-1', 'sample-strain-1', 'First time trying Wedding Cake', 'Tried this at a friends place. Really enjoyed the smooth smoke and the relaxing high. Great for watching movies.', 'relaxed', '["Dry mouth"]', new Date().toISOString(), new Date().toISOString()
  );
};
