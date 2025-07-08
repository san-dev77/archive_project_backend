const pool = require('../../../db'); // adapte si besoin

/**
 * Scanne les fichiers expirables et enregistre des notifications pour ceux expirés.
 * Retourne le nombre de fichiers pouvant expirer.
 */
async function scanFichiersExpirablesEtNotifier() {
    try {
        console.log("🚀 Début du scan des fichiers expirables");

        // 1. Récupérer tous les fichiers pouvant expirer
        const fichiersQuery = `
     SELECT 
  dpf.*, 
  pmv.valeur AS date_expiration, 
  pmv.metadata_id,
  dp.libelle
FROM dossier_client.dossier_piece_file dpf
JOIN dossier_client.piece_meta_value pmv ON pmv.piece_file_id = dpf.id
JOIN dossier_client.piece_metadata pm ON pm.id = pmv.metadata_id
JOIN dossier_client.pieces dp ON dp.id = dpf.piece_id
WHERE dpf.expire = true
  AND pmv.valeur ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    `;
        const { rows: fichiers } = await pool.query(fichiersQuery);

        const now = new Date();
        const fichiersExpirés = fichiers.filter(f => {
            if (!f.date_expiration || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(f.date_expiration)) return false;
            const expDate = new Date(f.date_expiration);
            return !isNaN(expDate) && expDate < now;
        });

        // 2. Créer une notification pour chaque fichier expiré s'il n'en a pas déjà une
        const nouvellesPiecesExpirees = [];
        for (const fichier of fichiersExpirés) {
            const titre = `Fichier expiré : ${fichier.file_name}`;
            const checkNotif = `
        SELECT 1 FROM dossier_client.notification
        WHERE reference_type = 'DOSSIER_PIECE_FILE'
          AND reference_id = $1
          AND type_notification = 'ALERTE'
          AND titre = $2
        LIMIT 1
      `;
            const { rowCount } = await pool.query(checkNotif, [fichier.id, titre]);

            if (rowCount === 0) {
                const insertNotif = `
          INSERT INTO dossier_client.notification
          (titre, message, type_destinataire, type_notification, reference_type, reference_id)
          VALUES ($1, $2, $3, $4, $5, $6)
        `;
                const message = `Le fichier "${fichier.file_name}" du dossier ${fichier.dossier_id} a expiré le ${fichier.date_expiration}.`;
                await pool.query(insertNotif, [
                    titre,
                    message,
                    'GLOBAL',
                    'ALERTE',
                    'DOSSIER_PIECE_FILE',
                    fichier.id
                ]);
                console.log(`🔔 Notification créée : ${titre}`);
                nouvellesPiecesExpirees.push(fichier);
            } else {
                console.log(`⏩ Notification déjà existante : ${titre}`);
            }
        }
        if (nouvellesPiecesExpirees.length > 0) {
            console.log('📝 Nouvelles pièces expirées détectées :');
            nouvellesPiecesExpirees.forEach(piece => {
                console.log(piece);
            });
        } else {
            console.log('Aucune nouvelle pièce expirée détectée lors de ce scan.');
        }

        // 3. Notifier les fichiers qui vont bientôt expirer
        const fichiersProchesExpirationQuery = `
      SELECT COUNT(*) AS nb
      FROM dossier_client.dossier_piece_file dpf
      JOIN dossier_client.piece_meta_value pmv ON pmv.piece_file_id = dpf.id
      JOIN dossier_client.piece_metadata pm ON pm.id = pmv.metadata_id
      WHERE dpf.expire = true
        AND pmv.valeur ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
        AND (pmv.valeur)::date > NOW()::date
    `;
        const { rows } = await pool.query(fichiersProchesExpirationQuery);
        const nbAExpirer = parseInt(rows[0]?.nb || 0, 10);

        if (nbAExpirer > 0) {
            const titre = `Fichiers à expiration prochaine : ${nbAExpirer}`;
            const message = `Il y a actuellement ${nbAExpirer} fichier(s) qui vont expirer prochainement.`;

            const checkGlobalNotif = `
        SELECT 1 FROM dossier_client.notification
        WHERE reference_type = 'DOSSIER_PIECE_FILE_GLOBAL'
          AND type_notification = 'INFO'
          AND titre = $1
        LIMIT 1
      `;
            const { rowCount: exists } = await pool.query(checkGlobalNotif, [titre]);

            if (!exists) {
                const insertGlobalNotif = `
          INSERT INTO dossier_client.notification
          (titre, message, type_destinataire, type_notification, reference_type)
          VALUES ($1, $2, $3, $4, $5)
        `;
                await pool.query(insertGlobalNotif, [
                    titre,
                    message,
                    'GLOBAL',
                    'INFO',
                    'DOSSIER_PIECE_FILE_GLOBAL'
                ]);
                console.log("🔔 Notification globale créée pour les fichiers à expiration prochaine.");
            } else {
                console.log("⏩ Notification globale déjà existante.");
            }
        }

        console.log("✅ Scan terminé. Total fichiers pouvant expirer :", fichiers.length);
        return fichiers.length;

    } catch (err) {
        console.error("❌ Erreur dans scanFichiersExpirablesEtNotifier :", err);
        throw err;
    }
}

module.exports = {
    scanFichiersExpirablesEtNotifier
};
