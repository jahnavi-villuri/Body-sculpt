const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(express.json());
// Serve frontend static assets from public/
app.use(express.static(path.join(__dirname, 'public')));

// Default baseline state if no data.json exists
const DEFAULT_STATE = {
  unitSystem: "metric",
  sex: "male",
  weight: 75,
  height: 175,
  heightFt: 5,
  heightIn: 9,
  age: 28,
  activity: "1.375",
  bodyShape: "apple",
  pathway: "A",
  targetChange: -10,
  timeframe: 10,
  physiqueGoal: "slim",
  macroSliderVal: 30,
  theme: "indigo",
  loggedMeals: [],
  dailySchedule: []
};

// GET API: Retrieve current state
app.get('/api/state', (req, res) => {
  fs.readFile(DATA_FILE, 'utf8', (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // File does not exist, return default state
        return res.json(DEFAULT_STATE);
      }
      console.error("Error reading database:", err);
      return res.status(500).json({ error: "Failed to read data from server database." });
    }
    
    try {
      const state = JSON.parse(data);
      res.json(state);
    } catch (parseErr) {
      console.error("Error parsing database JSON:", parseErr);
      res.status(500).json({ error: "Database file corrupted. Returning to default.", state: DEFAULT_STATE });
    }
  });
});

// POST API: Save current state
app.post('/api/state', (req, res) => {
  const updatedState = req.body;
  
  if (!updatedState) {
    return res.status(400).json({ error: "Invalid state data payload." });
  }

  fs.writeFile(DATA_FILE, JSON.stringify(updatedState, null, 2), 'utf8', (err) => {
    if (err) {
      console.error("Error writing database:", err);
      return res.status(500).json({ error: "Failed to persist data on server database." });
    }
    res.json({ success: true, message: "State successfully synced and persisted." });
  });
});

// Start Server
const server = app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 BodySculpt Backend Running!`);
  console.log(`🔗 Local Access: http://localhost:${PORT}`);
  console.log(`📁 Database Path: ${DATA_FILE}`);
  console.log(`=================================================`);
});

// Error handling
server.on('error', (err) => {
  console.error('Server error:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});