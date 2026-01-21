
import { JSONFilePreset } from 'lowdb/node';

// Initialize the database with default data
const defaultData = { episodes: [] };
const db = await JSONFilePreset('db.json', defaultData);

export default db;
