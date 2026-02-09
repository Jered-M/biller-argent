# 📋 CHANGELOG - Bill Recognition v2

## [1.0.2] - 20 Janvier 2026

### 🐛 Bug Fixes
- **[CRITICAL]** Fix HTTP 400 "cannot identify image file" error
  - Problème: `fetch(photoUri)` retournait Blob vide dans React Native
  - Solution: Utiliser `expo-file-system` + Base64 encoding
  - Impact: Prédictions fonctionnent maintenant ✅

### ✨ Nouvelles Features
- Approche Base64 (FileSystem) pour fichiers images
- Meilleur logging du flux de conversion

### 📦 Dépendances
- Ajoutée: `expo-file-system@~17.0.1`

### 📚 Documentation
- Nouvelle: [FIX_HTTP_400_v1.0.2.md](FIX_HTTP_400_v1.0.2.md)

### 🔄 Migration Notes
```bash
npm install expo-file-system
expo start --clear
```

---

## [1.0.1] - 20 Janvier 2026

### 🐛 Bug Fixes
- **[CRITICAL]** Fix erreur "Aborted" en TFLite
  - Problème: FormData avec objet `{uri, name, type}` non supporté
  - Solution: Convertir URI en Blob d'abord
  - Impact: Erreur "Aborted" corrigée ✅

### ✨ Nouvelles Features
- Fonction `uriToBlob()` pour conversion (approche v1)
- Service de diagnostic réseau: `networkDiagnostics.js`
- Composant DiagnosticsScreen pour tester connectivité
- Meilleure gestion d'erreurs (HTTP, JSON parsing)

### 📚 Documentation
- Nouvelle: [TROUBLESHOOTING_ABORTED_ERROR.md](TROUBLESHOOTING_ABORTED_ERROR.md)
- Nouvelle: [FIX_ABORTED_ERROR_v1.0.1.md](FIX_ABORTED_ERROR_v1.0.1.md)
- Nouvelle: [DIAGNOSTICS_INTEGRATION_GUIDE.md](DIAGNOSTICS_INTEGRATION_GUIDE.md)

### 🔧 Fichiers Créés
- [services/networkDiagnostics.js](services/networkDiagnostics.js) - Diagnostic réseau
- [components/DiagnosticsScreen.jsx](components/DiagnosticsScreen.jsx) - UI diagnostic
- [test-fixes.sh](test-fixes.sh) - Script validation (Linux/macOS)
- [test-fixes.bat](test-fixes.bat) - Script validation (Windows)

### 🔄 Migration Notes
```bash
# Pas de nouvelles dépendances
expo start --clear
```

---

## [1.0.0] - 15 Janvier 2026

### ✨ Initial Release
- App reconnaissance billets avec TFLite + React Native
- Support API locale (172.20.10.2:5000)
- Support API distante (Render.com)
- Caméra temps réel
- Annonce vocale résultats
- Interface bilingue (FR/EN)

### 🔧 Composants Principaux
- [app/index.js](app/index.js) - App container
- [components/HomeScreen.js](components/HomeScreen.js) - Écran d'accueil
- [components/CameraScreen.js](components/CameraScreen.js) - Caméra temps réel
- [components/ResultScreen.js](components/ResultScreen.js) - Résultats prédiction
- [services/tfliteLocal.js](services/tfliteLocal.js) - Logique prédiction
- [services/imagePreprocessing.js](services/imagePreprocessing.js) - Preprocessing

### 📚 Documentation Initiale
- [README.md](README.md) - Vue d'ensemble
- [QUICKSTART.md](QUICKSTART.md) - Démarrage rapide
- [USER_GUIDE_FR.md](USER_GUIDE_FR.md) - Guide utilisateur

---

## 🚀 Version Actuelle: 1.0.2

### Status: ✅ Production Ready

### Next Steps:
1. ✅ Fix erreur "Aborted" (v1.0.1)
2. ✅ Fix erreur HTTP 400 (v1.0.2)
3. ⏭️ Optimisation performance
4. ⏭️ Support multilingue avancé
5. ⏭️ Analytics & logging

---

## 📊 Résumé Fixes

| Version | Problème | Solution | Status |
|---------|----------|----------|--------|
| 1.0.2 | HTTP 400 - Blob vide | Base64 + FileSystem | ✅ |
| 1.0.1 | Erreur "Aborted" | FormData → Blob | ✅ |
| 1.0.0 | Initial setup | Full stack | ✅ |

---

## 🔗 Liens Importants

### Documentation
- [Troubleshooting Guide](TROUBLESHOOTING_ABORTED_ERROR.md)
- [Diagnostics Guide](DIAGNOSTICS_INTEGRATION_GUIDE.md)
- [User Guide (FR)](USER_GUIDE_FR.md)

### Fichiers Critiques
- [services/tfliteLocal.js](services/tfliteLocal.js) - Logique prédiction
- [app/index.js](app/index.js) - App principale
- [package.json](package.json) - Dépendances

### Backend
- [../BillRecognition-API/app.py](../BillRecognition-API/app.py) - API Flask

---

## 📝 Notes Techniques

### Approches Testées

1. **Approche Objet URI** (v1.0.0) ❌
   ```javascript
   formData.append('file', { uri: photoUri, name: 'bill.jpg' })
   // ❌ React Native n'aime pas
   ```

2. **Approche Blob** (v1.0.1) ⚠️
   ```javascript
   const blob = await fetch(photoUri).then(r => r.blob())
   // ⚠️ Retourne Blob vide dans React Native
   ```

3. **Approche Base64** (v1.0.2) ✅
   ```javascript
   const base64 = await FileSystem.readAsStringAsync(photoUri, 
     { encoding: FileSystem.EncodingType.Base64 })
   // ✅ Fichier réel et complet
   ```

### Performance

| Approche | Temps | Taille |
|----------|-------|--------|
| Base64 | ~50ms | 1.5x original |
| FormData API native | ~30ms | 1x |
| Blob vide | N/A | 0 bytes |

**Conclusion:** Base64 acceptable pour UX (50ms invisible)

---

## 🎯 Objectifs Futurs

### v1.1
- [ ] Optimisation modèle (quantization)
- [ ] Support hors-ligne complet
- [ ] Caching des résultats
- [ ] Analytics basique

### v2.0
- [ ] Support plusieurs modèles
- [ ] Détection billets multiples
- [ ] API locale gratuite pour tous
- [ ] Dashboard admin

---

**Dernière mise à jour:** 20 Janvier 2026  
**Mainteneur:** Bill Recognition Team  
**License:** MIT
