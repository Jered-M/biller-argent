# 🔧 Intégration du Composant DiagnosticsScreen

## Vue d'Ensemble
Le composant `DiagnosticsScreen` permet aux utilisateurs de tester leur connexion réseau directement depuis l'app.

**Fichier:** [components/DiagnosticsScreen.jsx](components/DiagnosticsScreen.jsx)

---

## 📋 Fonctionnalités

✅ Test connectivité internet (Google DNS)  
✅ Test API distante (Render.com)  
✅ Test API locale (172.20.10.2:5000)  
✅ Test avec photo réelle (si fournie)  
✅ Affichage des résultats formatés  
✅ Recommandations basées sur les résultats

---

## 🚀 Installation

### Étape 1: Copier le Composant
Le fichier [components/DiagnosticsScreen.jsx](components/DiagnosticsScreen.jsx) est déjà créé.

### Étape 2: Ajouter dans app/index.js

```javascript
import DiagnosticsScreen from '../components/DiagnosticsScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  // ... autres états
  
  // Ajouter un état pour la photo diagnostics (optionnel)
  const [diagnosticPhotoUri, setDiagnosticPhotoUri] = useState(null);

  const handleOpenDiagnostics = () => {
    setCurrentScreen('diagnostics');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <HomeScreen
            onScanBill={handleScanBill}
            onDiagnostics={handleOpenDiagnostics} // Ajouter ce prop
          />
        );
      case 'camera':
        return (
          <CameraScreen
            onPhotoTaken={handlePhotoTaken}
            isLoading={isLoading}
            error={error}
            onCancel={handleBackHome}
          />
        );
      case 'result':
        return (
          <ResultScreen
            result={billResult}
            onScanAgain={handleScanBill}
            onDiagnostics={handleOpenDiagnostics} // Ajouter ce prop
          />
        );
      case 'diagnostics': // 👈 AJOUTER CAS
        return (
          <DiagnosticsScreen
            onClose={handleBackHome}
            photoUri={diagnosticPhotoUri}
          />
        );
      // ... autres cas
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {renderScreen()}
    </SafeAreaView>
  );
}
```

### Étape 3: Ajouter Bouton dans HomeScreen

Dans [components/HomeScreen.js](components/HomeScreen.js):

```javascript
const HomeScreen = ({ onScanBill, onDiagnostics }) => {
  return (
    <View style={styles.container}>
      {/* ... contenu existant ... */}

      {/* Bouton Diagnostics */}
      <TouchableOpacity
        style={[styles.button, styles.diagnosticsButton]}
        onPress={onDiagnostics}
      >
        <Text style={styles.buttonText}>🔧 Diagnostics</Text>
      </TouchableOpacity>
    </View>
  );
};

// Ajouter styles
const styles = StyleSheet.create({
  // ... styles existants ...
  diagnosticsButton: {
    backgroundColor: '#ff9800',
    marginTop: 10,
  },
});
```

### Étape 4: Ajouter Bouton dans ResultScreen (optionnel)

Permettre de relancer les diagnostics après une prédiction:

```javascript
const ResultScreen = ({ result, onScanAgain, onDiagnostics }) => {
  return (
    <View style={styles.container}>
      {/* ... affichage résultat ... */}

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={onDiagnostics}
      >
        <Text style={styles.secondaryButtonText}>🔧 Diagnostics</Text>
      </TouchableOpacity>
    </View>
  );
};
```

---

## 💻 Utilisation

### Pour l'Utilisateur Final

1. **Accueil** → Cliquer "🔧 Diagnostics"
2. **Page Diagnostics** → Cliquer "▶️ Lancer Diagnostics"
3. **Attendre** → ~5-10 secondes pour tous les tests
4. **Voir Résultats** → ✅ OK ou ⚠️ Problème détecté
5. **Suivre Recommandations** → Vérifier WiFi, API, etc.

### Pour le Développeur

```javascript
// Importer dans n'importe quel composant
import { runFullDiagnostics } from '../services/networkDiagnostics';

// Utiliser directement
const diagnostics = await runFullDiagnostics(photoUri);
console.log(diagnostics);

// Ou juste les tests réseau
import { testNetworkConnectivity } from '../services/networkDiagnostics';
const networkStatus = await testNetworkConnectivity();
```

---

## 📊 Exemple de Résultats

### ✅ Tout OK
```
📊 Résultats Diagnostics

Réseau: ✅ Tous OK (3/3)
API Distante: ✅ Réponse reçue

🌐 Tests Réseau:
✅ Connexion internet (Google)
✅ API distante (Render)
✅ API locale (172.20.10.2)

💡 Recommandations:
✅ Votre réseau semble OK. Si erreur persiste, vérifiez l'API backend.
```

### ⚠️ Problème Réseau
```
📊 Résultats Diagnostics

Réseau: ⚠️ Partiel (1/3)
API Distante: ⏱️ Timeout (> 30s)

🌐 Tests Réseau:
✅ Connexion internet (Google)
❌ API distante (Render) (timeout)
⏱️ API locale (172.20.10.2) (timeout)

💡 Recommandations:
⚠️ Problème réseau détecté. Vérifiez votre WiFi ou connexion internet.
```

---

## 🎨 Personnalisation

### Changer les Couleurs

Dans [components/DiagnosticsScreen.jsx](components/DiagnosticsScreen.jsx):

```javascript
// Ligne ~260
runButton: {
  backgroundColor: '#1a73e8',  // 👈 Changer cette couleur
  // ...
}
```

### Changer les Textes

```javascript
// Ligne ~20
<Text style={styles.description}>
  Votre texte personnalisé ici
</Text>
```

### Ajouter plus de Tests

```javascript
// Dans services/networkDiagnostics.js
export const testCustomAPI = async () => {
  // Votre test ici
};

// Puis dans DiagnosticsScreen
const diagnostics = await runCustomTest();
```

---

## 🔍 Debugging

### Les Logs dans la Console

Quand les diagnostics sont lancés, vous verrez:

```
📡 ═══════════════════════════════════
📡 [DIAGNOSTIC RÉSEAU] Test connectivité...

📊 Résultats:
   ✅ Internet (Google)
   ✅ API distante (Render)
   ⏳ API locale (172.20.10.2)

✅ Test terminé
📡 ═══════════════════════════════════
```

### Si Ça Crash

1. Vérifier que `networkDiagnostics.js` existe dans `services/`
2. Vérifier que le chemin d'import est correct
3. Vérifier la console Expo pour l'erreur complète

---

## 📱 Screenshots

*Ce qui s'affiche à l'utilisateur:*

```
┌─────────────────────────────────────┐
│  🔧 Diagnostics Réseau              │
│  Bill Recognition v1.0.1            │
│                                     │
│  Testez votre connexion réseau et   │
│  vérifiez que les APIs sont         │
│  accessibles.                       │
│                                     │
│  ┌──────────────────────────────┐   │
│  │ ▶️ Lancer Diagnostics        │   │
│  └──────────────────────────────┘   │
│                                     │
│  ℹ️ Ce qui sera testé:              │
│  • Connexion internet (Google DNS)  │
│  • API distante (Render.com)        │
│  • API locale (172.20.10.2:5000)    │
│                                     │
│  ⚠️ Informations:                    │
│  • Connexion WiFi                   │
│  • API backend                      │
│  • Configuration téléphone          │
│                                     │
│  ┌──────────────────────────────┐   │
│  │ ← Retour                     │   │
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
```

---

## 🧪 Tests

### Test Manuel
1. Désactiver WiFi → Lancer diagnostics → Doit échouer
2. Activer WiFi → Lancer diagnostics → Doit réussir
3. Éteindre l'API backend → Lancer diagnostics → API locale doit échouer

### Test Unitaire (optionnel)
```javascript
import { testNetworkConnectivity } from './services/networkDiagnostics';

describe('networkDiagnostics', () => {
  test('should detect network', async () => {
    const result = await testNetworkConnectivity();
    expect(result.tests.length).toBeGreaterThan(0);
  });
});
```

---

## 📚 Fichiers Liés

- [services/networkDiagnostics.js](services/networkDiagnostics.js) - Logique de diagnostic
- [services/tfliteLocal.js](services/tfliteLocal.js) - Service de prédiction (utilise diagnostics)
- [app/index.js](app/index.js) - App principale (intégration ici)
- [components/HomeScreen.js](components/HomeScreen.js) - Ajouter bouton
- [components/ResultScreen.js](components/ResultScreen.js) - Optionnel: bouton secondaire

---

## ❓ FAQ

**Q: Can I use this without showing the UI?**  
R: Oui, importez directement les fonctions de `networkDiagnostics.js`

**Q: Comment limiter le timeout?**  
R: Changer `5000` (ms) dans `testNetworkConnectivity()`

**Q: Puis-je avoir les diagnostics en arrière-plan?**  
R: Oui, créez une fonction personnalisée dans `networkDiagnostics.js`

**Q: L'API locale n'est pas trouvée - normal?**  
R: Oui, si le backend n'est pas démarré. C'est normal en production (API distante utilisée).

---

**Version:** DiagnosticsScreen v1.0  
**Status:** ✅ Production Ready  
**Dernière mise à jour:** 20 janvier 2026
