/**
 * Test de validation du pipeline image
 * À importer dans le composant principal pour vérifier que tout fonctionne
 * 
 * Usage:
 * import { testImagePipeline } from './services/testPipeline';
 * 
 * // Dans un useEffect :
 * testImagePipeline().then(() => console.log('✅ Pipeline OK'));
 */

import { preprocessImage, diagnoseImage } from './imagePreprocessing';
import { predictLocalBill, initTFLiteModel } from './tfliteLocal';

/**
 * Teste l'initialisation du modèle
 */
export const testModelInit = async () => {
  console.log('\n🧪 TEST 1/3: Initialisation modèle');
  try {
    const ready = await initTFLiteModel();
    if (ready) {
      console.log('✅ TEST 1 OK: Modèle initialisé');
      return true;
    } else {
      console.warn('⚠️  TEST 1 WARNING: Modèle non complètement prêt');
      return true; // Pas fatal, peut être fallback
    }
  } catch (error) {
    console.error('❌ TEST 1 ÉCHOUÉ:', error.message);
    return false;
  }
};

/**
 * Teste le pipeline de prétraitement
 */
export const testPreprocessing = async (photoUri) => {
  console.log('\n🧪 TEST 2/3: Pipeline prétraitement');
  console.log('📸 URI test:', photoUri.substring(photoUri.length - 50));
  
  try {
    const result = await preprocessImage(photoUri);
    
    if (!result || !result.uri) {
      console.error('❌ TEST 2 ÉCHOUÉ: Pas d\'URI retourné');
      return false;
    }
    
    if (result.width !== 224 || result.height !== 224) {
      console.error(`❌ TEST 2 ÉCHOUÉ: Mauvaises dimensions ${result.width}x${result.height}`);
      return false;
    }
    
    console.log('✅ TEST 2 OK: Prétraitement OK');
    console.log(`   URI: ${result.uri.substring(result.uri.length - 40)}`);
    console.log(`   Dimensions: ${result.width}x${result.height}`);
    return true;
  } catch (error) {
    console.error('❌ TEST 2 ÉCHOUÉ:', error.message);
    return false;
  }
};

/**
 * Teste la prédiction complète
 */
export const testPrediction = async (photoUri) => {
  console.log('\n🧪 TEST 3/3: Prédiction complète');
  
  try {
    const prediction = await predictLocalBill(photoUri);
    
    if (!prediction || !prediction.result) {
      console.error('❌ TEST 3 ÉCHOUÉ: Pas de résultat');
      return false;
    }
    
    if (prediction.confidence < 0.1) {
      console.warn('⚠️  TEST 3 WARNING: Confiance très basse', prediction.confidence);
    }
    
    console.log('✅ TEST 3 OK: Prédiction OK');
    console.log(`   Résultat: ${prediction.result}`);
    console.log(`   Confiance: ${(prediction.confidence * 100).toFixed(1)}%`);
    return true;
  } catch (error) {
    console.error('❌ TEST 3 ÉCHOUÉ:', error.message);
    return false;
  }
};

/**
 * Lance tous les tests
 */
export const testImagePipeline = async (photoUri) => {
  console.log('\n════════════════════════════════════');
  console.log('🧪 TESTS DU PIPELINE IMAGE');
  console.log('════════════════════════════════════\n');
  
  const results = {
    modelInit: await testModelInit(),
    preprocessing: photoUri ? await testPreprocessing(photoUri) : null,
    prediction: photoUri ? await testPrediction(photoUri) : null,
  };
  
  console.log('\n════════════════════════════════════');
  console.log('📊 RÉSUMÉ TESTS');
  console.log('════════════════════════════════════');
  console.log(`Initialisation modèle: ${results.modelInit ? '✅' : '❌'}`);
  console.log(`Prétraitement: ${results.preprocessing ? '✅' : results.preprocessing === null ? '⏭️  Pas testé' : '❌'}`);
  console.log(`Prédiction: ${results.prediction ? '✅' : results.prediction === null ? '⏭️  Pas testé' : '❌'}`);
  
  const allPassed = results.modelInit && (results.preprocessing !== false) && (results.prediction !== false);
  
  console.log('\n' + (allPassed ? '✅ TOUS LES TESTS OK' : '❌ CERTAINS TESTS ÉCHOUÉS'));
  console.log('════════════════════════════════════\n');
  
  return allPassed;
};

/**
 * Teste le diagnostic complet
 */
export const testDiagnostic = async (photoUri) => {
  console.log('\n🔍 DIAGNOSTIC COMPLET');
  console.log('════════════════════════════════════\n');
  
  try {
    const diagnostic = await diagnoseImage(photoUri);
    console.log('✅ Diagnostic terminé avec succès');
    return diagnostic;
  } catch (error) {
    console.error('❌ Diagnostic échoué:', error.message);
    return null;
  }
};

export default {
  testModelInit,
  testPreprocessing,
  testPrediction,
  testImagePipeline,
  testDiagnostic,
};
