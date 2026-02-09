import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';

/**
 * Composant DiagnosticsScreen
 * À ajouter dans app/diagnostics.tsx ou components/DiagnosticsScreen.tsx
 * 
 * Usage dans app/index.js:
 * ```
 * import DiagnosticsScreen from '../components/DiagnosticsScreen';
 * 
 * // Dans renderScreen()
 * case 'diagnostics':
 *   return (
 *     <DiagnosticsScreen
 *       onClose={handleBackHome}
 *       photoUri={photoUri} // optionnel
 *     />
 *   );
 * ```
 */

const DiagnosticsScreen = ({ onClose, photoUri = null }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);

  const runDiagnostics = async () => {
    setIsRunning(true);
    try {
      // Importer dynamiquement pour éviter erreurs au démarrage
      const { runFullDiagnostics } = await import('../services/networkDiagnostics');
      
      console.log('🔍 Lancement des diagnostics complets...');
      const diagnostics = await runFullDiagnostics(photoUri);
      
      setResults(diagnostics);
    } catch (error) {
      console.error('❌ Erreur diagnostics:', error);
      setResults({ error: error.message });
    } finally {
      setIsRunning(false);
    }
  };

  const getNetworkStatus = (tests) => {
    if (!tests) return '⏳ En attente...';
    
    const passed = tests.filter(t => t.status === '✅').length;
    const total = tests.length;
    
    if (passed === total) return `✅ Tous OK (${total}/${total})`;
    if (passed >= total / 2) return `⚠️ Partiel (${passed}/${total})`;
    return `❌ Problème (${passed}/${total})`;
  };

  const getAPIStatus = (apiTest) => {
    if (!apiTest) return '⏳ Non testé';
    if (apiTest.success) return '✅ Réponse reçue';
    if (apiTest.error?.includes('timeout')) return '⏱️ Timeout (> 30s)';
    return `❌ ${apiTest.error || 'Erreur'}`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>🔧 Diagnostics Réseau</Text>
        <Text style={styles.subtitle}>Bill Recognition v1.0.1</Text>
      </View>

      {!results ? (
        <View style={styles.mainContent}>
          <Text style={styles.description}>
            Testez votre connexion réseau et vérifiez que les APIs sont accessibles.
          </Text>

          <TouchableOpacity
            style={[styles.runButton, isRunning && styles.runButtonDisabled]}
            onPress={runDiagnostics}
            disabled={isRunning}
          >
            {isRunning ? (
              <>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.runButtonText}>  En cours...</Text>
              </>
            ) : (
              <Text style={styles.runButtonText}>▶️ Lancer Diagnostics</Text>
            )}
          </TouchableOpacity>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>ℹ️ Ce qui sera testé:</Text>
            <Text style={styles.infoItem}>• Connexion internet (Google DNS)</Text>
            <Text style={styles.infoItem}>• API distante (Render.com)</Text>
            <Text style={styles.infoItem}>• API locale (172.20.10.2:5000)</Text>
            {photoUri && <Text style={styles.infoItem}>• Test avec votre photo</Text>}
          </View>

          <View style={styles.warningBox}>
            <Text style={styles.warningTitle}>⚠️ Informations:</Text>
            <Text style={styles.warningText}>
              Les diagnostics vous aideront à identifier si c'est un problème de:
            </Text>
            <Text style={styles.warningItem}>• Connexion WiFi</Text>
            <Text style={styles.warningItem}>• API backend</Text>
            <Text style={styles.warningItem}>• Configuration téléphone</Text>
          </View>
        </View>
      ) : (
        <View style={styles.resultsContent}>
          <Text style={styles.resultsTitle}>📊 Résultats Diagnostics</Text>

          {/* Résumé */}
          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Réseau:</Text>
              <Text style={styles.summaryValue}>
                {getNetworkStatus(results.networkTest?.tests)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>API Distante:</Text>
              <Text style={styles.summaryValue}>
                {getAPIStatus(results.apiTest)}
              </Text>
            </View>
          </View>

          {/* Détails Réseau */}
          {results.networkTest?.tests && (
            <View style={styles.detailBox}>
              <Text style={styles.detailTitle}>🌐 Tests Réseau:</Text>
              {results.networkTest.tests.map((test, idx) => (
                <View key={idx} style={styles.testRow}>
                  <Text style={styles.testStatus}>{test.status}</Text>
                  <Text style={styles.testName}>{test.name}</Text>
                  {test.error && (
                    <Text style={styles.testError}>{test.error}</Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Détails API Test */}
          {results.apiTest && (
            <View style={styles.detailBox}>
              <Text style={styles.detailTitle}>📤 Test Fichier:</Text>
              {results.apiTest.success ? (
                <>
                  <Text style={styles.successText}>✅ Fichier envoyé avec succès!</Text>
                  {results.apiTest.data?.result && (
                    <Text style={styles.resultText}>
                      Résultat: {results.apiTest.data.result}
                    </Text>
                  )}
                  {results.apiTest.data?.confidence && (
                    <Text style={styles.confidenceText}>
                      Confiance: {(results.apiTest.data.confidence * 100).toFixed(1)}%
                    </Text>
                  )}
                </>
              ) : (
                <>
                  <Text style={styles.errorText}>❌ Erreur lors du test</Text>
                  <Text style={styles.errorDetailText}>{results.apiTest.error}</Text>
                </>
              )}
            </View>
          )}

          {/* Erreur Générale */}
          {results.error && (
            <View style={[styles.detailBox, styles.errorBox]}>
              <Text style={styles.detailTitle}>❌ Erreur:</Text>
              <Text style={styles.errorText}>{results.error}</Text>
            </View>
          )}

          {/* Recommandations */}
          <View style={styles.recommendationBox}>
            <Text style={styles.recommendationTitle}>💡 Recommandations:</Text>
            {results.networkTest?.allPassed ? (
              <Text style={styles.recommendationText}>
                ✅ Votre réseau semble OK. Si erreur persiste, vérifiez l'API backend.
              </Text>
            ) : (
              <Text style={styles.recommendationText}>
                ⚠️ Problème réseau détecté. Vérifiez votre WiFi ou connexion internet.
              </Text>
            )}
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.closeButton} onPress={onClose}>
        <Text style={styles.closeButtonText}>← Retour</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  mainContent: {
    marginTop: 20,
  },
  description: {
    fontSize: 16,
    color: '#555',
    marginBottom: 20,
    lineHeight: 24,
  },
  runButton: {
    backgroundColor: '#1a73e8',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  runButtonDisabled: {
    backgroundColor: '#999',
    opacity: 0.7,
  },
  runButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#1a73e8',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a73e8',
    marginBottom: 8,
  },
  infoItem: {
    fontSize: 13,
    color: '#0d47a1',
    marginVertical: 4,
  },
  warningBox: {
    backgroundColor: '#fff3e0',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ff9800',
    marginBottom: 8,
  },
  warningItem: {
    fontSize: 13,
    color: '#e65100',
    marginVertical: 4,
  },
  warningText: {
    fontSize: 13,
    color: '#e65100',
    marginBottom: 8,
  },
  resultsContent: {
    marginTop: 20,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  summaryBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a73e8',
  },
  detailBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  testRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 8,
  },
  testStatus: {
    fontSize: 16,
    marginRight: 12,
    minWidth: 20,
  },
  testName: {
    fontSize: 13,
    color: '#333',
    flex: 1,
  },
  testError: {
    fontSize: 11,
    color: '#ff6b6b',
    marginTop: 4,
    marginLeft: 32,
  },
  successText: {
    fontSize: 14,
    color: '#00b856',
    fontWeight: '600',
    marginBottom: 8,
  },
  resultText: {
    fontSize: 13,
    color: '#333',
    marginVertical: 4,
  },
  confidenceText: {
    fontSize: 13,
    color: '#666',
  },
  errorBox: {
    backgroundColor: '#ffebee',
    borderLeftColor: '#ff6b6b',
  },
  errorText: {
    fontSize: 14,
    color: '#ff6b6b',
    fontWeight: '600',
  },
  errorDetailText: {
    fontSize: 12,
    color: '#c62828',
    marginTop: 8,
  },
  recommendationBox: {
    backgroundColor: '#f1f8e9',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#7cb342',
    marginBottom: 20,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7cb342',
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 13,
    color: '#558b2f',
    lineHeight: 20,
  },
  closeButton: {
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginTop: 20,
  },
  closeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a73e8',
    textAlign: 'center',
  },
});

export default DiagnosticsScreen;
