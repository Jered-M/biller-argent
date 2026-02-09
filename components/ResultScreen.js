import { useEffect } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ResultScreen = ({ result, onScanAgain, onBackHome }) => {
  const parseResult = (resultStr) => {
    const parts = resultStr.split(' ');
    return {
      value: parts[0] || 'N/A',
      currency: parts[1] || 'N/A',
      fullText: resultStr,
    };
  };

  const billInfo = parseResult(result?.result || '');

  // Annonce vocale du résultat 3 fois
  useEffect(() => {
    const announceResult = async () => {
      const Speech = require('expo-speech');
      const text = `Le billet est de ${billInfo.value} ${billInfo.currency}`;

      try {
        for (let i = 0; i < 2; i++) {
          await new Promise(resolve => {
            Speech.speak(text, {
              language: 'fr-FR',
              pitch: 1.0,
              rate: 0.9,
              onDone: resolve,
              onError: resolve,
            });
          });
          // Délai de 1 seconde entre les annonces
          if (i < 2) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      } catch (err) {
        console.log('Erreur annonce résultat écran:', err);
      }
    };

    if (billInfo.value !== 'N/A' && billInfo.currency !== 'N/A') {
      announceResult();
    }
  }, [billInfo.value, billInfo.currency]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>✓ Résultat</Text>
          <Text style={styles.subtitle}>Billet reconnu</Text>
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineBadgeText}>⚡ Traitement Local (Hors Ligne)</Text>
          </View>
        </View>


        <View style={styles.resultCard}>
          <View style={styles.valueContainer}>
            <Text style={styles.value}>{billInfo.value}</Text>
            <Text style={styles.currencyLabel}>{billInfo.currency}</Text>
          </View>

          <View style={styles.resultTextContainer}>
            <Text style={styles.resultLabel}>Résultat:</Text>
            <Text style={styles.resultText}>{billInfo.fullText}</Text>
          </View>

          {result?.confidence !== undefined && (
            <View style={styles.confidenceContainer}>
              <Text style={styles.confidenceLabel}>Confiance:</Text>
              <View style={styles.confidenceBar}>
                <View
                  style={[
                    styles.confidenceFill,
                    {
                      width: `${Math.min(result.confidence * 100, 100)}%`,
                      backgroundColor: result.confidence > 0.7 ? '#4CAF50' : result.confidence > 0.5 ? '#FFC107' : '#FF9800'
                    }
                  ]}
                />
              </View>
              <Text style={[
                styles.confidenceText,
                {
                  color: result.confidence > 0.7 ? '#4CAF50' : result.confidence > 0.5 ? '#FFC107' : '#FF9800'
                }
              ]}>
                {(result.confidence * 100).toFixed(2)}%
              </Text>
            </View>
          )}

          {result?.warning && (
            <View style={styles.warningBox}>
              <Text style={styles.warningIcon}>⚠️</Text>
              <Text style={styles.warningText}>{result.warning}</Text>
            </View>
          )}
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>ℹ️ Informations</Text>
          <View style={styles.infoItem}>
            <Text style={styles.infoBullet}>•</Text>
            <Text style={styles.infoText}>
              Reconnaissance avec modèle IA
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoBullet}>•</Text>
            <Text style={styles.infoText}>
              Bonne illumination = meilleure précision
            </Text>
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={onScanAgain}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>📸 Scanner à nouveau</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onBackHome}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonTextSecondary}>🏠 Accueil</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  offlineBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  offlineBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2E7D32',
    textTransform: 'uppercase',
  },
  resultCard: {

    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3.84,
    elevation: 3,
  },
  valueContainer: {
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: '#f0f0f0',
  },
  value: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#1a73e8',
  },
  currencyLabel: {
    fontSize: 20,
    color: '#666',
    marginTop: 4,
    letterSpacing: 1,
  },
  resultTextContainer: {
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 12,
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  resultText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  confidenceContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  confidenceLabel: {
    fontSize: 12,
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  confidenceBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: '#1b5e20',
    borderRadius: 4,
  },
  confidenceText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1b5e20',
    textAlign: 'center',
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
    padding: 12,
    marginTop: 16,
    borderRadius: 4,
    alignItems: 'center',
  },
  warningIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: '#E65100',
    fontWeight: '500',
    lineHeight: 18,
  },
  infoSection: {
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a73e8',
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoBullet: {
    fontSize: 14,
    color: '#1a73e8',
    marginRight: 12,
    fontWeight: 'bold',
  },
  infoText: {
    fontSize: 13,
    color: '#333',
    flex: 1,
    lineHeight: 20,
  },
  actionButtons: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#1a73e8',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  secondaryButton: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1a73e8',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  buttonTextSecondary: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a73e8',
  },
});

export default ResultScreen;
