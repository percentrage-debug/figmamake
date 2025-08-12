#!/bin/bash

echo "🚀 Setting up Life OS for mobile deployment..."

# Install Capacitor dependencies
echo "📦 Installing Capacitor..."
npm install @capacitor/core @capacitor/cli @capacitor/android

# Install plugins for native features
echo "🔌 Installing Capacitor plugins..."
npm install @capacitor/haptics @capacitor/status-bar @capacitor/splash-screen @capacitor/app

# Initialize Capacitor
echo "⚙️ Initializing Capacitor..."
npx cap init "Life OS" "com.lifeos.app"

# Build the web app
echo "🏗️ Building web app..."
npm run build

# Add Android platform
echo "📱 Adding Android platform..."
npx cap add android

# Copy web assets to native project
echo "📋 Copying web assets..."
npx cap copy android

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Install Android Studio from https://developer.android.com/studio"
echo "2. Run 'npx cap open android' to open in Android Studio"
echo "3. Build APK using Android Studio"
echo ""
echo "For detailed instructions, see MOBILE_BUILD_GUIDE.md"