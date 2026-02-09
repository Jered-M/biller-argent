/**
 * Service de prétraitement image
 * ⚠️ IMPORTANT: L'app envoie la photo BRUTE
 * ✅ Le backend fait TOUT le preprocessing (comme le notebook)
 * 
 * Normes du modèle (ML1.ipynb):
 * - Taille: 224x224
 * - Normalisation: /255.0
 * - RGB
 * - Batch dimension
 */

/**
 * NE PAS TRAITER L'IMAGE!
 * La photo brute est envoyée directement au backend
 * Le backend applique EXACTEMENT le preprocessing du notebook
 * 
 * ✅ Optimisation: Moins de traitement = moins d'artefacts
 * ✅ Qualité: Image originale sans compression
 * ✅ Cohérence: Le backend fait le même preprocessing que Colab
 */
export const preprocessImage = async (photoUri) => {
  try {
    console.log('\n🔧 ═══════════════════════════════════');
    console.log('🔧 [PREPROCESSING] Photo brute → Backend');
    console.log('📸 URI:', photoUri.substring(photoUri.length - 50));
    console.log('✅ Image envoyée SANS modification');
    console.log('✅ Backend fera la redim 224x224 + normalisation');
    console.log('🔧 ═══════════════════════════════════\n');

    // Retourner juste l'URI original
    // Le backend fait TOUT le preprocessing
    return {
      uri: photoUri,
    };
  } catch (error) {
    console.error('❌ [PREPROCESSING] Erreur:', error);
    throw error;
  }
};

/**
 * Diagnostic simple
 */
export const diagnoseImage = async (photoUri) => {
  try {
    console.log('\n🔍 ═══════════════════════════════════');
    console.log('🔍 [DIAGNOSTIC] Analyse image...');
    
    const processed = await preprocessImage(photoUri);
    
    console.log('✅ Diagnose OK');
    console.log('🔍 ═══════════════════════════════════\n');
    
    return processed;
  } catch (error) {
    console.error('❌ [DIAGNOSTIC] Erreur:', error);
    throw error;
  }
};

export default {
  preprocessImage,
  diagnoseImage,
};
