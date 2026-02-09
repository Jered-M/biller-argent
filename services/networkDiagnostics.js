/**
 * Service de diagnostic réseau pour TFLite
 * Aide à identifier les problèmes de connexion API
 */

const LOCAL_API_URL = 'http://172.20.10.2:5000';
const REMOTE_API_URL = 'https://apibillet-1.onrender.com';

/**
 * Teste la connectivité réseau généralement
 */
export const testNetworkConnectivity = async () => {
  try {
    console.log('\n📡 ═══════════════════════════════════');
    console.log('📡 [DIAGNOSTIC RÉSEAU] Test connectivité...');
    
    const tests = [];
    
    // Test 1: Internet général (DNS)
    try {
      const dnsTest = await Promise.race([
        fetch('https://www.google.com', { method: 'HEAD' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000))
      ]);
      tests.push({ name: 'Internet (Google)', status: dnsTest.ok ? '✅' : '❌' });
    } catch (err) {
      tests.push({ name: 'Internet (Google)', status: '❌', error: err.message });
    }
    
    // Test 2: API distante
    try {
      const remoteTest = await Promise.race([
        fetch(`${REMOTE_API_URL}/health`, { method: 'GET' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000))
      ]);
      tests.push({ name: 'API distante (Render)', status: remoteTest.ok ? '✅' : '❌' });
    } catch (err) {
      tests.push({ name: 'API distante (Render)', status: '❌', error: err.message });
    }
    
    // Test 3: API locale
    try {
      const localTest = await Promise.race([
        fetch(`${LOCAL_API_URL}/health`, { method: 'GET' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 2000))
      ]);
      tests.push({ name: 'API locale (172.20.10.2)', status: localTest.ok ? '✅' : '❌' });
    } catch (err) {
      tests.push({ name: 'API locale (172.20.10.2)', status: '❌', error: err.message });
    }
    
    // Afficher les résultats
    console.log('\n📊 Résultats:');
    tests.forEach(test => {
      const errorMsg = test.error ? ` (${test.error})` : '';
      console.log(`   ${test.status} ${test.name}${errorMsg}`);
    });
    
    const allPassed = tests.every(t => t.status === '✅');
    console.log('\n' + (allPassed ? '✅' : '⚠️ ') + ' Test terminé');
    console.log('📡 ═══════════════════════════════════\n');
    
    return {
      allPassed,
      tests,
    };
  } catch (error) {
    console.error('❌ [DIAGNOSTIC RÉSEAU] Erreur:', error);
    throw error;
  }
};

/**
 * Teste spécifiquement la API distante avec un fichier
 */
export const testRemoteAPIWithFile = async (photoUri) => {
  try {
    console.log('\n📡 ═══════════════════════════════════');
    console.log('📡 [TEST API DISTANTE] Avec fichier...');
    console.log(`🌐 URL: ${REMOTE_API_URL}/predict`);
    
    // Convertir URI en Blob
    const response = await fetch(photoUri);
    const blob = await response.blob();
    
    // Préparer FormData
    const formData = new FormData();
    formData.append('file', blob, 'test.jpg');
    
    console.log('📤 Envoi requête...');
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    
    try {
      const apiResponse = await fetch(`${REMOTE_API_URL}/predict`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      
      console.log(`📨 Réponse: HTTP ${apiResponse.status}`);
      
      const data = await apiResponse.json();
      console.log('✅ Réponse JSON reçue');
      console.log('   Résultat:', data.result || 'N/A');
      console.log('   Confiance:', data.confidence || 'N/A');
      
      return { success: true, data };
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    console.error('❌ [TEST API DISTANTE] Erreur:', error.message);
    return { success: false, error: error.message };
  } finally {
    console.log('📡 ═══════════════════════════════════\n');
  }
};

/**
 * Diagnostic complet
 */
export const runFullDiagnostics = async (photoUri) => {
  console.log('\n🔍 ═══════════════════════════════════');
  console.log('🔍 [DIAGNOSTIC COMPLET] Bill Recognition');
  console.log('🔍 ═══════════════════════════════════\n');
  
  // Test 1: Connectivité réseau
  const networkTest = await testNetworkConnectivity();
  
  // Test 2: API distante avec fichier (si internet disponible)
  let apiTest = null;
  if (networkTest.allPassed && photoUri) {
    apiTest = await testRemoteAPIWithFile(photoUri);
  }
  
  console.log('\n📋 Résumé Diagnostic:');
  console.log(`   Réseau: ${networkTest.allPassed ? '✅ OK' : '⚠️ Problème détecté'}`);
  console.log(`   API distante: ${apiTest ? (apiTest.success ? '✅ OK' : '⚠️ Erreur') : '⏭️ Skipped'}`);
  console.log('\n🔍 ═══════════════════════════════════\n');
  
  return {
    networkTest,
    apiTest,
  };
};

export default {
  testNetworkConnectivity,
  testRemoteAPIWithFile,
  runFullDiagnostics,
};
