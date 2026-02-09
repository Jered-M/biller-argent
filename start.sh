#!/bin/bash
# Script de test et démarrage pour bill-recognition-v2

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  🚀 Bill Recognition V2 - Démarrage avec TFLite Local     ║"
echo "╚════════════════════════════════════════════════════════════╝"

cd "C:\Users\HP\Pictures\ML\bill-recognition-v2" || exit

echo ""
echo "📦 Vérification des dépendances..."
npm list @tensorflow/tfjs @tensorflow/tfjs-tflite expo-image-manipulator expo-asset

echo ""
echo "✅ Structure de l'app:"
echo "  ✓ Model TFLite: assets/model.tflite"
echo "  ✓ Service local: services/tfliteLocal.js"
echo "  ✓ Main app: app/index.js (TFLite mode)"
echo "  ✓ Results: components/ResultScreen.js (avec confiance)"

echo ""
echo "🔧 Commandes disponibles:"
echo "  npm start      → Démarrer Expo en développement"
echo "  npm run android → Compiler pour Android"
echo "  npm run ios    → Compiler pour iOS"
echo "  npm run web    → Lancer sur web"

echo ""
echo "📋 Vérification:"
echo ""

# Vérifier le modèle
if [ -f "assets/model.tflite" ]; then
    size=$(stat -f%z "assets/model.tflite" 2>/dev/null || stat -c%s "assets/model.tflite" 2>/dev/null)
    size_mb=$(echo "scale=2; $size / 1048576" | bc)
    echo "  ✅ Modèle TFLite: $size_mb MB"
else
    echo "  ❌ Modèle TFLite: MANQUANT"
fi

# Vérifier le service
if grep -q "predictLocalBill" services/tfliteLocal.js 2>/dev/null; then
    echo "  ✅ Service TFLite: OK"
else
    echo "  ❌ Service TFLite: PROBLEME"
fi

# Vérifier app.js
if grep -q "initTFLiteModel" app/index.js 2>/dev/null; then
    echo "  ✅ Initialisation TFLite: OK"
else
    echo "  ❌ Initialisation TFLite: PROBLEME"
fi

# Vérifier ResultScreen
if grep -q "confidence" components/ResultScreen.js 2>/dev/null; then
    echo "  ✅ Affichage confiance: OK"
else
    echo "  ❌ Affichage confiance: PROBLEME"
fi

echo ""
echo "🎯 Prêt à démarrer!"
echo "   npm start"
echo ""
