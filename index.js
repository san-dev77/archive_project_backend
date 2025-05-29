const express = require("express")
const cors = require('cors')

const app = express()

const corsOptions = {
    origin: 'http://localhost:3000', // L'origine autorisée (votre frontend)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}

const agenceRoutes = require('./modules/dossier_client/routes/agences_routes');
const gestionnaireRoutes = require('./modules/dossier_client/routes/gestionnaire_routes');
const clientRoutes = require('./modules/dossier_client/routes/client_routes');
const compteRoutes = require('./modules/dossier_client/routes/compte_routes');
const piecesRoutes = require('./modules/dossier_client/routes/piecesRoutest');
const typeDocumentRoutes = require('./modules/dossier_client/routes/type_documentRoutes');
const metadataRoutes = require('./modules/dossier_client/routes/metadataRoutes');
const dossierRoutes = require('./modules/dossier_client/routes/dossierRoutes');
const typeCompteClientTypeRoutes = require('./modules/dossier_client/routes/type_client_typeCompteRoutes');
const typeCompteDocTypeRoutes = require('./modules/dossier_client/routes/type_compte_doctypeRoutes');
app.use(cors(corsOptions))
app.use(express.json())


app.use('/dossier_client/agence', agenceRoutes);
app.use('/dossier_client/gestionnaire', gestionnaireRoutes);
app.use('/dossier_client/client', clientRoutes);
app.use('/dossier_client/compte', compteRoutes);
app.use('/dossier_client/pieces', piecesRoutes);
app.use('/dossier_client/type_document', typeDocumentRoutes);
app.use('/dossier_client/metadata', metadataRoutes);
app.use('/dossier_client/type_client_type_compte', typeCompteClientTypeRoutes);
app.use('/dossier_client/type_compte_doctype', typeCompteDocTypeRoutes);
app.use('/dossier_client/dossiers', dossierRoutes);

app.listen(3001, () => {
    console.log("serveur lancé au port 3001");

})