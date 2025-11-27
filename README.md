# Virtual Cocktail Menu 🍹

An AI-powered Progressive Web App (PWA) for bars that allows customers to scan a QR code and get personalized drink recommendations through an interactive, beautiful interface.

## Features

- 📱 **QR Code Access**: Display a QR code on the bartop for easy customer access
- 🤖 **AI-Powered Recommendations**: Intelligent drink selection based on customer preferences
- 🎨 **Beautiful UI**: Modern, glassmorphic design with smooth animations
- 📲 **PWA Support**: Installable as a native app on mobile devices
- 🎯 **Interactive Selection**: Step-by-step preference selection guide
- 🍸 **Rich Drink Database**: 12+ cocktails with detailed information

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Router** for navigation
- **Lucide React** for icons
- **QRCode React** for QR code generation
- **Vite PWA Plugin** for Progressive Web App support

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready to deploy to any static hosting service.

## Usage

### For Bar Owners

1. **Deploy the App**: Host the built app on a web server (Vercel, Netlify, GitHub Pages, etc.)
2. **Display QR Code**: Navigate to the root URL (`/`) to see the QR code page
3. **Print/Display**: Print the QR code or display it on a tablet/screen at the bar
4. **Customer Access**: Customers scan the code and are taken to the drink selection interface

### For Customers

1. Scan the QR code with your phone camera
2. Answer a few questions about your preferences (mood, flavor, strength, occasion)
3. Get AI-powered drink recommendations
4. Browse recommended cocktails with detailed information
5. Install the app for future visits (PWA install prompt)

## Project Structure

```
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── DrinkCard.tsx
│   │   └── PreferenceSelector.tsx
│   ├── data/            # Drink database
│   │   └── drinks.ts
│   ├── pages/           # Page components
│   │   ├── QRCodePage.tsx
│   │   └── DrinkSelector.tsx
│   ├── services/        # Business logic
│   │   └── aiService.ts
│   ├── types/           # TypeScript types
│   │   └── index.ts
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles
├── public/              # Static assets
└── index.html           # HTML template
```

## Customization

### Adding More Drinks

Edit `src/data/drinks.ts` to add more cocktails to the database.

### Integrating Real AI

The current AI service uses a rule-based recommendation system. To integrate with a real AI API (OpenAI, Anthropic, etc.):

1. Update `src/services/aiService.ts`
2. Add your API key to environment variables
3. Replace the `getAIRecommendation` function with actual API calls

Example:
```typescript
export async function getAIRecommendation(
  preferences: UserPreferences
): Promise<Drink[]> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a cocktail expert...'
        },
        {
          role: 'user',
          content: `Recommend drinks based on: ${JSON.stringify(preferences)}`
        }
      ]
    })
  })
  // Process response and return drinks
}
```

### Styling

The app uses Tailwind CSS with custom colors and animations. Modify `tailwind.config.js` to change the theme.

## Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod
```

### GitHub Pages

1. Build the project: `npm run build`
2. Configure GitHub Pages to serve from the `dist` directory
3. Update `vite.config.ts` base path if needed

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

