# Serveur Local - Bill Recognition

## Description

Serveur Flask local qui exécute le modèle TFLite pour la reconnaissance de billets.

**Mode : 100% HORS LIGNE** - Fonctionne uniquement sur localhost, aucune connexion internet requise.

## Installation

```bash
pip install -r requirements.txt
```

## Démarrage

```bash
python local_server.py
```

Le serveur démarre sur : `http://localhost:5000`

## Endpoints

### GET /health

Vérification de l'état du serveur.

**Réponse :**
```json
{
  "status": "ok",
  "mode": "offline",
  "message": "Serveur local prêt - Mode 100% hors ligne"
}
```

### POST /predict

Prédiction de billet à partir d'une image.

**Requête :**
- Content-Type: `multipart/form-data`
- Body: `file` (image JPEG/PNG)

**Réponse :**
```json
{
  "result": "100 USD",
  "confidence": 0.95,
  "all_scores": [0.01, 0.02, ..., 0.95],
  "mode": "offline"
}
```

## Modèle

- **Format :** TensorFlow Lite (.tflite)
- **Chemin :** `../assets/model.tflite`
- **Input :** [1, 224, 224, 3] (RGB image)
- **Output :** [1, 14] (14 classes de billets)

## Classes de billets

```python
0: "100 CDF"
1: "50 CDF"
2: "200 CDF"
3: "500 CDF"
4: "1000 CDF"
5: "5000 CDF"
6: "10000 CDF"
7: "20000 CDF"
8: "100 USD"
9: "5 USD"
10: "10 USD"
11: "50 USD"
12: "20 USD"
13: "1 USD"
```

## Sécurité

- ✅ Écoute uniquement sur `127.0.0.1` (localhost)
- ✅ Pas d'accès externe possible
- ✅ Aucune donnée n'est stockée
- ✅ Traitement local uniquement

## Logs

Le serveur affiche des logs détaillés :
```
🤖 Chargement du modèle TFLite...
✅ Modèle chargé: .../assets/model.tflite
   Input shape: [1, 224, 224, 3]
   Output shape: [1, 14]
🚀 Démarrage du serveur local...
📍 Mode: 100% HORS LIGNE
🌐 URL: http://localhost:5000
```

Pour chaque prédiction :
```
📷 Image reçue: 245678 bytes
✅ Image prétraitée: (1, 224, 224, 3)
✅ Résultat: 100 USD (confiance: 95.23%)
```
