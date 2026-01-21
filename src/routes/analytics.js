
import express from 'express';

const router = express.Router();

// GET /api/analytics
router.get('/', (req, res) => {
    // Mock Data
    res.json({
        totalPlays: 1245,
        dailyListeners: [120, 150, 180, 140, 200, 250, 300], // Last 7 days
        topEpisodes: [
            { title: "German Basics", plays: 450 },
            { title: "Advanced Grammar", plays: 320 },
            { title: "Daily News", plays: 210 }
        ]
    });
});

export default router;
