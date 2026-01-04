# Imposter Word Game - UI Demo

A beautiful, modern UI for a real-time multiplayer social deduction party game. This is a **UI-only demo** - no backend server required.

## 🎮 Features

- **Modern Glass-morphism Design**: Beautiful glass-effect cards with animated backgrounds
- **Responsive Layout**: Works on desktop and mobile devices
- **Complete Game Flow UI**: All screens from home to game over
- **Interactive Demo Mode**: Navigate through all game phases

## 🚀 Quick Start

Simply open `public/index.html` in your browser to see the UI demo.

### Using a Local Server (recommended)

```bash
# Using Python
python -m http.server 8000 --directory public

# Using Node.js (npx)
npx serve public
```

Then open http://localhost:8000 in your browser.

## 📁 Project Structure

```
Imposter/
├── public/
│   ├── index.html      # Main HTML file
│   ├── css/
│   │   └── styles.css  # All styles
│   └── js/
│       ├── app.js      # Demo application logic
│       └── ui.js       # UI utilities
└── README.md
```

## 🎨 Screens

1. **Home Screen**: Enter name, create or join room
2. **Lobby Screen**: View players, adjust settings (host only)
3. **Role Reveal**: Tap to reveal your role (Civilian or Imposter)
4. **Game Screen**: Submit clues, view clue history
5. **Voting Screen**: Vote to eliminate suspected imposters
6. **Game Over**: See results and play again

## 🔧 Demo Mode

This is a UI demonstration only. The app simulates:
- Room creation with random 4-letter codes
- Role assignment (random for demo)
- Game flow transitions
- Sample voting and game over screens

## 📝 Notes

- No backend server or database required
- All data is local and resets on page refresh
- Perfect for UI/UX review and prototyping
