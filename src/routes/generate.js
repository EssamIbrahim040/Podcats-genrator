
import express from 'express';
import db from '../db/db.js';

const router = express.Router();

// POST /api/generate
router.post('/', async (req, res) => {
    const { text, url } = req.body;

    if (!text && !url) {
        return res.status(400).json({ error: 'Text or URL is required' });
    }

    // Mock Process:
    // 1. Analyze Content (Mock)
    // 2. Generate Title (Mock)
    // 3. Generate Script (Mock)
    // 4. TTS (Mock)

    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Save to DB
    await db.read();
    const newEpisode = {
        id: Date.now().toString(),
        title: "German Podcast - Auto Generated",
        // We will use frontend TTS, so audioUrl can be empty or semantic
        audioUrl: "",
        audioUrl: "",
        script: text || (url ? `Dies ist ein Podcast über den Link: ${url}. Hier ist eine Zusammenfassung des Inhalts.` : "Dies ist ein Beispieltext."),
        duration: "0:30", // Estimate
        status: 'ready',
        createdAt: new Date()
    };
    db.data.episodes.push(newEpisode);
    await db.write();

    // Return response
    res.json({
        success: true,
        title: newEpisode.title,
        episodes: [newEpisode],
        message: "Podcast generated successfully"
    });
});

export default router;
