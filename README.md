# Flashcard Study System

A comprehensive flashcard study system built with React, TypeScript, and modern web technologies. Features spaced repetition algorithm for optimized learning, multimedia support, and progress tracking.

## Features

### 🎯 Core Learning Features
- **Spaced Repetition Algorithm** - SM-2 algorithm implementation for optimized learning intervals
- **Confidence-based Learning** - 5-level confidence rating system (Again, Hard, Good, Easy, Perfect)
- **Intelligent Card Scheduling** - Automatic scheduling based on performance and response time
- **Progress Tracking** - Detailed statistics and learning analytics

### 📚 Content Management
- **Rich Card Support** - Text, images, and audio on both sides of cards
- **Deck Organization** - Categorize cards with decks and tags
- **Search & Filtering** - Find cards quickly with advanced search
- **Import/Export** - Support for JSON, CSV, and Anki formats

### 🎨 User Experience
- **Dark Mode** - Full dark/light theme support with system detection
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Keyboard Shortcuts** - Efficient navigation and study controls
- **Real-time Progress** - Visual feedback and progress indicators

### 💾 Data Management
- **Local Storage** - IndexedDB for reliable offline data storage
- **Backup & Restore** - Manual and automatic backup functionality
- **Data Export** - Multiple export formats for data portability
- **Privacy-focused** - All data stored locally, no cloud dependencies

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Database**: IndexedDB (via Dexie)
- **State Management**: React Context
- **Icons**: Lucide React
- **Charts**: Recharts
- **Testing**: Vitest + React Testing Library

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/warawicht/flashcard-study-system.git
cd flashcard-study-system
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Usage Guide

### Creating Your First Deck

1. Click "Create Deck" from the main dashboard
2. Enter a name and description for your deck
3. Add tags for organization (optional)
4. Configure study settings (daily goals, intervals, etc.)

### Adding Flashcards

1. Select a deck or create a new one
2. Click "Create Cards" 
3. Fill in the front and back text
4. Add images or audio files (optional)
5. Add tags for categorization
6. Save the card

### Studying with Spaced Repetition

1. Go to the Decks page
2. Click "Study" on any deck with cards
3. Click the card to reveal the answer
4. Rate your confidence level:
   - **Again** (1) - Start over, forgot completely
   - **Hard** (2) - Incorrect but remembered with difficulty
   - **Good** (3) - Correct with some hesitation
   - **Easy** (4) - Correct and easy to recall

### Keyboard Shortcuts

- **Space** - Show answer
- **1-4** - Rate card confidence
- **F** - Flip card
- **N** - Next card
- **P** - Previous card
- **Ctrl+/** - Show help
- **Ctrl+D** - Toggle dark mode

## Algorithm Details

The system uses the SM-2 spaced repetition algorithm with the following features:

- **Ease Factor Adjustment**: Dynamically adjusts based on response quality
- **Interval Calculation**: Optimal scheduling for long-term retention
- **Difficulty Adaptation**: Adjusts card difficulty based on response time
- **Confidence Modifiers**: Fine-tunes intervals based on user confidence

## Data Storage

All data is stored locally in your browser using IndexedDB:

- **Flashcards**: Card content, media, and progress data
- **Decks**: Deck configuration and settings
- **Study Sessions**: Session history and statistics
- **User Settings**: Preferences and customization

## Import/Export Formats

### Supported Formats

- **JSON**: Full data export with all metadata
- **CSV**: Card content only (front/back text + tags)
- **Anki**: Basic compatibility with Anki deck format

### Export Options

1. Go to Settings → Data Management
2. Choose export format
3. Download the exported file

### Import Options

1. Go to Settings → Data Management  
2. Click "Import from File"
3. Select your JSON or CSV file
4. Review import summary

## Development

### Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── hooks/         # Custom React hooks
├── lib/           # Utility libraries
├── types/         # TypeScript type definitions
├── __tests__/     # Test files
└── utils/         # Helper functions
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run test suite
- `npm run lint` - Run ESLint

### Testing

Run the test suite:

```bash
npm run test
```

Run tests in watch mode:

```bash
npm run test -- --watch
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have suggestions:

1. Check the [Issues](https://github.com/your-username/flashcard-study-system/issues) page
2. Create a new issue with detailed information
3. Include screenshots or error messages when applicable

## Roadmap

- [ ] Cloud sync integration
- [ ] Mobile app (React Native)
- [ ] Advanced statistics and analytics
- [ ] Study groups and sharing
- [ ] Plugin system for custom algorithms
- [ ] Integration with popular learning platforms
- [ ] AI-powered card generation
- [ ] Voice recording and pronunciation practice

## Acknowledgments

- SM-2 Algorithm by SuperMemo
- React and TypeScript communities
- Tailwind CSS team
- All contributors and users
