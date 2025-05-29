const express = require('express');
const router = express.Router();
const db = require('../../../db');

// Route GET simple
router.get('/dossiers', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM archive.dossier');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur lors de la récupération' });
    }
});

module.exports = router;
