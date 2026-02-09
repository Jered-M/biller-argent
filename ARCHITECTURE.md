# Architecture - Mode 100% Hors Ligne

```
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║           BILL RECOGNITION V2 - MODE 100% OFFLINE            ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝


┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                    📱 APPLICATION MOBILE                    │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │                                                       │ │
│  │  • React Native / Expo                               │ │
│  │  • Interface utilisateur                             │ │
│  │  • Caméra                                            │ │
│  │  • Prétraitement image (224x224)                     │ │
│  │                                                       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP Request (localhost)
                       │ FormData: image/jpeg
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                  🖥️  SERVEUR LOCAL (PC)                     │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │                                                       │ │
│  │  • Python 3.x + Flask                                │ │
│  │  • Écoute sur: http://127.0.0.1:5000                 │ │
│  │  • Endpoints:                                        │ │
│  │    - GET  /health   → Status check                   │ │
│  │    - POST /predict  → Prédiction                     │ │
│  │                                                       │ │
│  │  • Prétraitement:                                    │ │
│  │    - Resize 224x224                                  │ │
│  │    - Normalisation (0-1)                             │ │
│  │    - Conversion tensor                               │ │
│  │                                                       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ TensorFlow Lite Interpreter
                       │ Input: [1, 224, 224, 3]
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                    🧠 MODÈLE TFLITE                         │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │                                                       │ │
│  │  • Fichier: assets/model.tflite                      │ │
│  │  • Taille: 10 MB                                     │ │
│  │  • Format: TensorFlow Lite                           │ │
│  │                                                       │ │
│  │  • Input Shape:  [1, 224, 224, 3]                    │ │
│  │  • Output Shape: [1, 14]                             │ │
│  │                                                       │ │
│  │  • Classes (14 billets):                             │ │
│  │    - CDF: 100, 50, 200, 500, 1000, 5000,            │ │
│  │           10000, 20000                               │ │
│  │    - USD: 1, 5, 10, 20, 50, 100                     │ │
│  │                                                       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ Prédiction
                       │ Output: [14 scores]
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                      📊 RÉSULTAT                            │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │                                                       │ │
│  │  JSON Response:                                      │ │
│  │  {                                                   │ │
│  │    "result": "100 USD",                              │ │
│  │    "confidence": 0.95,                               │ │
│  │    "all_scores": [...],                              │ │
│  │    "mode": "offline"                                 │ │
│  │  }                                                   │ │
│  │                                                       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP Response
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                  📱 AFFICHAGE RÉSULTAT                      │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │                                                       │ │
│  │  • Billet reconnu: "100 USD"                         │ │
│  │  • Confiance: 95%                                    │ │
│  │  • Annonce vocale                                    │ │
│  │  • Boutons: Scanner à nouveau / Retour               │ │
│  │                                                       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘


╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║                    ✅ CARACTÉRISTIQUES                        ║
║                                                               ║
║  • 100% HORS LIGNE - Aucune connexion internet requise       ║
║  • Serveur local uniquement (127.0.0.1)                      ║
║  • Données privées - Aucun envoi externe                     ║
║  • Rapide - Inférence < 1 seconde                            ║
║  • Sécurisé - Traitement local uniquement                    ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝


═══════════════════════════════════════════════════════════════
                    FLUX DE DONNÉES DÉTAILLÉ
═══════════════════════════════════════════════════════════════

1. CAPTURE
   └─→ Utilisateur prend une photo
   └─→ App: Redimensionne à 224x224
   └─→ App: Convertit en Base64

2. ENVOI
   └─→ App: Crée FormData
   └─→ App: POST http://localhost:5000/predict
   └─→ Serveur: Reçoit l'image

3. PRÉTRAITEMENT
   └─→ Serveur: Décode Base64
   └─→ Serveur: Ouvre avec Pillow
   └─→ Serveur: Convertit en RGB
   └─→ Serveur: Resize 224x224
   └─→ Serveur: Normalise (0-1)
   └─→ Serveur: Crée tensor [1, 224, 224, 3]

4. INFÉRENCE
   └─→ Serveur: interpreter.set_tensor()
   └─→ Serveur: interpreter.invoke()
   └─→ Serveur: interpreter.get_tensor()
   └─→ Modèle: Retourne [14 scores]

5. POST-TRAITEMENT
   └─→ Serveur: np.argmax() → classe prédite
   └─→ Serveur: Récupère le label (ex: "100 USD")
   └─→ Serveur: Calcule la confiance

6. RÉPONSE
   └─→ Serveur: Crée JSON response
   └─→ Serveur: Retourne HTTP 200
   └─→ App: Parse JSON
   └─→ App: Affiche résultat
   └─→ App: Annonce vocale


═══════════════════════════════════════════════════════════════
                        FICHIERS CLÉS
═══════════════════════════════════════════════════════════════

📁 bill-recognition-v2/
├── 📱 app/
│   └── index.js                    ← Point d'entrée app
│
├── 🔧 services/
│   └── tfliteOffline.js           ← Service offline
│
├── 🖥️  server/
│   ├── local_server.py            ← Serveur Flask
│   ├── requirements.txt           ← Dépendances Python
│   └── README.md                  ← Doc serveur
│
├── 📦 assets/
│   └── model.tflite               ← Modèle (10 MB)
│
├── 🚀 Scripts de démarrage:
│   ├── start-offline.bat          ← Démarrage auto
│   └── start-server-only.bat      ← Serveur uniquement
│
└── 📚 Documentation:
    ├── RESUME_INSTALLATION.md     ← Ce fichier
    ├── DEMARRAGE_RAPIDE_OFFLINE.md
    ├── MODE_OFFLINE_100.md
    └── ARCHITECTURE.md            ← Ce fichier


═══════════════════════════════════════════════════════════════
                    TEMPS D'EXÉCUTION TYPIQUE
═══════════════════════════════════════════════════════════════

• Démarrage serveur:        2-5 secondes
• Chargement modèle:        1-2 secondes
• Connexion app:            < 1 seconde
• Capture photo:            Instantané
• Prétraitement:            < 100 ms
• Inférence TFLite:         200-800 ms
• Post-traitement:          < 50 ms
• Affichage résultat:       Instantané

TOTAL (par scan):           < 1 seconde ⚡


═══════════════════════════════════════════════════════════════
                    CONFIGURATION RÉSEAU
═══════════════════════════════════════════════════════════════

Serveur:
  • Host: 127.0.0.1 (localhost uniquement)
  • Port: 5000
  • Protocole: HTTP
  • CORS: Activé (pour l'app mobile)

Sécurité:
  • ✅ Pas d'accès externe possible
  • ✅ Écoute uniquement sur localhost
  • ✅ Aucune donnée stockée
  • ✅ Aucune connexion internet requise


═══════════════════════════════════════════════════════════════
