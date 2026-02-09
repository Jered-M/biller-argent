/**
 * Service API pour communiquer avec le backend
 * Gère l'envoi des photos pour la reconnaissance des billets
 */

const API_BASE_URL = 'https://apibillet-1.onrender.com';

export const predictBill = async (photoUri, options = {}) => {
  const { timeout = 180000 } = options; // 180 secondes (3 min pour Render cold start)

  if (!photoUri || typeof photoUri !== 'string') {
    throw new Error('URI de photo invalide');
  }

  try {
    console.log('📤 [API] Démarrage prédiction...');
    console.log('📤 [API] Photo URI:', photoUri);

    // FormData simple (FileReader n'existe pas en React Native!)
    const formData = new FormData();
    const photoName = photoUri.split('/').pop() || 'bill.jpg';
    
    formData.append('file', {
      uri: photoUri,
      name: photoName,
      type: 'image/jpeg',
    });

    console.log('📤 [API] Envoi FormData:', photoName);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    console.log('📤 [API] Envoi vers:', `${API_BASE_URL}/predict`);

    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log('📤 [API] Réponse HTTP:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.message || `Erreur ${response.status}`;
      console.error('❌ [API] Erreur serveur:', errorMessage);
      throw new Error(`Erreur serveur: ${errorMessage}`);
    }

    const data = await response.json();

    console.log('✅ [API] Réponse reçue:', data);

    if (!data.result) {
      throw new Error('Réponse API invalide');
    }

    // Vérifier la confiance (25% minimum - modèle à améliorer)
    if (data.confidence < 0.50) {
      console.warn(`⚠️  [API] Confiance trop basse: ${(data.confidence * 100).toFixed(2)}%`);
      throw new Error(`Confiance insuffisante (${(data.confidence * 100).toFixed(2)}%). Veuillez réessayer avec une meilleure image.`);
    }

    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      console.error('⏱️  [API] Délai dépassé');
      throw new Error('Délai d\'attente dépassé');
    }

    if (error instanceof SyntaxError) {
      throw new Error('Réponse serveur invalide');
    }

    throw error;
  }
};

export const checkAPIHealth = async () => {
  try {
    console.log('🏥 [HEALTH] Vérification santé API...');
    console.log('🏥 [HEALTH] URL:', `${API_BASE_URL}/health`);
    
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      timeout: 5000,
    });
    
    console.log('🏥 [HEALTH] Réponse:', response.status);
    const data = await response.json();
    console.log('✅ [HEALTH] API en ligne:', data);
    
    return response.ok;
  } catch (error) {
    console.error('❌ [HEALTH] API non accessible:', error);
    return false;
  }
};

export const testUpload = async (photoUri) => {
  try {
    console.log('🧪 [TEST] Test upload...');
    
    const formData = new FormData();
    formData.append('file', {
      uri: photoUri,
      name: 'test.jpg',
      type: 'image/jpeg',
    });

    console.log('🧪 [TEST] Envoi vers:', `${API_BASE_URL}/test-upload`);
    
    const response = await fetch(`${API_BASE_URL}/test-upload`, {
      method: 'POST',
      body: formData,
    });
    
    console.log('🧪 [TEST] Réponse:', response.status);
    const data = await response.json();
    console.log('✅ [TEST] Résultat:', data);
    
    return data;
  } catch (error) {
    console.error('❌ [TEST] Erreur:', error);
    throw error;
  }
};

export default {
  predictBill,
  checkAPIHealth,
};
