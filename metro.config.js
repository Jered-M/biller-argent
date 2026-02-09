const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// On ignore les dossiers lourds et inutiles pour Expo (Python, images debug, etc.)
config.resolver.blacklistRE = [
    /.*\.venv\/.*/,
    /.*server\/debug_images\/.*/,
    /.*server\/__pycache__\/.*/,
    /.*node_modules\/.*\/node_modules\/.*/
];

// Pour les versions plus récentes de Metro
config.resolver.blockList = [
    /.*\.venv\/.*/,
    /.*server\/debug_images\/.*/,
    /.*server\/__pycache__\/.*/,
];

module.exports = config;
