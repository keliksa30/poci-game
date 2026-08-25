# 🎴 POCI - Pouch of Cuteness

> **Cozy Tier-Based Card Battle Roguelike**  
> *Animal Crossing × Balatro × Slay the Spire Cozy Vibes*

[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vitejs.dev/)
[![PWA Ready](https://img.shields.io/badge/PWA-iOS%20%26%20Android-FF8FA3?logo=pwa)](https://web.dev/progressive-web-apps/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 🌟 About the Game

**POCI (Pouch of Cuteness)** is a cozy, cute, pastel-themed card battle roguelike. Players face off against an array of charming animal bosses (**Stairs Bosses**) with tactical card placements, cascading combo multipliers, and passive sticker synergy builds to achieve the highest scores!

---

## 🎮 Key Features & Game Modes

- 🏆 **Stair Mode (Story Roguelike):** Conquer 9 progressive floors featuring animal bosses with unique personalities and tactical AI (from *Sloaine the Chill Sloth* to *Endless Bosses*).
- 🕹️ **Arcade Mode:** An addictive high-score rush mode to test your card-stacking combos against dynamic turn timers.
- 🎨 **Claymorphism Design System (Clay UI):** Soft, tactile, 3D pastel clay UI components with fluid animations and responsive mobile-first layouts.
- 🛍️ **Sticker Shelf & Shop:** Equip up to 5 passive stickers (e.g., *Sugar Rush*, *Lucky Clover*, *Toy Specialist*) to customize and enhance card synergies.
- 📱 **Full PWA & iOS Safari Support:** Native mobile experience on iPhone/iPad (Home Screen standalone with notch safe-area insets) and Android with offline service worker support.
- 🎵 **Web Audio Procedural Sound Effects:** Crisp, cozy synthesized 8-bit sound effects for card draws, plays, combos, coins, and boss paw slams!

---

## 🎴 Core Game Mechanics & Rules

### 1. Three Card Tiers & Hierarchy
| Type | Tier | Icon & Color | Table Play Rules |
| :--- | :---: | :---: | :--- |
| 🧸 **Toy** | **High** | Pastel Yellow (`#d7de04`) | Can only be beaten by another **Toy** with equal or higher value ($\ge$). |
| 🍙 **Food** | **Mid** | Soft Pink (`#fe8f96`) | Can beat **Snack**, and can only be beaten by **Toy**. |
| 🍩 **Snack** | **Low** | Pastel Cyan (`#5ed7f4`) | Basic card; easily beaten by higher **Food** or **Toy**. |

### 2. Special Number Mechanics (0 & 8)
- 💀 **0 (Badluck):** Disruptor card! Clears/resets the table, applies score penalties, or burns opponent resources.
- ⭐ **8 (Lucky):** Lucky star card! Instantly steals the table card's point value upon drawing. Holding 3 Lucky 8s in hand triggers an **Instant Win** 🏆!

### 3. Core Table Combo System
| Combo Name | Requirement | Effect & Multiplier |
| :--- | :--- | :--- |
| ⚡ **Dopamine** | 3 same numbers with all 3 tiers (**Toy + Food + Snack**) | Next turn point multiplier **×5**! |
| 🎭 **Funnytricks** | Pair (2 same numbers of different tiers) | Point multiplier **×2** |
| 🚀 **Fundrenaline** | 3+ same numbers (Triple / Quad) | Point multiplier **×3** |
| 🥇 **Gold Marbles** | Straight (min. 3 consecutive numbers) of the **same tier** | Point multiplier **×2** |
| 🔮 **Marbles** | Straight (min. 3 consecutive numbers) of mixed tiers | Base points + highest card bonus |
| ✨ **Magnificent** | Straight of mixed tiers | Grants immunity to Badluck (0) for next 3 draws |

### 4. Turn Timer & Hand Limits
- 🛑 **Hand Limit (Max 5 Cards):** Players and bosses can hold at most 5 cards. Drawing a 6th card requires discarding one into the trash.
- ⏳ **Shot-Clock / Turn Timer (Anti-Stall):** Each turn is timed. Running out of time deducts 5 points and automatically passes the turn to the boss!

---

## 🚀 Getting Started & Local Development

### Prerequisites
- **Node.js**: v18+ (Node.js LTS recommended)
- **npm** / **pnpm** / **yarn**

### Quick Start
```bash
# Clone the repository
git clone https://github.com/keliksa30/poci-game.git
cd poci-game

# Install dependencies
npm install

# Start local development server
npm run dev
```
Open your browser at: `http://localhost:5173`

### Build & Scripts
```bash
# Build for production
npm run build

# Preview production build locally
npm run preview

# Run linter
npm run lint
```

---

## 📱 PWA Installation Guide (iOS & Android)

### 🍏 iOS (iPhone & iPad Safari)
1. Open the game in **Safari**.
2. Tap the **Share** button (box with an upward arrow at the bottom toolbar).
3. Scroll down and tap **"Add to Home Screen"**.
4. Tap **"Add"**. The **POCI** app icon will appear on your Home Screen and run full-screen as a standalone native-like app!

### 🤖 Android (Google Chrome)
1. Open the game in **Chrome**.
2. Tap the three-dot menu in the upper-right corner or the **"Install POCI"** prompt.
3. Tap **"Install App"**.

---

## ☁️ Deployment Guide (Cloudflare Pages)

### Method 1: Continuous Deployment via GitHub (Recommended)
1. In the [Cloudflare Dashboard](https://dash.cloudflare.com/), navigate to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
2. Select the `keliksa30/poci-game` repository.
3. Configure the build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Click **Save and Deploy**. Cloudflare Pages will automatically rebuild and deploy on every `git push`!

### Method 2: Direct Deploy via Wrangler CLI
```bash
# Login to Cloudflare (one-time setup)
npx wrangler login

# Deploy the production build directory
npx wrangler pages deploy dist --project-name=poci-game
```

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/) + [Vite 8](https://vitejs.dev/)
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **State Management**: [Zustand](https://zustand.docs.pmnd.rs/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + Custom Claymorphism CSS
- **PWA**: [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)
- **Audio Engine**: Procedural Synthesized Web Audio API

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
