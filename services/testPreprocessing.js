/**
 * Script de test : Comparer le preprocessing Colab vs App
 */

import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Teste si l'image est bien envoyée et prétraitée
 */
export const testImagePreprocessing = async (photoUri) => {
  try {
    console.log('\n🧪 === TEST PREPROCESSING ===\n');
    
    // Étape 1 : Info sur l'image source
    console.log('📸 Image source:');
    console.log('  URI:', photoUri);
    
    // Étape 2 : Redimensionner
    const resized = await ImageManipulator.manipulateAsync(
      photoUri,
      [{ resize: { width: 224, height: 224 } }],
      { compress: 1.0, format: ImageManipulator.SaveFormat.JPEG }
    );
    
    console.log('✅ Redimensionnement: 224x224, qualité max');
    console.log('  URI:', resized.uri);
    
    // Étape 3 : Envoyer à l'API avec logs
    console.log('\n📡 Envoi à l\'API...');
    
    const formData = new FormData();
    formData.append('file', {
      uri: resized.uri,
      name: 'test.jpg',
      type: 'image/jpeg',
    });
    
    const response = await fetch('http://localhost:5000/predict', {
      method: 'POST',
      body: formData,
    });
    
    const data = await response.json();
    
    console.log('\n📊 Résultat API:');
    console.log('  Prédiction:', data.result);
    console.log('  Confiance:', data.confidence);
    console.log('  Tous les scores:', data.all_scores);
    
    // Étape 4 : Diagnostic
    console.log('\n🔍 DIAGNOSTIC:');
    
    if (data.confidence < 0.5) {
      console.warn('⚠️  ⚠️  CONFIANCE BASSE (< 50%)');
      console.warn('  → Vérifier la qualité de l\'image');
      console.warn('  → Vérifier les conditions de lumière');
      console.warn('  → Essayer différents angles');
    } else if (data.confidence < 0.7) {
      console.warn('⚠️  Confiance moyenne (50-70%)');
      console.log('  → Acceptable mais peut être amélioré');
    } else {
      console.log('✅ Confiance BONNE (> 70%)');
    }
    
    console.log('\n=== FIN TEST ===\n');
    
    return data;
  } catch (error) {
    console.error('❌ Erreur test:', error.message);
    throw error;
  }
};

export default { testImagePreprocessing };
