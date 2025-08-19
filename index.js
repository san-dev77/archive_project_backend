const express = require("express")
const cors = require('cors')
const path = require('path')
const cron = require('node-cron');

const app = express()

const corsOptions = {
    origin: 'http://localhost:3000', // L'origine autorisée (votre frontend)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}

const { scanFichiersExpirablesEtNotifier } = require('./modules/dossier_client/services/scanPiecesExpirables')

const agenceRoutes = require('./modules/dossier_client/routes/agences_routes');
const gestionnaireRoutes = require('./modules/dossier_client/routes/gestionnaire_routes');
const clientRoutes = require('./modules/dossier_client/routes/client_routes');
//new client table
const clientsRoutes = require('./modules/dossier_client/routes/clients_routes');
const searchRoutes = require('./modules/dossier_client/routes/searchRoutes');
const compteRoutes = require('./modules/dossier_client/routes/compte_routes');
const piecesRoutes = require('./modules/dossier_client/routes/piecesRoutest');
const typeDocumentRoutes = require('./modules/dossier_client/routes/type_documentRoutes');
const metadataRoutes = require('./modules/dossier_client/routes/metadataRoutes');
const dossierRoutes = require('./modules/dossier_client/routes/dossierRoutes');
const loginRoute = require('./modules/dossier_client/routes/login_route');
const structureRoute = require('./modules/dossier_client/routes/structure_routes');
const dossierClientUploadRoutes = require('./modules/dossier_client/routes/pieceUploaderRoutes');
const typeCompteClientTypeRoutes = require('./modules/dossier_client/routes/type_client_typeCompteRoutes');
const typeCompteDocTypeRoutes = require('./modules/dossier_client/routes/type_compte_doctypeRoutes');
const statsRoutes = require('./modules/dossier_client/routes/statsRoutes');

app.use(cors(corsOptions))
app.use(express.json())

// Servir les fichiers statiques du dossier uploads
app.use('/modules/dossier_client/upload', express.static(path.join(__dirname, '/modules/dossier_client/upload')));

app.use('/dossier_client/agence', agenceRoutes);
app.use('/dossier_client/gestionnaire', gestionnaireRoutes);
app.use('/dossier_client/client', clientRoutes);
//new client table
app.use('/dossier_client/clients', clientsRoutes);
app.use('/dossier_client/login', loginRoute);
app.use('/dossier_client/search', searchRoutes);
app.use('/dossier_client/compte', compteRoutes);
app.use('/dossier_client/pieces', piecesRoutes);
app.use('/dossier_client/type_document', typeDocumentRoutes);
app.use('/dossier_client/metadata', metadataRoutes);
app.use('/dossier_client/structures', structureRoute);
app.use('/dossier_client/upload', dossierClientUploadRoutes);
app.use('/dossier_client/type_client_type_compte', typeCompteClientTypeRoutes);
app.use('/dossier_client/type_compte_doctype', typeCompteDocTypeRoutes);
app.use('/dossier_client/dossiers', dossierRoutes);
app.use('/dossier_client/stats', statsRoutes);

// Cron job : toutes les 5 secondes (pour test)
// cron.schedule('*/5 * * * * *', async () => {
//     console.log('Lancement du scan des fichiers expirables (cron)');
//     try {
//         const nb = await scanFichiersExpirablesEtNotifier();
//         console.log('Nombre de fichiers pouvant expirer :', nb);
//     } catch (err) {
//         console.error('Erreur lors du scan automatique :', err);
//     }
// });

app.listen(3001, () => {
    console.log("serveur lancé au port 3001");
})