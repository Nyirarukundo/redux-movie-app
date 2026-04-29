const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Firebase 9+ uses .mjs files which Metro needs to be told about
config.resolver.sourceExts.push('mjs');

module.exports = config;
