const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const Dress = require('../models/Dress');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
// Serve static files from the root directory
app.use(express.static(path.join(__dirname, '../')));

// Database Connection
mongoose.connect('mongodb+srv://prabhakarrishita_db_user:6Ep2xtieJNTnEfkO@cluster0.0v4mw3q.mongodb.net/wardrobe', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Routes

// GET: Fetch all dresses
app.get('/api/dresses', async (req, res) => {
    try {
        const dresses = await Dress.find().sort({ createdAt: -1 });
        res.json(dresses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST: Add new dress
app.post('/api/dresses', async (req, res) => {
    const dress = new Dress({
        name: req.body.name,
        brand: req.body.brand,
        size: req.body.size,
        color: req.body.color,
        image: req.body.image
    });

    try {
        const newDress = await dress.save();
        res.status(201).json(newDress);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PUT: Update dress
app.put('/api/dresses/:id', async (req, res) => {
    try {
        const updatedDress = await Dress.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true } // Return the updated document
        );
        res.json(updatedDress);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE: Delete dress
app.delete('/api/dresses/:id', async (req, res) => {
    try {
        await Dress.findByIdAndDelete(req.params.id);
        res.json({ message: 'Dress deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Export the Express API
module.exports = app;

// Only run the server if this file is the main entry point (local development)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
}
