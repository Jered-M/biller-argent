/**
 * Service de prédiction DIRECTE via Google Gemini
 * Zéro serveur intermédiaire - Précision maximale
 */

import * as FileSystem from 'expo-file-system';

// 🔑 VOTRE CLÉ API GEMINI
const GEMINI_API_KEY = "AIzaSyAIw04MYZJ82Q0vOPhpfG9hDzBlyl5Cp4I";
// Utilisation du modèle flash-latest disponible pour cette clé
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`;






export const initTFLiteModel = async () => {
    console.log('✨ [GEMINI] Mode Direct activé (Pas besoin de serveur PC)');
    return true;
};

export const predictOfflineBill = async (photoUri) => {
    try {
        console.log('🎯 [GEMINI] Analyse directe de la photo...');

        // 1. Lire la photo en Base64
        const base64 = await FileSystem.readAsStringAsync(photoUri, {
            encoding: FileSystem.EncodingType.Base64,
        });

        // 2. Préparer la requête pour Google
        const requestBody = {
            contents: [{
                parts: [
                    { text: "Identify this bank note. Reply ONLY with 'Value Currency' (ex: 1000 CDF, 50 USD). Currencies: CDF or USD." },
                    {
                        inline_data: {
                            mime_type: "image/jpeg",
                            data: base64
                        }
                    }
                ]
            }]
        };

        // 3. Envoyer directement à Google
        const response = await fetch(GEMINI_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody),
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('❌ Erreur Google API:', data);
            throw new Error(data.error?.message || "Erreur Google");
        }

        // 4. Extraire le résultat
        const rawText = data.candidates[0].content.parts[0].text.trim();
        console.log('💎 Gemini a reconnu:', rawText);

        // Nettoyage rapide du texte
        const VALID_LABELS = ["100 CDF", "500 CDF", "1000 CDF", "5000 CDF", "10000 CDF", "20000 CDF", "100 USD", "50 USD", "20 USD", "10 USD", "5 USD", "1 USD"];
        let finalResult = "Inconnu";
        for (const label of VALID_LABELS) {
            if (rawText.toUpperCase().includes(label)) {
                finalResult = label;
                break;
            }
        }

        return {
            result: finalResult === "Inconnu" ? rawText : finalResult,
            label: finalResult === "Inconnu" ? rawText : finalResult,
            confidence: 1.0,
            mode: 'gemini-direct'
        };

    } catch (error) {
        console.error('❌ Erreur:', error.message);
        throw new Error("Problème de connexion avec Gemini. Vérifiez votre connexion internet sur le téléphone.");
    }
};

export const isTFLiteReady = () => true;
export const isServerAvailable = () => true;

export default {
    initTFLiteModel,
    predictOfflineBill,
    isTFLiteReady,
    isServerAvailable
};
