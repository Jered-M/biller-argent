# 🧪 Guide Test v1.0.2 - Fix Base64

## Quick Start

```bash
cd bill-recognition-v2

# 1. Installer la dépendance
npm install

# 2. Démarrer l'app
expo start --clear

# 3. Ouvrir sur téléphone (Expo Go)
# Androïd: Press 'a'
# iOS: Press 'i'
```

---

## Scénarios de Test

### Scénario 1: Test Basique ✅

**Objectif:** Vérifier que la prédiction fonctionne

**Steps:**
1. Ouvrir l'app
2. Cliquer "🔍 Scan Billet"
3. Pointer vers un billet physique
4. Prendre une photo
5. Attendre 3-5 secondes

**Résultats Attendus:**
```
✅ Photo prise
✅ Conversion Base64 réussie
✅ HTTP 200 reçu
✅ Résultat affiché: "100 USD" ou "500 CDF"
✅ Confiance: 0.85+ (85%)
```

**Logs Console:**
```
LOG  🎯 [TFLITE LOCAL] Prédiction...
LOG  📷 [TFLITE LOCAL] Image prétraitée: file://...
LOG  🔄 [TFLITE LOCAL] Conversion image en Base64...
LOG  ✅ Fichier lu: 45234 caractères base64
LOG  ✅ FormData préparé: 33850 bytes
LOG  📤 Envoi de la requête...
LOG  📨 [TFLITE LOCAL] Réponse reçue: HTTP 200
LOG  ✅ [TFLITE LOCAL] Résultat: 100 USD
LOG  Confiance: 0.87
LOG  ✅ [APP] Résultat: { result: "100 USD", confidence: 0.87 }
```

---

### Scénario 2: Test Connectivité 🔧

**Objectif:** Vérifier que le diagnostic réseau fonctionne

**Steps:**
1. Ouvrir l'app
2. Cliquer "🔧 Diagnostics" (si présent)
3. Cliquer "▶️ Lancer Diagnostics"
4. Attendre ~5 secondes

**Résultats Attendus:**
```
✅ Internet (Google): ✅ OK
✅ API distante (Render): ✅ OK
✅ API locale (172.20.10.2): ⏳ OK ou Timeout (normal)
```

---

### Scénario 3: Test Offline ⚠️

**Objectif:** Vérifier le fallback API distante

**Steps:**
1. Éteindre WiFi sur téléphone
2. Ouvrir l'app
3. Cliquer "Scan Billet"
4. Prendre photo
5. **Vérifier que l'app bascule API distante**

**Résultats Attendus:**
```
LOG  💻 API locale...
LOG  ⏳ [TFLITE LOCAL] Envoi requête...
ERROR ⚠️  [TFLITE LOCAL] API locale timeout, essai API distante...
LOG  📡 API distante...
LOG  ✅ [TFLITE LOCAL] Résultat: 100 USD (via distante)
```

---

### Scénario 4: Test Billet Difficile 🎯

**Objectif:** Vérifier comportement avec images de mauvaise qualité

**Billets à Tester:**
- ✅ Billet droit et bien éclairé
- ✅ Billet en angle (45°)
- ✅ Billet partiel (bord coupé)
- ⚠️ Billet très sombre
- ⚠️ Billet très flou
- ⚠️ Image inversée (verso)

**Résultat:**
- Billets clairs: ✅ Confiance > 85%
- Billets flous: ⚠️ Confiance 60-80%
- Billets très mauvais: ❌ Erreur ou très basse confiance

---

## Vérification Code

### 1. Vérifier Import FileSystem

Dans [services/tfliteLocal.js](services/tfliteLocal.js) ligne 7:
```javascript
import * as FileSystem from 'expo-file-system';
```

✅ **Doit être présent**

### 2. Vérifier Fonction Base64

Dans [services/tfliteLocal.js](services/tfliteLocal.js) ligne ~30:
```javascript
const uriToBase64 = async (uri) => {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return base64;
};
```

✅ **Doit exister**

### 3. Vérifier Dépendance

Dans [package.json](package.json):
```json
"expo-file-system": "~17.0.1"
```

✅ **Doit être présent**

### 4. Vérifier Package Installé

```bash
npm list expo-file-system
# ✅ Doit montrer: expo-file-system@17.0.1
```

---

## Tests Automatisés

### Script Validation (Windows)

```bash
cd bill-recognition-v2
.\test-fixes.bat
```

**Résultat Attendu:**
```
🧪 [TEST] Verification des fixes bill-recognition-v2
===============================================

📋 Test 1: Verifier le fix FormData vers Blob...
✅ Fonction uriToBase64 trouvee

📋 Test 2: Verifier que l'ancien format n'existe plus...
✅ Ancien format supprime

📋 Test 3: Verifier le nouveau format Base64...
✅ Nouveau format Base64 trouve

📋 Test 4: Verifier le fichier diagnostic...
✅ Fichier networkDiagnostics.js cree

📋 Test 5: Verifier le guide troubleshooting...
✅ Fichier TROUBLESHOOTING_ABORTED_ERROR.md cree

===============================================
✅ TOUS LES TESTS REUSSIS!
```

### Script Validation (Linux/macOS)

```bash
cd bill-recognition-v2
./test-fixes.sh
```

---

## Debugging

### Activer Logs Détaillés

Dans [services/tfliteLocal.js](services/tfliteLocal.js), ligne ~100:
```javascript
console.log('🔄 [TFLITE LOCAL] Conversion image en Base64...');
console.log(`✅ Fichier lu: ${base64.length} caractères base64`);
console.log(`✅ FormData préparé: ${blob.size} bytes`);
```

Ces logs doivent s'afficher dans la console Expo.

### Vérifier Taille Blob

```javascript
// Ajouter après createFormDataFromBase64
console.log('📊 Taille Blob:', blob.size, 'bytes');
// Doit être > 10000 bytes (fichier image réel)
```

Si < 1000 bytes: **Blob vide!**

### Vérifier Base64

```javascript
// Ajouter après readAsStringAsync
console.log('📊 Taille Base64:', base64.length, 'chars');
// Doit être > 30000 caractères (photo réelle)
```

Si < 5000 chars: **Base64 vide!**

---

## Résolution Problèmes

### Problème: HTTP 400 "cannot identify image"

**Cause:** Blob toujours vide  
**Vérifier:**
```bash
1. ✅ import FileSystem existe?
2. ✅ npm list expo-file-system montre 17.0.1?
3. ✅ expo start --clear lancé?
4. ✅ Cache Expo clear (cmd: Ctrl+C puis re-run)
```

**Solution:**
```bash
rm -rf node_modules
npm install
expo start --clear
```

### Problème: "FileSystem is not defined"

**Cause:** Import manquant ou typo  
**Fix:**
```javascript
// Ligne 7 de services/tfliteLocal.js
import * as FileSystem from 'expo-file-system';  // ← Exact
```

### Problème: Encore timeout après fix

**Cause:** API distante down  
**Vérifier:** https://apibillet-1.onrender.com/health

**Si 503:** Render service hiberné
- Solution: Visiter l'URL → réveille le service
- Attendre 30-60s avant de retester

---

## Checklist Pré-Production

- [ ] ✅ npm install exécuté
- [ ] ✅ expo start --clear lancé
- [ ] ✅ Test basique réussi (photo → prédiction)
- [ ] ✅ Test offline réussi (fallback API)
- [ ] ✅ Test qualité mauvaise (flou/sombre)
- [ ] ✅ Console logs OK (pas d'erreurs)
- [ ] ✅ HTTP 200 reçu (pas 400/500)
- [ ] ✅ Blob size > 10000 bytes
- [ ] ✅ Confiance > 50%

---

## Performance Baselines

| Opération | Temps Attendu | Tolerance |
|-----------|---------------|-----------|
| Lecture fichier | 30-50ms | < 100ms |
| Conversion Base64 | 50-100ms | < 200ms |
| Envoi API locale | 100-500ms | < 2s |
| Envoi API distante | 1-3s | < 10s |
| **Total prédiction** | **1.5-4s** | **< 10s** |

**Note:** Première prédiction peut être +30% plus lente (modèle warm-up)

---

## Logs Référence

### Succès Complet
```
✅ Fichier lu: 45234 caractères base64
✅ FormData préparé: 33850 bytes
📨 Réponse reçue: HTTP 200
✅ Résultat: 100 USD
Confiance: 0.87
```

### Problème Base64
```
❌ Erreur lecture fichier
ou
✅ Fichier lu: 234 caractères base64  ← ⚠️ Trop petit!
```

### Problème Blob
```
❌ Erreur FormData
ou
✅ FormData préparé: 120 bytes  ← ⚠️ Trop petit!
```

### Problème API
```
HTTP 400: cannot identify image file  ← Blob/Base64 vide
HTTP 500: server error  ← Problème backend
HTTP 503: service unavailable  ← API down
```

---

## Prochaines Étapes

### Si Tous Tests ✅
**Félicitations!** L'app fonctionne correctement  
→ Prêt pour production

### Si Certains Tests ❌
1. Consulter [TROUBLESHOOTING_ABORTED_ERROR.md](TROUBLESHOOTING_ABORTED_ERROR.md)
2. Vérifier les logs console Expo
3. Essayer `expo start --clear`
4. Réinstaller: `rm -rf node_modules && npm install`

---

**Version:** Test Guide v1.0.2  
**Date:** 20 Janvier 2026  
**Status:** ✅ Ready
