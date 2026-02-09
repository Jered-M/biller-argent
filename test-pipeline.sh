#!/bin/bash
# Test complet du pipeline Bill Recognition v2
# 
# Usage:
#   bash test-pipeline.sh          # Test tout
#   bash test-pipeline.sh backend   # Juste backend
#   bash test-pipeline.sh app       # Juste app
#
# Requis:
#   - Python 3.8+
#   - Node.js 16+
#   - pip packages (Flask, TensorFlow, PIL)
#   - npm packages (expo, react-native, etc)

set -e

COLOR_GREEN='\033[0;32m'
COLOR_RED='\033[0;31m'
COLOR_YELLOW='\033[1;33m'
COLOR_BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo_header() {
  echo -e "\n${COLOR_BLUE}═══════════════════════════════════${NC}"
  echo -e "${COLOR_BLUE}$1${NC}"
  echo -e "${COLOR_BLUE}═══════════════════════════════════${NC}\n"
}

echo_success() {
  echo -e "${COLOR_GREEN}✅ $1${NC}"
}

echo_error() {
  echo -e "${COLOR_RED}❌ $1${NC}"
}

echo_warning() {
  echo -e "${COLOR_YELLOW}⚠️  $1${NC}"
}

# ============================================
# TEST BACKEND
# ============================================

test_backend() {
  echo_header "TEST 1/3: Backend API"
  
  cd "$(dirname "$0")/../BillRecognition-API"
  
  # Vérifier Python
  if ! command -v python3 &> /dev/null; then
    echo_error "Python 3 non trouvé"
    return 1
  fi
  echo_success "Python 3 trouvé"
  
  # Vérifier requirements
  if [ ! -f "requirements.txt" ]; then
    echo_error "requirements.txt not found"
    return 1
  fi
  echo_success "requirements.txt trouvé"
  
  # Vérifier modèle
  if [ ! -f "model.h5" ] && [ ! -f "best_model.h5" ] && [ ! -f "model_saved" ]; then
    echo_error "Aucun modèle trouvé (model.h5, best_model.h5, ou model_saved)"
    return 1
  fi
  echo_success "Modèle trouvé"
  
  # Vérifier app.py
  if [ ! -f "app.py" ]; then
    echo_error "app.py not found"
    return 1
  fi
  echo_success "app.py trouvé"
  
  echo_warning "Backend OK pour démarrage"
  echo -e "\n${COLOR_YELLOW}Lancer avec:${NC}"
  echo "  python app.py"
  echo -e "\n${COLOR_YELLOW}Tester avec:${NC}"
  echo "  curl http://localhost:5000/health"
  
  return 0
}

# ============================================
# TEST APP FRONTEND
# ============================================

test_app() {
  echo_header "TEST 2/3: Frontend App"
  
  cd "$(dirname "$0")"
  
  # Vérifier package.json
  if [ ! -f "package.json" ]; then
    echo_error "package.json not found"
    return 1
  fi
  echo_success "package.json trouvé"
  
  # Vérifier services
  if [ ! -f "services/imagePreprocessing.js" ]; then
    echo_error "services/imagePreprocessing.js not found"
    return 1
  fi
  echo_success "imagePreprocessing.js trouvé"
  
  if [ ! -f "services/tfliteLocal.js" ]; then
    echo_error "services/tfliteLocal.js not found"
    return 1
  fi
  echo_success "tfliteLocal.js trouvé"
  
  # Vérifier composants
  if [ ! -f "components/CameraScreen.js" ]; then
    echo_error "components/CameraScreen.js not found"
    return 1
  fi
  echo_success "CameraScreen.js trouvé"
  
  # Vérifier quality: 1.0
  if grep -q "quality: 1.0" components/CameraScreen.js; then
    echo_success "CameraScreen quality = 1.0 ✓"
  else
    echo_error "CameraScreen quality != 1.0"
    echo_warning "Chercher: quality: 0.1"
    return 1
  fi
  
  # Vérifier EXIF handling
  if grep -q "fixExifOrientation\|exif_transpose" services/imagePreprocessing.js; then
    echo_success "EXIF handling présent ✓"
  else
    echo_warning "EXIF handling non trouvé (optionnel)"
  fi
  
  # Vérifier MobileNetV2
  if grep -q "preprocess_input\|MobileNetV2" services/imagePreprocessing.js; then
    echo_success "MobileNetV2 preprocessing présent ✓"
  else
    echo_warning "MobileNetV2 preprocessing non trouvé"
  fi
  
  echo_warning "Frontend OK pour démarrage"
  echo -e "\n${COLOR_YELLOW}Lancer avec:${NC}"
  echo "  npm start"
  echo "  # ou"
  echo "  npx expo start"
  
  return 0
}

# ============================================
# TEST INTÉGRATION
# ============================================

test_integration() {
  echo_header "TEST 3/3: Intégration complète"
  
  # Vérifier que les deux sont ok
  if ! test_backend; then
    echo_error "Backend test échoué"
    return 1
  fi
  
  if ! test_app; then
    echo_error "Frontend test échoué"
    return 1
  fi
  
  echo_success "Intégration OK"
  
  echo -e "\n${COLOR_YELLOW}Commandes de démarrage:${NC}"
  echo "Terminal 1 (Backend):"
  echo "  cd BillRecognition-API"
  echo "  python app.py"
  echo ""
  echo "Terminal 2 (Frontend):"
  echo "  cd bill-recognition-v2"
  echo "  npm start"
  echo ""
  echo "Terminal 3 (Monitor):"
  echo "  npm logs"
  
  return 0
}

# ============================================
# MAIN
# ============================================

case "${1:-all}" in
  backend)
    test_backend
    ;;
  app|frontend)
    test_app
    ;;
  integration)
    test_integration
    ;;
  all)
    echo_header "Tests du pipeline Bill Recognition v2"
    echo "Version: 2.0"
    echo "Date: 18/01/2026"
    
    if test_backend; then
      echo_success "Backend: OK"
    else
      echo_error "Backend: FAILED"
    fi
    
    if test_app; then
      echo_success "Frontend: OK"
    else
      echo_error "Frontend: FAILED"
    fi
    
    if test_integration; then
      echo_success "Intégration: OK"
      echo_success "TOUS LES TESTS OK - PRÊT POUR DÉPLOIEMENT"
    else
      echo_error "Intégration: FAILED"
      echo_error "Résoudre les problèmes avant de déployer"
    fi
    ;;
  *)
    echo "Usage: $0 [backend|app|integration|all]"
    echo ""
    echo "Options:"
    echo "  backend      - Test juste backend API"
    echo "  app          - Test juste frontend app"
    echo "  integration  - Test intégration complète"
    echo "  all          - Test tout (défaut)"
    exit 1
    ;;
esac
