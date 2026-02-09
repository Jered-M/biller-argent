#!/bin/bash
# Script de test rapide pour bill-recognition-v2
# Vérifie que les fixes sont appliqués

echo "🧪 [TEST] Vérification des fixes bill-recognition-v2"
echo "==============================================="
echo ""

# Test 1: Vérifier que tfliteLocal.js a le fix Blob
echo "📋 Test 1: Vérifier le fix FormData→Blob..."
if grep -q "uriToBlob" services/tfliteLocal.js; then
    echo "✅ Fonction uriToBlob trouvée"
else
    echo "❌ Fonction uriToBlob NOT found"
    exit 1
fi

# Test 2: Vérifier que FormData n'a plus l'objet uri
echo ""
echo "📋 Test 2: Vérifier que l'ancien format n'existe plus..."
if grep -q "uri: result.uri" services/tfliteLocal.js; then
    echo "❌ ANCIEN FORMAT DÉTECTÉ (uri: result.uri) - Fix échoué!"
    exit 1
else
    echo "✅ Ancien format supprimé"
fi

# Test 3: Vérifier que le nouveau format existe
echo ""
echo "📋 Test 3: Vérifier le nouveau format Blob..."
if grep -q "formData.append('file', blob" services/tfliteLocal.js; then
    echo "✅ Nouveau format Blob trouvé"
else
    echo "❌ Nouveau format Blob NOT found"
    exit 1
fi

# Test 4: Vérifier le fichier diagnostic
echo ""
echo "📋 Test 4: Vérifier le fichier diagnostic..."
if [ -f "services/networkDiagnostics.js" ]; then
    echo "✅ Fichier networkDiagnostics.js créé"
else
    echo "❌ Fichier networkDiagnostics.js NOT found"
    exit 1
fi

# Test 5: Vérifier le fichier troubleshooting
echo ""
echo "📋 Test 5: Vérifier le guide troubleshooting..."
if [ -f "TROUBLESHOOTING_ABORTED_ERROR.md" ]; then
    echo "✅ Fichier TROUBLESHOOTING_ABORTED_ERROR.md créé"
else
    echo "❌ Fichier TROUBLESHOOTING_ABORTED_ERROR.md NOT found"
    exit 1
fi

echo ""
echo "==============================================="
echo "✅ TOUS LES TESTS RÉUSSIS!"
echo ""
echo "📚 Prochaines étapes:"
echo "1. npm install (si besoin)"
echo "2. expo start --clear"
echo "3. Testez la prédiction d'un billet"
echo ""
