# 🐛 Troubleshooting: Erreur "Aborted" en TFLite

## Symptômes
```
❌ [TFLITE LOCAL]: Aborted
❌ [APP] Erreur: Aborted
```

## Causes Possibles

### 1. ❌ Problème FormData React Native (CORRIGÉ)
**Avant:** L'app envoyait `{uri: photoUri, name: 'bill.jpg', type: 'image/jpeg'}`
**Problème:** React Native/whatwg-fetch n'aime pas les objets URI direct dans FormData
**Solution:** ✅ Convertir l'URI en **Blob** d'abord

```javascript
// ✅ CORRECT - Converti en Blob
const blob = await fetch(photoUri).then(r => r.blob());
const formData = new FormData();
formData.append('file', blob, 'bill.jpg');
```

### 2. ⚠️ Timeout Réseau
Si l'API met > 30 secondes à répondre:
- **API locale (172.20.10.2):** Timeout → bascule API distante
- **API distante:** Timeout → erreur "Aborted"

**Solutions:**
- Vérifier que le serveur Flask est démarré: `python app.py`
- Vérifier la connexion WiFi (même réseau PC + téléphone)
- Vérifier l'IP locale: `ipconfig` (Windows) → adapter "Ethernet" ou "WiFi"

### 3. 🌐 Erreur API Distante
L'URL `https://apibillet-1.onrender.com/predict` peut être:
- **Down/Maintenance:** Vérifier sur https://apibillet-1.onrender.com/health
- **Quota dépassé:** Service Render gratuit limité
- **Modèle incorrect:** Vérifier que le modèle TFLite est uploadé

### 4. 📱 Problèmes React Native
- **État du Metro bundler:** Vérifier qu'Expo est bien en cours d'exécution
- **Cache corrompu:** `expo start --clear` ou `npm start -- --reset-cache`
- **Permissions manquantes:** Autorisez l'accès caméra + stockage

---

## 🔧 Steps Troubleshooting

### Étape 1: Vérifier la Connectivité Réseau
```javascript
import { testNetworkConnectivity } from './services/networkDiagnostics';

// Dans votre code (ex: HomeScreen)
const result = await testNetworkConnectivity();
console.log(result);
```

**Résultat attendu:**
```
✅ Internet (Google)
✅ API distante (Render)
⚠️ API locale (172.20.10.2)  <- Normal si pas de backend
```

### Étape 2: Tester API Distante avec Photo
```javascript
import { testRemoteAPIWithFile } from './services/networkDiagnostics';

const result = await testRemoteAPIWithFile(photoUri);
console.log(result);
```

### Étape 3: Diagnostic Complet
```javascript
import { runFullDiagnostics } from './services/networkDiagnostics';

const diagnostics = await runFullDiagnostics(photoUri);
console.log(JSON.stringify(diagnostics, null, 2));
```

---

## 🚀 Fix Appliqué (bill-recognition-v2 v1.0.1)

### ✅ Changements dans `services/tfliteLocal.js`

**Avant (Bugué):**
```javascript
const formData = new FormData();
formData.append('file', {
  uri: result.uri,           // ❌ React Native déteste ça
  name: 'bill.jpg',
  type: 'image/jpeg',
});
```

**Après (Corrigé):**
```javascript
// 1️⃣ Convertir URI en Blob
const blob = await fetch(photoUri).then(r => r.blob());

// 2️⃣ Ajouter le Blob à FormData (compatibles native)
const formData = new FormData();
formData.append('file', blob, 'bill.jpg');
```

### 📝 Fichier Modifié
- [services/tfliteLocal.js](services/tfliteLocal.js#L69-L130) - Fonction `predictLocalBill`

### 📊 Amélioration de Diagnostic
- Nouveau fichier: [services/networkDiagnostics.js](services/networkDiagnostics.js)
- 3 fonctions de test:
  1. `testNetworkConnectivity()` - Test internet général
  2. `testRemoteAPIWithFile()` - Test API avec vrai fichier
  3. `runFullDiagnostics()` - Tous les tests

---

## ✅ Tests Post-Fix

### 1. Build et Run
```bash
cd bill-recognition-v2
expo start --clear
# Dans Expo Go: Press 'a' pour Android ou 'i' pour iOS
```

### 2. Tester Prédiction
- Cliquer "Scan Billet"
- Pointer vers un billet
- Cliquer pour prendre photo
- Attendre prédiction

**Résultats possibles:**
- ✅ Photo reconnue → Affiche label + confiance
- ⏳ En attente → Timeout API locale, bascule distante
- ❌ Erreur → Vérifier diagnostics avec logs

### 3. Vérifier Logs
```
✅ Rechercher les messages:
- "✅ [TFLITE LOCAL] Prédiction..."
- "✅ [TFLITE LOCAL] Résultat:"
- "✅ [APP] Résultat:"
```

---

## 🆘 Si Encore une Erreur

### 1. Collectez les Logs Complets
Ouvrez le terminal Expo et prenez une screenshot:
```
[TFLITE LOCAL] Prédiction...
[TFLITE LOCAL] Image prétraitée...
🔄 [TFLITE LOCAL] Conversion image en Blob...
📤 Envoi de la requête...
❌ Erreur spécifique ici
```

### 2. Activez les Diagnostics
Dans `app/index.js`, ajoutez avant `predictLocalBill`:
```javascript
import { runFullDiagnostics } from '../services/networkDiagnostics';

// Avant handlePhotoTaken
const diagnostics = await runFullDiagnostics(photoUri);
console.log('DIAGNOSTICS:', JSON.stringify(diagnostics, null, 2));
```

### 3. Vérifiez l'API
**Si API locale:**
- Arrêtez et redémarrez: `python app.py`
- Vérifiez l'IP: `ipconfig` (Windows)
- Testez l'IP: `curl http://172.20.10.2:5000/health`

**Si API distante:**
- Vérifiez: https://apibillet-1.onrender.com/health
- Rechargez la page si 503 Service Unavailable
- Attendez 30-60s après long temps inactif

---

## 📊 Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.1 | 2026-01-20 | ✅ Fix FormData → Blob conversion, add diagnostics |
| 1.0.0 | 2026-01-15 | Initial release |

---

## 📚 Ressources
- [Expo Fetch API](https://docs.expo.dev/guides/using-apis/)
- [React Native FormData](https://reactnative.dev/docs/network)
- [TensorFlow Lite Mobile](https://www.tensorflow.org/lite/guide/inference)
