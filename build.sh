#!/bin/bash

echo "=========================================="
echo "GeoPatrol AI - Build Script"
echo "=========================================="

# Install dependencies
echo "Installing dependencies..."
npm install

# Install Capacitor plugins
echo "Installing Capacitor plugins..."
npm install @capacitor/camera
npm install @capacitor/geolocation
npm install @capacitor/google-maps
npm install @capacitor-mlkit/barcode-scanning
npm install @capacitor/preferences

# Build Angular app
echo "Building Angular app..."
npm run build

# Sync with Capacitor
echo "Syncing with Capacitor..."
npx cap sync android

echo "=========================================="
echo "Build completed!"
echo "Open Android Studio with: npx cap open android"
echo "=========================================="
