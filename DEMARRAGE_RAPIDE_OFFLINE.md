# 🚀 DÉMARRAGE RAPIDE - MODE 100% HORS LIGNE

## ⚡ Lancement en 1 clic

**Double-cliquez sur :**
```
start-offline.bat
```

C'est tout ! Le script va :
1. Installer les dépendances Python
2. Démarrer le serveur local
3. Lancer l'application Expo

---

## 📋 Prérequis

### ✅ À installer (si pas déjà fait)

1. **Python 3.8+**
   - Télécharger : https://www.python.org/downloads/
   - ⚠️ Cocher "Add Python to PATH" lors de l'installation

2. **Node.js & npm**
   - Déjà installé ✅ (vous utilisez Expo)

---

## 🎯 Comment ça marche ?

### Architecture

```
┌─────────────────┐         ┌──────────────────┐
│  Application    │ ◄─────► │ Serveur Local    │
│  Expo (Mobile)  │         │ Python (PC)      │
│                 │         │ localhost:5000   │
└─────────────────┘         └──────────────────┘
                                     │
                                     ▼
                            ┌─────────────────┐
                            │ Modèle TFLite   │
                            │ (10 MB)         │
                            └─────────────────┘
```

### Flux de données

1. 📱 **App** : Prend une photo
2. 📤 **App** : Envoie au serveur LOCAL (pas d'internet)
3. 🧠 **Serveur** : Exécute le modèle TFLite
4. 📊 **Serveur** : Retourne le résultat
5. ✅ **App** : Affiche le billet + confiance

---

## 🔧 Dépannage rapide

### "Python n'est pas reconnu"

**Solution :**
1. Installer Python depuis https://www.python.org/
2. ⚠️ Cocher "Add Python to PATH"
3. Redémarrer le terminal

### "Serveur local non disponible"

**Solution :**
1. Vérifier que le serveur est démarré
2. Ouvrir http://localhost:5000/health dans un navigateur
3. Vous devriez voir : `{"status": "ok", "mode": "offline"}`

### "Module 'tensorflow' not found"

**Solution :**
```bash
cd server
pip install -r requirements.txt
```

---

## 📚 Documentation complète

- **MODE_OFFLINE_100.md** - Guide complet du mode hors ligne
- **LISEZ_MOI_D_ABORD.md** - Documentation générale
- **QUICKSTART.md** - Guide de démarrage rapide

---

## ✅ Vérification

### Serveur démarré correctement ?

Vous devriez voir dans le terminal :
```
🤖 Chargement du modèle TFLite...
✅ Modèle chargé: C:\Users\HP\Pictures\ML\bill-recognition-v2\assets\model.tflite
   Input shape: [1, 224, 224, 3]
   Output shape: [1, 14]
🚀 Démarrage du serveur local...
📍 Mode: 100% HORS LIGNE
🌐 URL: http://localhost:5000
```

### Application connectée ?

Dans les logs Expo, vous devriez voir :
```
🤖 [OFFLINE] Initialisation...
📍 [OFFLINE] Mode: 100% HORS LIGNE (serveur local uniquement)
✅ [OFFLINE] Serveur local disponible
   Mode: offline
   Message: Serveur local prêt - Mode 100% hors ligne
```

---

## 🎉 C'est prêt !

Votre application fonctionne maintenant **100% hors ligne** !

- ✅ Aucune connexion internet requise
- ✅ Serveur local sur votre PC
- ✅ Inférence rapide (< 1 seconde)
- ✅ Confidentialité totale

**Profitez de votre application autonome ! 🚀**
