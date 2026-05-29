const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

// सबसे जरूरी: यह लाइन ब्राउज़र से आने वाले JSON डेटा को रीड करती है
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const DATA_FILE = path.join(__dirname, 'database.json');

// 1. फाइल से डेटा लोड करने की API
app.get('/api/companies', (req, res) => {
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, '[]', 'utf8');
    }

    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: "फाइल पढ़ने में समस्या आई" });
        }
        try {
            res.json(JSON.parse(data || '[]'));
        } catch (e) {
            res.json([]);
        }
    });
});

// 2. फाइल में डेटा सेव करने की API
app.post('/api/companies', (req, res) => {
    const updatedData = req.body;
    
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(updatedData, null, 2), 'utf8');
        res.json({ success: true, message: "डेटा सेव हो गया!" });
    } catch (err) {
        res.status(500).json({ success: false, error: "फाइल में राइट नहीं हो पाया" });
    }
});

// होम रूट
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 System running smoothly at: http://localhost:${PORT}`);
});
