# 🎯 Habit Tracker

A gamified habit tracking application that transforms personal development into an engaging adventure. Combine daily habit tracking with RPG-style progression, social features, and AI coaching to build sustainable routines.

## 🌟 Features

### Core Habit Management
- **Dashboard**: Track and manage daily habits with visual progress
- **Heatmap**: Visualize habit streaks and consistency over time
- **Nightly Reflection**: End-of-day journal and reflection on habit completion
- **Habit Analytics**: Detailed statistics and trend analysis

### Gamification & Progression
- **Skill Tree**: Unlock and develop habits as skill nodes
- **Ascension**: Progress through levels and unlock achievements
- **Achievement Gallery**: Collect and display earned achievements
- **Adventure Map**: Visual progression through personalized journey

### Social & Community
- **Leaderboard**: Compete with other users on habit streaks
- **Tribes**: Join communities with shared habit interests
- **User Profiles**: View other users' progress and achievements
- **Challenges**: Participate in time-limited community challenges

### Personalization & Support
- **AI Coach**: Get personalized advice and habit recommendations
- **Bazaar**: Shop for cosmetic rewards and customization items
- **Avatar Customizer**: Create and customize your profile avatar
- **Pet Sanctuary**: Raise and nurture virtual pets
- **World Lore**: Immersive storytelling and world-building elements

### Additional Features
- **Focus Player**: Companion audio feature for focused sessions
- **Rituals**: Build routine-based habit chains
- **Chronicle**: Track your habit journey over time
- **Theme Support**: Light/dark mode customization

## 🛠️ Tech Stack

- **Frontend Framework**: [React 19](https://react.dev)
- **Build Tool**: [Vite](https://vitejs.dev)
- **Routing**: [React Router v7](https://reactrouter.com)
- **Backend/Database**: [Supabase](https://supabase.com)
- **UI Components**: [Lucide React](https://lucide.dev) icons
- **Animation**: [Framer Motion](https://www.framer.com/motion)
- **Charts & Visualization**: [Recharts](https://recharts.org)
- **Date Utilities**: [date-fns](https://date-fns.org)
- **Effects**: [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)
- **Code Quality**: ESLint with React plugin support

## 📋 Prerequisites

- Node.js 16+ 
- npm or yarn package manager
- Supabase account (for backend services)

## 🚀 Getting Started

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Habit\ Tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Supabase**
   - Create a Supabase project at [supabase.com](https://supabase.com)
   - Copy your project URL and API key
   - Create a `.env.local` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`

## 📦 Build & Deployment

- **Development build with hot reload**:
  ```bash
  npm run dev
  ```

- **Production build**:
  ```bash
  npm run build
  ```

- **Preview production build locally**:
  ```bash
  npm run preview
  ```

- **Lint code**:
  ```bash
  npm run lint
  ```

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Header.jsx       # App header with user info
│   ├── BottomNav.jsx    # Bottom navigation bar
│   ├── AddHabitModal.jsx # Habit creation modal
│   ├── Heatmap.jsx      # Habit streak visualization
│   ├── FocusPlayer.jsx  # Audio focus companion
│   ├── NightlyReflection.jsx # End-of-day reflection
│   ├── AchievementGallery.jsx # Achievement display
│   ├── AdventureMap.jsx # Story-driven progression map
│   └── ...
├── pages/               # Page-level components/routes
│   ├── Dashboard.jsx    # Main habit dashboard
│   ├── Stats.jsx        # Analytics and statistics
│   ├── Leaderboard.jsx  # Competitive rankings
│   ├── AICoach.jsx      # AI-powered recommendations
│   ├── Challenges.jsx   # Community challenges
│   ├── Tribes.jsx       # Community groups
│   ├── Bazaar.jsx       # Reward shop
│   ├── SkillTree.jsx    # Progression tree
│   ├── Ascension.jsx    # Level progression
│   ├── PetSanctuary.jsx # Virtual pets
│   ├── Rituals.jsx      # Routine-based habits
│   ├── WorldLore.jsx    # Story content
│   ├── Profile.jsx      # User settings
│   ├── UserProfile.jsx  # Other users' profiles
│   ├── Chronicle.jsx    # Journey history
│   └── Auth.jsx         # Authentication
├── context/             # React Context providers
│   └── ThemeContext.jsx # Theme (light/dark mode)
├── lib/                 # Utility functions & services
│   ├── supabase.js      # Supabase client configuration
│   └── utils.js         # Helper functions
├── assets/              # Static assets
├── App.jsx              # Main app component
├── App.css              # App-level styles
├── main.jsx             # Entry point
└── index.css            # Global styles

public/
├── manifest.json        # Web app manifest
└── sw.js               # Service worker for PWA
```

## 🔐 Authentication

The app uses Supabase Authentication with:
- Email/password authentication
- Session management with automatic token refresh
- Protected routes for authenticated users

## 🎮 Key Routes

| Route | Purpose |
|-------|---------|
| `/` | Dashboard - main habit tracking interface |
| `/stats` | Analytics and statistics |
| `/leaderboard` | Competitive rankings |
| `/coach` | AI-powered habit coaching |
| `/challenges` | Community challenges |
| `/tribes` | Community groups and social features |
| `/bazaar` | Reward shop and cosmetics |
| `/rituals` | Routine-based habit chains |
| `/pets` | Pet Sanctuary |
| `/skills` | Skill Tree progression |
| `/ascension` | Level and achievement progression |
| `/chronicle` | Habit journey history |
| `/lore` | World story and lore |
| `/profile` | User settings and profile |
| `/user/:userId` | View other users' profiles |

## 🌙 PWA Support

The app includes Progressive Web App (PWA) support via:
- Service worker registration (`public/sw.js`)
- Web app manifest (`public/manifest.json`)
- Installable on mobile and desktop devices

## 📝 Environment Configuration

Create a `.env.local` file with:
```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## 🔧 Development

- **Hot Module Replacement (HMR)**: Enabled for instant feedback during development
- **ESLint**: Enforces code quality with React-specific rules
- **Vite**: Fast build tool with optimized bundling

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## 📞 Support

For questions or issues, please open an issue on the GitHub repository.

---

Built with 💪 and ☕ for sustainable habit building
