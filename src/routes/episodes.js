
import express from 'express';
import db from '../db/db.js';

const router = express.Router();

// GET /api/episodes
router.get('/', async (req, res) => {
    await db.read();
    res.json(db.data.episodes);
});

// GET /api/episodes/:id
router.get('/:id', async (req, res) => {
    await db.read();
    const episode = db.data.episodes.find(e => e.id === req.params.id);
    if (!episode) return res.status(404).json({ error: 'Episode not found' });
    res.json(episode);
});

// POST /api/episodes (Mock creation for now, usually done via generation)
router.post('/', async (req, res) => {
    await db.read();
    const newEpisode = {
        id: Date.now().toString(),
        title: req.body.title || 'New Episode',
        duration: '0:15',
        status: 'ready',
        ...req.body
    };
    db.data.episodes.push(newEpisode);
    await db.write();
    res.json(newEpisode);
});

// DELETE /api/episodes/:id
router.delete('/:id', async (req, res) => {
    console.log(`[DELETE] Request for ID: ${req.params.id}`);
    await db.read();
    const index = db.data.episodes.findIndex(e => e.id === req.params.id);
    console.log(`[DELETE] Found index: ${index}`);

    if (index === -1) return res.status(404).json({ error: 'Episode not found' });

    db.data.episodes.splice(index, 1);
    await db.write();
    res.json({ success: true, message: 'Episode deleted' });
});

export default router;
