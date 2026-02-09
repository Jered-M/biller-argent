import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions, FlashMode } from 'expo-camera';

const CameraScreen = ({ onPhotoTaken, isLoading, error, onCancel }) => {
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [flashMode, setFlashMode] = useState('off');
  const [countdown, setCountdown] = useState(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Animation pulse pour le message d'instruction
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain === false) {
      Alert.alert(
        'Permission refusée',
        'Autorisez l\'accès à la caméra',
        [{ text: 'OK', onPress: onCancel }]
      );
    }
  }, [permission]);

  // Annonce vocale au chargement de l'écran
  useEffect(() => {
    const announceInstructions = async () => {
      const Speech = require('expo-speech');
      const message = 'Cliquez sur l\'écran pour prendre la photo';
      
      try {
        for (let i = 0; i < 2; i++) {
          await new Promise(resolve => {
            Speech.speak(message, {
              language: 'fr-FR',
              pitch: 1.0,
              rate: 0.9,
              onDone: resolve,
              onError: resolve,
            });
          });
          // Délai de 1 seconde entre les annonces
          if (i < 2) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      } catch (err) {
        console.log('Erreur annonce:', err);
      }
    };

    // Annoncer seulement si les permissions sont accordées
    if (permission && permission.granted) {
      announceInstructions();
    }
  }, [permission?.granted]);

  const handleTakePicture = async () => {
    if (!cameraRef.current || isTakingPhoto) return;

    // Arrêter la parole si elle est en cours
    const Speech = require('expo-speech');
    Speech.stop();

    setIsTakingPhoto(true);
    
    // Décompte 3, 2, 1
    for (let i = 3; i > 0; i--) {
      setCountdown(i);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    setCountdown(null);
    
    // Activer le flash
    setFlashMode('on');
    
    // Afficher le flash visuel
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 200);
    
    try {
      console.log('📸 [CAMERA] Prise de photo en cours...');
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1.0,       // ✅ Qualité maximale
        base64: false,      // ❌ Pas de base64
        skipProcessing: true, // ✅ IMPORTANT: Évite déformation iOS
      });
      
      console.log('📸 [CAMERA] Photo prise');
      console.log('📸 [CAMERA] URI:', photo.uri);
      console.log('📸 [CAMERA] Qualité: 1.0 (100%)');
      console.log('📸 [CAMERA] Skip processing: true');
      console.log('📸 [CAMERA] Appelant onPhotoTaken...');
      
      onPhotoTaken(photo.uri);
    } catch (err) {
      console.error('❌ [CAMERA] Erreur:', err);
      Alert.alert('Erreur', 'Impossible de prendre la photo');
      console.error('Erreur caméra:', err);
    } finally {
      setIsTakingPhoto(false);
      // Éteindre le flash après la photo
      setFlashMode('off');
    }
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#1a73e8" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.errorTitle}>Accès caméra nécessaire</Text>
          <Text style={styles.errorText}>
            Autorisez l\'accès à votre caméra
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={requestPermission}
          >
            <Text style={styles.buttonText}>Autoriser</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onCancel}
          >
            <Text style={styles.buttonTextSecondary}>Annuler</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity 
        style={styles.cameraWrapper}
        activeOpacity={1}
        onPress={handleTakePicture}
        disabled={isLoading || isTakingPhoto}
      >
        <CameraView 
          style={styles.camera} 
          ref={cameraRef} 
          facing="back"
          flash={flashMode}
        >
          <View style={styles.overlay}>
            <Animated.Text 
              style={[
                styles.instructionText,
                { transform: [{ scale: pulseAnim }] }
              ]}
            >
              👆 Cliquez ici pour prendre une photo
            </Animated.Text>
            
            <Text style={styles.tipsText}>💡 Conseil: Zoom avant sur le billet</Text>
            
            <View style={styles.frameGuide} />
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onCancel}
              disabled={isLoading || isTakingPhoto}
            >
              <Text style={styles.cancelButtonText}>✕</Text>
            </TouchableOpacity>

            <View style={styles.spacer} />
          </View>
        </CameraView>
      </TouchableOpacity>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>⚠️ {error}</Text>
        </View>
      )}

      {showFlash && (
        <View style={styles.flashOverlay} />
      )}

      {countdown !== null && (
        <View style={styles.countdownOverlay}>
          <Text style={styles.countdownText}>{countdown}</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraWrapper: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 12,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  instructionText: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: '600',
  },
  tipsText: {
    fontSize: 14,
    color: '#FFC107',
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '500',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  frameGuide: {
    width: 280,
    height: 180,
    borderWidth: 2,
    borderColor: '#1a73e8',
    borderRadius: 8,
    backgroundColor: 'rgba(26, 115, 232, 0.05)',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 30,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 8,
  },
  captureButtonDisabled: {
    opacity: 0.6,
  },
  captureButtonText: {
    fontSize: 40,
  },
  spacer: {
    width: 60,
  },
  errorBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#d32f2f',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  errorBannerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  flashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    opacity: 0.8,
  },
  countdownOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 120,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
  },
  primaryButton: {
    backgroundColor: '#1a73e8',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 12,
    width: '80%',
    alignItems: 'center',
  },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#1a73e8',
    width: '80%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: '#1a73e8',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CameraScreen;
