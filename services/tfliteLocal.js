/**
 * Service TFLite Local pour bill-recognition-v2
 * Mode hybride: Essaie API locale, puis API distante
 * Compatible React Native/Expo (pas de dépendances TensorFlow.js)
 */

import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { preprocessImage } from './imagePreprocessing';

const BILL_LABELS = {
  0: "100 CDF",
  1: "50 CDF",
  2: "200 CDF",
  3: "500 CDF",
  4: "1000 CDF",
  5: "5000 CDF",
  6: "10000 CDF",
  7: "20000 CDF",
  8: "100 USD",
  9: "5 USD",
  10: "10 USD",
  11: "50 USD",
  12: "20 USD",
  13: "1 USD",
};

// Essayer l'API locale d'abord, puis l'API distante
// ⚠️ IMPORTANT: Remplacer 172.20.10.2 par votre adresse IP PC si besoin
// Pour connaître votre IP: Windows cmd -> ipconfig
const LOCAL_API_URL = 'http://172.20.10.2:5000';  // Adresse IP du serveur backend
const REMOTE_API_URL = 'https://apibillet-1.onrender.com';

let modelReady = false;
let isLocalAPIAvailable = false;

/**
 * Initialise le service (vérification API)
 */
export const initTFLiteModel = async () => {
  try {
    console.log('🤖 [TFLITE LOCAL] Initialisation...');
    
    // Tester si l'API locale est disponible
    try {
      const response = await Promise.race([
        fetch(`${LOCAL_API_URL}/health`, { method: 'GET', timeout: 2000 }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 2000))
      ]);
      
      if (response.ok) {
        isLocalAPIAvailable = true;
        console.log('✅ [TFLITE LOCAL] API locale disponible');
      }
    } catch (err) {
      isLocalAPIAvailable = false;
      console.log('⚠️  [TFLITE LOCAL] API locale non disponible, utilisation API distante');
    }
    
    modelReady = true;
    console.log('✅ [TFLITE LOCAL] Prêt');
    return true;
  } catch (error) {
    console.error('❌ [TFLITE LOCAL]:', error.message);
    modelReady = false;
    return false;
  }
};

/**
 * Convertir URI locale en Base64 (compatible React Native)
 * ✅ Approche: Lire le fichier avec FileSystem → Base64
 * ❌ Pas: fetch(photoUri) qui retourne Blob vide
 */
const uriToBase64 = async (uri) => {
  try {
    console.log('🔄 [TFLITE LOCAL] Lecture fichier:', uri.substring(uri.length - 30));
    
    // Lire le fichier binaire avec FileSystem (compatible React Native)
    // ✅ Utiliser la string 'base64' directement
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: 'base64',
    });
    
    console.log(`✅ [TFLITE LOCAL] Fichier lu: ${base64.length} caractères base64`);
    return base64;
  } catch (error) {
    console.error('❌ [TFLITE LOCAL] Erreur lecture fichier:', error.message);
    throw error;
  }
};

/**
 * Créer FormData avec base64 encodé
 * ✅ React Native: Utiliser data URI au lieu de Uint8Array
 */
const createFormDataFromBase64 = async (base64Data) => {
  try {
    // ✅ Approche React Native: Utiliser data: URI
    const dataUri = `data:image/jpeg;base64,${base64Data}`;
    
    // Créer FormData
    const formData = new FormData();
    formData.append('file', {
      uri: dataUri,
      type: 'image/jpeg',
      name: 'bill.jpg',
    });
    
    console.log(`✅ [TFLITE LOCAL] FormData créé avec data URI`);
    return formData;
  } catch (error) {
    console.error('❌ [TFLITE LOCAL] Erreur FormData:', error.message);
    throw error;
  }
};

/**
 * Prédiction avec API locale ou distante
 */
export const predictLocalBill = async (photoUri) => {
  let timeoutId = null;
  
  try {
    if (!modelReady) {
      throw new Error('Modèle non initialisé');
    }

    console.log('🎯 [TFLITE LOCAL] Prédiction...');
    
    // Utiliser le prétraitement optimisé
    const result = await preprocessImage(photoUri);
    
    console.log('📷 [TFLITE LOCAL] Image prétraitée:', result.uri);
    
    // ✅ NOUVEAU: Convertir l'URI en Base64 (compatible React Native)
    console.log('🔄 [TFLITE LOCAL] Conversion image en Base64...');
    const base64 = await uriToBase64(result.uri);
    
    // Créer FormData avec le base64
    const formData = await createFormDataFromBase64(base64);
    
    // Essayer l'API locale d'abord
    let apiUrl = REMOTE_API_URL;
    let source = '📡 API distante';
    
    if (isLocalAPIAvailable) {
      apiUrl = LOCAL_API_URL;
      source = '💻 API locale';
    }
    
    console.log(`${source}...`);
    console.log(`🌐 URL: ${apiUrl}/predict`);
    
    console.log('⏳ [TFLITE LOCAL] Envoi de la requête (timeout: 30s)...');
    
    // Fetch avec timeout explicite (30 secondes)
    const controller = new AbortController();
    timeoutId = setTimeout(() => controller.abort(), 30000);
    
    let response;
    try {
      response = await fetch(`${apiUrl}/predict`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
    } catch (fetchError) {
      clearTimeout(timeoutId);
      timeoutId = null;
      
      // Si l'API locale timeout, fallback sur l'API distante
      if (apiUrl === LOCAL_API_URL && fetchError.name === 'AbortError') {
        console.warn('⚠️  [TFLITE LOCAL] API locale timeout, essai API distante...');
        isLocalAPIAvailable = false;
        
        // Reconvertir le base64 pour la deuxième tentative
        const remoteFormData = await createFormDataFromBase64(base64);
        
        const remoteController = new AbortController();
        const remoteTimeoutId = setTimeout(() => remoteController.abort(), 30000);
        
        try {
          response = await fetch(`${REMOTE_API_URL}/predict`, {
            method: 'POST',
            body: remoteFormData,
            signal: remoteController.signal,
          });
        } finally {
          clearTimeout(remoteTimeoutId);
        }
      } else {
        throw fetchError;
      }
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }
    
    console.log(`📨 [TFLITE LOCAL] Réponse reçue: HTTP ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ [TFLITE LOCAL] Erreur HTTP ${response.status}`);
      console.error('Réponse:', errorText);
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }
    
    // Lire la réponse
    console.log('📄 [TFLITE LOCAL] Parsing JSON...');
    let data;
    try {
      data = await response.json();
    } catch (parseError) {
      console.error('❌ [TFLITE LOCAL] Erreur parsing JSON:', parseError);
      const text = await response.text();
      console.error('Contenu reçu:', text);
      throw new Error(`Erreur parsing JSON: ${parseError.message}`);
    }
    
    console.log('✅ [TFLITE LOCAL] Réponse:', data);
    
    // Vérifier que on a un résultat
    if (!data.result) {
      console.error('❌ [TFLITE LOCAL] Pas de résultat dans la réponse');
      throw new Error('Pas de résultat retourné');
    }
    
    console.log('✅ [TFLITE LOCAL] Résultat:', data.result);
    console.log(`   Confiance: ${data.confidence || 0}`);
    
    return {
      result: data.result,
      confidence: data.confidence || 0,
      label: data.result,
      all_scores: data.all_scores || [],
    };
  } catch (error) {
    console.error('❌ [TFLITE LOCAL]:', error.message);
    if (error.stack) {
      console.error('   Stack:', error.stack);
    }
    throw error;
  }
};

/**
 * Retourne l'état du service
 */
export const isTFLiteReady = () => modelReady;

/**
 * Retourne l'API utilisée
 */
export const isUsingLocalAPI = () => isLocalAPIAvailable;

/**
 * Cleanup
 */
export const unloadTFLiteModel = () => {
  modelReady = false;
};

export default {
  initTFLiteModel,
  predictLocalBill,
  isTFLiteReady,
  isUsingLocalAPI,
  unloadTFLiteModel,
};
