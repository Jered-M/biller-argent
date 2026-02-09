# 📱 GUIDE D'UTILISATION - Bill Recognition v2

## ✅ AVANT DE COMMENCER

### Configuration iOS/Android

```bash
# iOS (Expo Go)
- Ouvrir Expo Go sur iPhone
- Scanner le QR code
- Accorder accès caméra quand demandé

# Android
- Même processus
- Accorder accès caméra + stockage
```

---

## 📸 COMMENT PRENDRE UNE BONNE PHOTO

### 🎯 Positionnement du billet

1. **Centre le billet dans le cadre bleu**
2. **Zoom avant** jusqu'à ce que le billet remplisse ~60-70% du cadre
3. **Évite les coins** - le billet doit être bien visible

### 💡 Éclairage

- ✅ Lumière naturelle (fenêtre)
- ✅ Lumière artificielle (lampe)
- ❌ Éviter les ombres
- ❌ Éviter les reflets brillants

### 📐 Orientation

- ✅ Billet plat sur une surface
- ✅ Caméra perpendiculaire au billet
- ❌ Pas de billet penché/plié
- ❌ Pas de caméra à angle extrême

### 🚫 Ce qu'il faut ÉVITER

- ❌ Doigts qui couvrent le billet
- ❌ Éclairage contre-jour
- ❌ Billet froissé/plié
- ❌ Billet trop petit dans la photo
- ❌ Plusieurs billets en même temps

---

## 🎮 UTILISATION DE L'APP

### Écran caméra

```
┌─────────────────────────────┐
│                             │
│      📸 CAMÉRA EN DIRECT    │
│                             │
│       ┌─────────────┐       │
│       │ CADRE BLEU  │       │ ← Centrez le billet ici
│       │   224x224   │       │
│       └─────────────┘       │
│                             │
│   👆 Cliquez ici pour       │
│      prendre une photo      │
│                             │
│  ✕  [Flash] [Options]      │
└─────────────────────────────┘
```

### Étapes

1. **Cadrer le billet** dans le cadre bleu
2. **Appuyer partout sur l'écran** pour prendre la photo
3. **Attendre le compte à rebours** (3... 2... 1...)
4. **Flash se déclenche** (vous verrez l'écran s'éclairer)
5. **Image envoyée à l'API**
6. **Résultat affiché** en ~2 secondes

---

## 📊 ÉCRAN DE RÉSULTATS

### Exemple de résultat

```
┌────────────────────────────┐
│                            │
│    ✅ 100 CDF             │
│                            │
│   Confiance: 92.3%        │
│                            │
│   📸 Photo prise          │
│   🔄 Prédiction en cours  │
│   ✅ Résultat             │
│                            │
│  [Nouvelle photo] [Accueil]│
│                            │
└────────────────────────────┘
```

### Interprétation

- **Résultat**: Le billet détecté (ex: 100 CDF, 5 USD)
- **Confiance**: Pourcentage de certitude du modèle
  - 🟢 > 80%: Très confiant
  - 🟡 50-80%: Modéré
  - 🔴 < 50%: Peu confiant (vérifier la photo)

### Si le résultat est FAUX

1. Appuyer sur **[Nouvelle photo]**
2. **Prendre une meilleure photo**
   - Zoom plus avant
   - Meilleur éclairage
   - Billet mieux centré
3. Réessayer

---

## 🔴 DÉPANNAGE

### L'app crash ou plante

```
Solution:
1. Fermer l'app complètement
2. Ouvrir Expo Go à nouveau
3. Scanner le QR code
4. Réessayer
```

### Pas d'accès caméra

```
Solution:
1. iOS: Paramètres → Confidentialité → Caméra
   Autoriser Expo Go
2. Android: Paramètres → Apps → Expo Go → Permissions
   Activer Caméra
3. Redémarrer l'app
```

### Image ne reconnaît rien

```
Causes possibles:
1. Billet trop petit → Zoom avant
2. Mauvais éclairage → Meilleure lumière
3. Billet penché → Mettre plat
4. Plusieurs billets → Un seul à la fois
5. Billet déchiré/plié → Tester un autre
```

### Connexion API lente

```
Le backend peut mettre un peu de temps:
- Première requête: 3-4 secondes (modèle charge)
- Requêtes suivantes: ~1-2 secondes

Si > 10 secondes:
- Vérifier la connexion internet
- Vérifier que le backend tourne (ask: `npm run start`)
```

### Confiance très basse (< 30%)

```
L'app doute. Causes:
1. Nouveau type de billet pas dans le dataset
2. Billet trop vieux/usé
3. Billet endommagé
4. Fausse lumière

Solution: Essayer un billet différent
```

---

## 🧪 MODE TEST/DEBUG

### Activer les logs détaillés

```javascript
// Dans HomeScreen.js ou là où predict est appelé
import { testImagePipeline } from "../services/testPipeline";

// Après une prédiction
await testImagePipeline(photoUri);
// Affichera les détails dans la console
```

### Console Expo

```bash
# Pour voir les logs en direct
expo logs

# Ou depuis le QR:
- i: Ouvrir l'inspecteur
- w: Ouvrir sur le web
- j: Ouvrir le débogueur
```

### Vérifier le backend

```bash
# Depuis votre ordinateur
curl http://localhost:5000/health

# Réponse attendue:
{
  "status": "ok",
  "model": {
    "model_loaded": true,
    "model_type": "keras_h5"
  }
}
```

---

## 🚀 OPTIMISATIONS

### Pour améliorer la reconnaissance

1. **Prendre 2-3 photos** du même billet
   - Angles légèrement différents
   - Vérifier si on obtient le même résultat

2. **Tester différents billets**
   - 100 CDF, 50 CDF, USD
   - Vérifier le pattern de reconnaissance

3. **Reporter les erreurs**
   - Si un billet n'est JAMAIS reconnu
   - Si toujours une fausse confiance
   - Partager la photo pour analyse

---

## 📱 SPECIFICATIONS TECHNIQUE

| Param             | Valeur             |
| ----------------- | ------------------ |
| Résolution cap    | 1.0 (100% qualité) |
| Dimensions modèle | 224 × 224 px       |
| Format image      | JPEG 95% qualité   |
| Correction EXIF   | Automatique        |
| API               | Flask local/remote |
| Temps réponse     | 1-4s               |
| Modèle            | MobileNetV2        |
| Billets reconnus  | 14 dénominations   |

---

## 📚 BILLETS RECONNUS

### Francs Congolais (CDF)

- ✅ 50 CDF
- ✅ 100 CDF
- ✅ 200 CDF
- ✅ 500 CDF
- ✅ 1000 CDF
- ✅ 5000 CDF
- ✅ 10000 CDF
- ✅ 20000 CDF

### Dollars US (USD)

- ✅ 1 USD
- ✅ 5 USD
- ✅ 10 USD
- ✅ 20 USD
- ✅ 50 USD
- ✅ 100 USD

---

## ❓ QUESTIONS FRÉQUENTES

### Q: Pourquoi ça a du mal à reconnaître ?

**R:** Le modèle a été entraîné sur des billets de face, plats, bien éclairés. Les vraies photos sont moins parfaites.

### Q: Ça marche sur Colab mais pas sur téléphone ?

**R:** Oui, c'est normal ! Colab utilise des images nettoyées. L'app utilise vraies photos. Les corrections EXIF + qualité 1.0 règlent ça.

### Q: Combien de temps ça prend ?

**R:** 1-2 secondes après la photo. La première requête peut être 3-4s (modèle charge).

### Q: J'peux ajouter de nouveaux billets ?

**R:** Oui ! Faut réentraîner le modèle avec nouvelles images. (voir `train_model.py`)

### Q: Ça fonctionne offline ?

**R:** Oui si vous lancez le backend local (`npm run start`). Sinon utilise l'API distante.

---

## 🔗 LIENS UTILES

- [Train model](../train_model.py) - Ajouter de nouveaux billets
- [Fix image pipeline](./FIX_IMAGE_PIPELINE.md) - Détails techniques
- [Backend API](../../BillRecognition-API/app.py) - Serveur
- [Readme principal](./README.md) - Installation complète

---

**Dernière mise à jour:** 18 janvier 2026  
**Version:** v2.0 (Qualité 1.0 + EXIF + MobileNetV2)
