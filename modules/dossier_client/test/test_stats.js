const Stats = require('../models/stats');

// Test simple des statistiques
async function testStats() {
    try {
        console.log('🧪 Test des statistiques Digi-Doc...\n');

        // Test 1: Vue d'ensemble
        console.log('1️⃣ Test de la vue d\'ensemble...');
        const overview = await Stats.getSystemOverview();
        console.log('✅ Vue d\'ensemble:', overview);
        console.log('');

        // Test 2: Statistiques des clients
        console.log('2️⃣ Test des statistiques des clients...');
        const clientStats = await Stats.getClientStats();
        console.log('✅ Stats clients:', clientStats);
        console.log('');

        // Test 3: Statistiques des comptes
        console.log('3️⃣ Test des statistiques des comptes...');
        const compteStats = await Stats.getCompteStats();
        console.log('✅ Stats comptes:', compteStats);
        console.log('');

        // Test 4: Statistiques de performance
        console.log('4️⃣ Test des statistiques de performance...');
        const perfStats = await Stats.getPerformanceStats();
        console.log('✅ Stats performance:', perfStats);
        console.log('');

        console.log('🎉 Tous les tests sont passés avec succès !');

    } catch (error) {
        console.error('❌ Erreur lors des tests:', error);
    }
}

// Test des routes (simulation)
function testRoutes() {
    console.log('🛣️  Test des routes disponibles:');
    console.log('');
    console.log('GET /dossier_client/stats/overview     - Vue d\'ensemble');
    console.log('GET /dossier_client/stats/clients      - Stats clients');
    console.log('GET /dossier_client/stats/comptes      - Stats comptes');
    console.log('GET /dossier_client/stats/dossiers     - Stats dossiers');
    console.log('GET /dossier_client/stats/pieces       - Stats pièces');
    console.log('GET /dossier_client/stats/structures   - Stats structures');
    console.log('GET /dossier_client/stats/gestionnaires - Stats gestionnaires');
    console.log('GET /dossier_client/stats/notifications - Stats notifications');
    console.log('GET /dossier_client/stats/performance  - Stats performance');
    console.log('GET /dossier_client/stats/custom       - Stats personnalisées');
    console.log('GET /dossier_client/stats/realtime     - Stats temps réel');
    console.log('GET /dossier_client/stats/all          - Toutes les stats');
    console.log('');
}

// Exemple d'utilisation
function showUsageExamples() {
    console.log('📚 Exemples d\'utilisation:');
    console.log('');
    console.log('// Récupérer toutes les statistiques');
    console.log('fetch(\'/dossier_client/stats/all\')');
    console.log('');
    console.log('// Statistiques des clients uniquement');
    console.log('fetch(\'/dossier_client/stats/clients\')');
    console.log('');
    console.log('// Statistiques personnalisées');
    console.log('fetch(\'/dossier_client/stats/custom?type=clients&periode=30\')');
    console.log('');
    console.log('// Statistiques en temps réel');
    console.log('fetch(\'/dossier_client/stats/realtime?hours=48\')');
    console.log('');
}

// Fonction principale
async function main() {
    console.log('🚀 Démarrage des tests de l\'API des statistiques Digi-Doc\n');

    // Test des modèles
    await testStats();

    console.log('');
    console.log('='.repeat(60));
    console.log('');

    // Test des routes
    testRoutes();

    console.log('='.repeat(60));
    console.log('');

    // Exemples d'utilisation
    showUsageExamples();

    console.log('✨ Tests terminés !');
}

// Exécuter les tests si le fichier est appelé directement
if (require.main === module) {
    main().catch(console.error);
}

module.exports = {
    testStats,
    testRoutes,
    showUsageExamples
};
