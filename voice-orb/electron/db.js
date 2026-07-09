const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { app } = require('electron');

let db = null;

function getDbPath() {
  const userDataPath = app.getPath('userData');
  return path.join(userDataPath, 'voice_orb.db');
}

function initDatabase() {
  return new Promise((resolve, reject) => {
    const dbPath = getDbPath();

    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        reject(err);
        return;
      }

      db.run(
        `
        CREATE TABLE IF NOT EXISTS voice_orb_events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT,
          message TEXT,
          status TEXT,
          source TEXT,
          time TEXT
        )
        `,
        (tableErr) => {
          if (tableErr) {
            reject(tableErr);
            return;
          }

          resolve();
        }
      );
    });
  });
}

function saveVoiceRead(message, status = 'success') {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error('Database is not initialized'));
      return;
    }

    const doc = {
      type: 'voice_read',
      message: String(message || '').slice(0, 1000),
      status,
      source: 'viber',
      time: new Date().toISOString()
    };

    db.run(
      `
      INSERT INTO voice_orb_events (type, message, status, source, time)
      VALUES (?, ?, ?, ?, ?)
      `,
      [doc.type, doc.message, doc.status, doc.source, doc.time],
      function (err) {
        if (err) {
          reject(err);
          return;
        }

        console.log('Voice read saved');
        resolve(this.lastID);
      }
    );
  });
}

module.exports = {
  initDatabase,
  saveVoiceRead
};