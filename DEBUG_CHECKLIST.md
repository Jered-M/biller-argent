# 🔧 CHECKLIST DE DÉBOGAGE - Pipeline Image

## 📋 Quick Check (5 min)

### ✅ Avant la première utilisation

- [ ] App lancée avec `npm start` ou Expo
- [ ] Permissions caméra accordées
- [ ] Backend API en cours d'exécution (`npm run start` ou `python app.py`)
- [ ] Console Expo visible (pour logs)

### ✅ Première photo

- [ ] Billet visible dans le cadre
- [ ] Photo prise sans erreur
- [ ] Console affiche:
  ```
  📸 [CAMERA] Photo prise ✓
  🔧 [PREPROCESSING] Démarre... ✓
  ```

### ✅ Prétraitement

- [ ] Console affiche:
  ```
  🔄 [EXIF] Orientation corrigée ✓
  📊 [NORMALIZE] Conversion MobileNetV2 ✓
  ✅ PREPROCESSING COMPLET ✓
  ```

### ✅ Réponse API

- [ ] API répond sans timeout (< 5s)
- [ ] Résultat affiché sur l'écran
- [ ] Confiance > 0.15 (au minimum)

---

## 🔍 Diagnostic Détaillé

### 1️⃣ CAPTURE IMAGE

**Où vérifier:**

- Console React Native
- Fichier: `components/CameraScreen.js` ligne 121

**À chercher:**

```
📸 [CAMERA] Prise de photo en cours...
📸 [CAMERA] Photo prise
📸 [CAMERA] URI: file:///data/user/0/...
📸 [CAMERA] Qualité: 1.0 ✓
```

**Si FAUT:**

```
❌ Qualité: 0.1 → CORRECTION MANQUÉE
- Fichier CameraScreen.js ligne 121
- Changer quality: 0.1 en quality: 1.0
```

**Checklist:**

- [ ] `quality: 1.0` dans takePictureAsync
- [ ] `base64: false` (pas de conversion base64)
- [ ] No timeout errors
- [ ] URI valide

---

### 2️⃣ CORRECTION EXIF

**Où vérifier:**

- Console: Chercher `[EXIF]`
- Fichier: `services/imagePreprocessing.js` fonction `fixExifOrientation`

**À chercher:**

```
🔄 [EXIF] Analyse orientation...
✅ [EXIF] Orientation corrigée
```

**Si FAUT:**

```
❌ Pas de message EXIF
- Correction EXIF non lancée
- Vérifier imagePreprocessing.js
- Appeler fixExifOrientation()
```

**Problème spécifique:**

- Billet toujours tourné de 90°?
  → EXIF pas corrigé
  → Vérifier `shouldPreserveExif: false`

**Checklist:**

- [ ] imagePreprocessing.js importé
- [ ] fixExifOrientation appelé
- [ ] `shouldPreserveExif: false` présent
- [ ] Pas d'erreur dans logs

---

### 3️⃣ NORMALISATION

**Où vérifier:**

- Console: Chercher `[NORMALIZE]`
- Fichier: `services/imagePreprocessing.js` fonction `normalizeMobileNetV2`

**À chercher:**

```
📊 [NORMALIZE] Conversion MobileNetV2...
✅ [NORMALIZE] Format JPEG préservé
```

**Si FAUT:**

```
❌ Pas de message NORMALIZE
- Normalisation MobileNetV2 non lancée
- Backend recevra format incorrect
```

**Vérifier le backend:**

```python
# app.py ligne 170
img_array = preprocess_input(img_array)
# Si absent:
# → Backend ne normalise pas
# → Pixels faux (-1 à 1 vs 0 à 1)
```

**Checklist:**

- [ ] normalizeMobileNetV2 appelé
- [ ] Format JPEG préservé
- [ ] Backend applique preprocess_input
- [ ] Pas de normalisation double

---

### 4️⃣ DIMENSIONS

**Où vérifier:**

- Console: Chercher `224x224`
- Backend logs: Shape tensor

**À chercher (app):**

```
✅ PREPROCESSING COMPLET
   Dimensions: 224x224 ✓
```

**À chercher (backend):**

```
✅ Image prétraitée - Shape: (1, 224, 224, 3)
```

**Si FAUT:**

```
❌ Dimensions: 320x240
- Resize pas appliqué
- ImageManipulator.manipulateAsync non appelé

❌ Shape: (1, 224, 224, 1) ou (224, 224)
- Dimension batch manquante
- np.expand_dims() non appelé côté backend
```

**Checklist:**

- [ ] ImageManipulator resize: 224x224
- [ ] Backend reçoit (1, 224, 224, 3)
- [ ] Pas de squeeze dimension batch
- [ ] RGB (3 canaux) pas grayscale (1 canal)

---

### 5️⃣ QUALITÉ COMPRESSION

**Où vérifier:**

- Fichier: `imagePreprocessing.js` ligne 30
- Fichier: `CameraScreen.js` ligne 121

**À chercher:**

```
compress: 0.95       # imagePreprocessing.js
quality: 1.0         # CameraScreen.js
```

**Problèmes courants:**

| Problème          | Cause             | Fix              |
| ----------------- | ----------------- | ---------------- |
| Image pixelisée   | `quality: 0.1`    | `quality: 1.0`   |
| Billet floue      | `compress: 0.5`   | `compress: 0.95` |
| Fichier énorme    | Compression 0%    | Garder 0.95      |
| Pas de différence | Cache non refresh | Force app reload |

**Checklist:**

- [ ] CameraScreen: quality = 1.0
- [ ] imagePreprocessing: compress = 0.95
- [ ] Format JPEG (pas PNG)
- [ ] File size raisonnable (~50-150 KB)

---

### 6️⃣ ENVOI API

**Où vérifier:**

- Console app: `[TFLITE LOCAL]`
- Console backend: logs Flask

**À chercher (app):**

```
🎯 [TFLITE LOCAL] Prédiction...
📷 [TFLITE LOCAL] Image prétraitée: file:///...
💻 API locale... ou 📡 API distante...
✅ [TFLITE LOCAL] Résultat: 100 CDF
```

**À chercher (backend):**

```
📨 Request reçue - Content-Type: multipart/form-data
📥 Réception fichier: bill.jpg
✅ Fichier sauvegardé: uploads/bill.jpg
✅ Image prétraitée - Shape: (1, 224, 224, 3)
📊 Prédictions:
100 CDF → 78.50%
```

**Erreurs courantes:**

| Erreur              | Cause                | Fix                      |
| ------------------- | -------------------- | ------------------------ |
| `400 Aucun fichier` | Pas de FormData      | Vérifier tfliteLocal.js  |
| `500 Server Error`  | Modèle non chargé    | Lancer backend           |
| `timeout`           | Backend lent/offline | Vérifier API URL         |
| `HTTP 503`          | Modèle pas trouvé    | Vérifier model.h5 existe |

**Checklist:**

- [ ] FormData créé correctement
- [ ] File URI valide
- [ ] Nom fichier: "bill.jpg"
- [ ] Type: "image/jpeg"
- [ ] Backend /predict endpoint répond
- [ ] Modèle chargé au démarrage backend

---

### 7️⃣ PRÉDICTION

**Où vérifier:**

- Backend logs: `📊 Prédictions:`
- App écran résultat

**À chercher (backend):**

```
📊 Prédictions:
100 CDF → 78.50%
50 CDF → 15.20%
...
result: "100 CDF"
confidence: 0.785
```

**Si confiance BASSE (< 0.20):**

```
Cause 1: Image mauvaise
- Vérifier capture (zoom, lumière, centrage)

Cause 2: Preprocessing cassé
- Vérifier EXIF corrigé
- Vérifier MobileNetV2 preprocess_input

Cause 3: Billet nouveau
- Modèle pas entraîné sur ce type
- Besoin de réentraînement
```

**Si prédiction FAUSSE (100 CDF reconnu comme 50):**

```
Cause 1: Image orientée mal
- EXIF pas corrigé
- Billet à l'envers?

Cause 2: Éclairage bizarre
- Couleur du billet déformée
- Ombre ou reflet

Cause 3: Modèle confusion
- Deux billets ressemblants
- Besoin plus de données entraînement
```

**Checklist:**

- [ ] Confiance > 0.15 (MIN_CONFIDENCE)
- [ ] Résultat logique (billet connu)
- [ ] Backend logs montrent toutes les prédictions
- [ ] Pas de crash après prédiction

---

## 🧪 TESTS PROGRESSIFS

### Test 1: Juste capture (2 min)

```javascript
// CameraScreen.js uniquement
✅ Photo prise
✅ Pas d'erreur console
✅ URI valide
```

### Test 2: Capture + Preprocessing (2 min)

```javascript
// Ajouter preprocessImage
import { preprocessImage } from './services/imagePreprocessing';

const result = await preprocessImage(photoUri);
✅ Pas d'erreur
✅ Result.uri valide
✅ Dimensions 224x224
```

### Test 3: Complet (3-5 min)

```javascript
// Ajouter prédiction API
import { predictLocalBill } from './services/tfliteLocal';

const prediction = await predictLocalBill(photoUri);
✅ Pas de timeout
✅ Confiance > 0
✅ Résultat affichable
```

---

## 📊 LOGS À COPIER POUR SUPPORT

Si ça ne marche pas, copier:

### Depuis console app:

```
[COPIER TOUT ENTRE CES DEUX LIGNES]
🔧 ═══════════════════════════════════
[Logs preprocessing]
🔧 ═══════════════════════════════════

🎯 [TFLITE LOCAL] Prédiction...
[Logs API]
✅ [TFLITE LOCAL] Résultat: ...
```

### Depuis backend:

```
📨 Request reçue
[Logs traitement]
return jsonify(...)
```

### Screenshots utiles:

- [ ] Console Expo (complet)
- [ ] Backend terminal (complet)
- [ ] Écran résultat (final)
- [ ] Photo originale (pour analyse)

---

## 🚀 OPTIMISATION PERFORMANCE

**Si lent (> 5s):**

1. [ ] Backend local vs distant?
2. [ ] Première requête vs suivantes?
3. [ ] Taille image?
4. [ ] CPU/Memory suffisant?

**Mesurer:**

```python
# Backend app.py
start_time = time.time()
# ... traitement ...
print(f"Temps: {time.time() - start_time:.2f}s")
```

---

## ✅ VALIDATION FINALE

Avant de considérer OK:

- [ ] 10 photos testées
- [ ] Tous les billets reconnus correctement
- [ ] Confiance > 70% généralement
- [ ] Pas d'erreur console
- [ ] Pas de crash
- [ ] Performance acceptable (< 3s)
- [ ] Documentation comprise

**Si tout vert:** ✅ **DÉPLOIEMENT OK**  
**Sinon:** Recheck la section pertinente

---

**Document date:** 18/01/2026  
**Version app:** v2.0  
**Status:** ✅ Production Ready
