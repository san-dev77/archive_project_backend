const pieceUploaderModel = require('../models/pieceUploader');

const handleUpload = async (data) => {
    console.log(data);

    try {
        const { file, piece_id, dossier_id, file_name } = data;

        if (!file || !piece_id || !dossier_id || !file_name) {
            throw new Error('Données manquantes pour l\'upload');
        }

        // Créer une nouvelle entrée pour le fichier
        const newFile = await pieceUploaderModel.uploadPieceFile(
            dossier_id,
            piece_id,
            file.filename,
            file_name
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
};

module.exports = {
    handleUpload,
    getAllFilesByDossierId,
    getFilesByDossier,
    getFileById,
    deleteFile
};