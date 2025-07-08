const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const uploadController = require('../controllers/pieceUploaderController');

// Créer le dossier s'il n'existe pas
const uploadDir = path.join(__dirname, '../../dossier_client/upload');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuration de Multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // On garde simplement le nom original ici
        cb(null, file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 100 * 1024 * 1024 // Limite à 100MB
    },
    fileFilter: function (req, file, cb) {
        const allowedMimeTypes = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'image/gif',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        if (!allowedMimeTypes.includes(file.mimetype)) {
            return cb(new Error('Type de fichier non supporté. Formats acceptés : PDF, JPEG, PNG, GIF, DOC, DOCX'));
        }

        // Vérifie si le fichier existe déjà
        const filePath = path.join(uploadDir, file.originalname);
        if (fs.existsSync(filePath)) {
            // Fichier existant, on ignore silencieusement
            return cb(null, false);
        }

        // Fichier accepté
        cb(null, true);
    }
});

// Route POST avec middleware Multer
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        // Cas où le fichier existe déjà
        if (!req.file) {
            return res.json({
                success: true,
                message: 'Le fichier existe déjà, veuillez en changer'
            });
        }


        const { piece_id, dossier_id, file_name, expire, metadata } = req.body;

        if (!piece_id || !dossier_id || !file_name || !metadata) {
            return res.status(400).json({
                success: false,
                message: 'Données manquantes'
            });
        }

        // Appel au contrôleur
        const result = await uploadController.handleUpload({
            file: req.file,
            piece_id: parseInt(piece_id),
            dossier_id: parseInt(dossier_id),
            file_name: file_name,
            expire: expire,
            metadata: metadata
        });

        res.json(result);
    } catch (error) {
        console.error('Erreur lors de l\'upload:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'upload du fichier'
        });
    }
});

// Route pour récupérer tous les fichiers d'un dossier
router.get('/data/:dossierId', function (req, res) {
    const { dossierId } = req.params;
    uploadController.getAllFilesByDossierId(dossierId)
        .then(result => {
            res.json(result);
        })
        .catch(error => {
            console.error('Erreur lors de la récupération des fichiers:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des fichiers'
            });
        });
});

// Route pour insérer les valeurs de métadonnées d'une pièce pour un fichier donné
router.post('/meta_value', uploadController.insertMetaValue);


module.exports = router;
