# Life OS - Your Life, Beautifully Organized ✨

A premium productivity and life management app with cloud sync, beautiful animations, and an addictive user experience.

![Life OS Demo](https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&h=400&fit=crop)

## 🌟 Features

### 🎯 Core Functionality
- **Task Management** - Smart task tracking with priorities and due dates
- **Financial Tracking** - Income/expense logging with balance insights
- **Fitness & Health** - Workout logging and weight tracking with progress charts
- **Customizable Dashboard** - Choose your preferred cards and layout

### ✨ Premium Experience
- **60fps Animations** - Smooth, butter-like interactions using Framer Motion
- **Haptic Feedback** - Satisfying tactile responses on every interaction
- **Micro-interactions** - Delightful details that make the app addictive to use
- **Clean Design** - Minimalist aesthetic with subtle gradients and shadows

### ☁️ Cloud-Powered
- **Real-time Sync** - Data syncs across all your devices instantly
- **User Authentication** - Secure sign-up with email or social login
- **Offline Support** - Works offline with localStorage fallback
- **Data Security** - Powered by Supabase with enterprise-grade security

### 📱 Modern App Experience
- **Progressive Web App** - Install on mobile/desktop like a native app
- **Responsive Design** - Perfect on phones, tablets, and desktops
- **Dark/Light Mode** - Automatic theme switching with smooth transitions
- **Personalized Onboarding** - Beautiful 5-step setup flow

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/life-os.git
   cd life-os
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Navigate to `http://localhost:3000`
   - Complete the onboarding flow
   - Start organizing your life!

## 🎨 Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - 60fps animations
- **Shadcn/UI** - Beautiful, accessible components

### Backend & Data
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Reliable cloud database
- **Real-time API** - Instant data synchronization
- **Authentication** - Email + OAuth (Google, Apple)

### Development
- **Vite** - Lightning-fast build tool
- **ESLint** - Code quality
- **Prettier** - Code formatting

## 📁 Project Structure

```
life-os/
├── components/
│   ├── onboarding/          # 5-step onboarding flow
│   ├── screens/             # Main app screens
│   ├── ui/                  # Reusable UI components
│   └── ...                  # Feature components
├── utils/
│   └── supabase/           # Cloud data & auth
├── styles/
│   └── globals.css         # Global styles & design tokens
├── supabase/
│   └── functions/          # Backend API functions
└── public/                 # Static assets
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### Supabase Setup

The app includes a pre-configured Supabase backend with:
- User authentication
- Data storage and sync
- Real-time updates
- Secure API endpoints

## 🎯 Usage

### Onboarding Flow
1. **Welcome & Auth** - Sign up with email or social login
2. **Dashboard Customization** - Choose your preferred cards
3. **Fitness Setup** - Configure workout plans and goals
4. **Focus Areas** - Select what matters most to you
5. **Personalization** - AI-generated summary and launch

### Main Features
- **Tasks** - Add, complete, and manage your daily tasks
- **Finance** - Track income and expenses with balance insights
- **Workouts** - Log exercises with duration and intensity
- **Weight** - Track weight changes with progress visualization
- **Health** - Monitor steps, heart rate, and fitness goals

## 📱 PWA Installation

### Mobile (iOS/Android)
1. Open the app in Safari/Chrome
2. Tap "Add to Home Screen"
3. App installs like a native app
4. Works offline with push notifications

### Desktop (Chrome/Edge)
1. Look for install icon in address bar
2. Click to install as desktop app
3. Pin to taskbar/dock
4. Launches in app window

## 🎨 Customization

### Theme Colors
Edit `styles/globals.css` to customize:
```css
:root {
  --primary: your-color;
  --secondary: your-color;
  --accent: your-color;
}
```

### Animation Settings
Adjust in components using Framer Motion:
```tsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.6, ease: "easeOut" }}
>
```

## 🚀 Deployment

### Quick Deploy (Vercel)
```bash
# Push to GitHub
git add .
git commit -m "Deploy Life OS"
git push

# Deploy with Vercel
npx vercel --prod
```

### Manual Build
```bash
npm run build
# Upload dist/ folder to any static host
```

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for detailed instructions.

## 🔒 Security & Privacy

- **Data Encryption** - All data encrypted in transit and at rest
- **Secure Authentication** - Industry-standard auth with Supabase
- **Privacy First** - No tracking, no ads, your data stays yours
- **GDPR Compliant** - Built with privacy regulations in mind

## 🎯 Roadmap

### Version 2.0
- [ ] Team collaboration features
- [ ] Advanced analytics and insights
- [ ] Integration with fitness APIs
- [ ] Voice commands and AI assistant
- [ ] Advanced notification system

### Future Features
- [ ] Social features and sharing
- [ ] Advanced goal tracking
- [ ] Integration with calendar apps
- [ ] Wearable device sync
- [ ] Advanced reporting

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Supabase** - For the amazing backend platform
- **Shadcn** - For the beautiful UI components
- **Framer** - For the smooth animation library
- **Tailwind** - For the utility-first CSS framework

## 📞 Support

- **Documentation** - Check the `/docs` folder
- **Issues** - Report bugs via GitHub Issues
- **Discussions** - Join our GitHub Discussions
- **Email** - contact@lifeos.app

---

**Built with ❤️ for productivity enthusiasts everywhere**

*Your life, beautifully organized.*

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/life-os)