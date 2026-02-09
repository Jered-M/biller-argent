import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import CameraScreen from '../components/CameraScreen';
import HomeScreen from '../components/HomeScreen';
import ResultScreen from '../components/ResultScreen';
import { initTFLiteModel, predictOfflineBill } from '../services/tfliteOffline';


/**
 * Fonction pour annoncer le résultat en français (3 fois)
 * NOTE: L'annonce se fait maintenant uniquement sur la page ResultScreen
 */
const speakResult = async (amount, currency) => {
  // Fonction vide - l'annonce se fait dans ResultScreen
  return;
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [billResult, setBillResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialiser le modèle TFLite au démarrage
  useEffect(() => {
    const initModel = async () => {
      try {
        console.log('🚀 [APP] Initialisation du modèle TFLite...');
        const success = await initTFLiteModel();
        if (!success) {
          setError('Erreur lors du chargement du modèle');
          console.error('❌ [APP] Impossible de charger le modèle TFLite');
        } else {
          console.log('✅ [APP] Modèle TFLite chargé avec succès');
        }
      } catch (err) {
        console.error('❌ [APP] Erreur initialisation:', err);
        setError('Erreur lors du chargement du modèle');
      }
    };

    initModel();
  }, []);

  const handleScanBill = () => {
    setCurrentScreen('camera');
    setError(null);
  };

  const handlePhotoTaken = async (photoUri) => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('🚀 [APP] Traitement photo:', photoUri);
      console.log('📤 [APP] Prédiction 100% HORS LIGNE...');

      // Prédiction 100% hors ligne avec TFLite
      const result = await predictOfflineBill(photoUri);


      console.log('✅ [APP] Résultat:', result);

      // Annoncer le résultat vocalement (attend l'annonce complète)
      if (result.label) {
        await speakResult(result.label, '');
      }

      setBillResult(result);
      setCurrentScreen('result');
    } catch (err) {
      console.error('❌ [APP] Erreur:', err.message);
      setError(err.message);
      setCurrentScreen('camera');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackHome = () => {
    setCurrentScreen('home');
    setBillResult(null);
    setError(null);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'camera':
        return (
          <CameraScreen
            onPhotoTaken={handlePhotoTaken}
            isLoading={isLoading}
            error={error}
            onCancel={handleBackHome}
          />
        );
      case 'result':
        return (
          <ResultScreen
            result={billResult}
            onScanAgain={handleScanBill}
            onBackHome={handleBackHome}
          />
        );
      default:
        return <HomeScreen onScanBill={handleScanBill} />;
    }
  };

  return (
    <View style={styles.container}>
      {renderScreen()}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
