const pieceUploaderModel = require('../models/pieceUploader');

const handleUpload = async (data) => {
    console.log(data);

    try {
        const { file, piece_id, dossier_id, file_name, expire, metadata } = data;

        // Créer une nouvelle entrée pour le fichier avec expire
        const newFile = await pieceUploaderModel.uploadPieceFile(
            dossier_id,
            piece_id,
            file_name,
            expire, // on passe expire ici
            metadata
        );

        return {
            success: true,
            message: 'Fichier uploadé avec succès',
            data: newFile
        };

    } catch (error) {
        console.error('Erreur dans handleUpload:', error);
        throw error;
    }
};

const getAllFilesByDossierId = async (dossier_id) => {
    try {
        if (!dossier_id) {
            throw new Error('ID du dossier requis');
        }

        const files = await pieceUploaderModel.getAllFilesByDossierId(dossier_id);
        return {
            success: true,
            data: files
        };
    } catch (error) {
        console.error('Erreur dans getAllFilesByDossierId:', error);
        throw error;
    }
};

const getFilesByDossier = async (dossierId) => {
    try {
        if (!dossierId) {
            throw new Error('ID du dossier requis');
        }

        const files = await pieceUploaderModel.getPieceFilesByDossier(dossierId);
        return {
            success: true,
            data: files
        };
    } catch (error) {
        console.error('Erreur dans getFilesByDossier:', error);
        throw error;
    }
};

const getFileById = async (id) => {
    try {
        if (!id) {
            throw new Error('ID du fichier requis');
        }

        const file = await pieceUploaderModel.getPieceFileById(id);

        if (!file) {
            throw new Error('Fichier non trouvé');
        }

        return {
            success: true,
            data: file
        };
    } catch (error) {
        console.error('Erreur dans getFileById:', error);
        throw error;
    }
};

const deleteFile = async (id) => {
    try {
        if (!id) {
            throw new Error('ID du fichier requis');
        }

        const file = await pieceUploaderModel.getPieceFileById(id);

        if (!file) {
            throw new Error('Fichier non trouvé');
        }

        // Supprimer le fichier physique
        const fs = require('fs');
        const path = require('path');
        const filePath = path.join(__dirname, '../../dossier_client/upload', file.file_name);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Supprimer l'entrée dans la base de données
        const deletedFile = await pieceUploaderModel.deletePieceFile(id);

        return {
            success: true,
            message: 'Fichier supprimé avec succès',
            data: deletedFile
        };
    } catch (error) {
        console.error('Erreur dans deleteFile:', error);
        throw error;
    }


}
    ;

const insertMetaValue = async (req, res) => {
    try {
        const { piece_file_id, metaValues } = req.body;
        if (!piece_file_id || !Array.isArray(metaValues) || metaValues.length === 0) {
            return res.status(400).json({ success: false, message: 'Paramètres requis manquants.' });
        }
        const result = await pieceUploaderModel.insertPieceMetaValues(piece_file_id, metaValues);
        return res.status(201).json({ success: true, data: result });
    } catch (error) {
        console.error('Erreur dans insertMetaValue:', error);
        return res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
};



module.exports = {
    handleUpload,
    insertMetaValue,
    getAllFilesByDossierId,
    getFilesByDossier,
    getFileById,
    deleteFile
};