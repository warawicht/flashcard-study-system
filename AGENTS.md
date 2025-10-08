# AI Agents and Coding Guidelines

This document provides guidelines for AI agents working on the flashcard study system project.

## Project Overview

The flashcard study system is a comprehensive learning application built with React, TypeScript, and modern web technologies. It implements spaced repetition algorithms for optimized learning and supports multimedia flashcards.

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Database**: IndexedDB (via Dexie)
- **State Management**: React Context
- **Icons**: Lucide React
- **Charts**: Recharts
- **Testing**: Vitest + React Testing Library

## Code Organization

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

## Coding Standards

### General Guidelines
- Use TypeScript for all new code
- Follow React functional component patterns with hooks
- Use Tailwind CSS for styling
- Implement proper error handling with ErrorBoundary
- Write tests for new features and components
- Follow existing naming conventions and patterns

### Import Order
1. React and React-related imports
2. Third-party library imports
3. Local imports (use @/ alias for src directory)

### Component Guidelines
- Use functional components with TypeScript interfaces for props
- Implement proper TypeScript types
- Use React hooks for state management
- Export components as named exports
- Include proper accessibility attributes

### State Management
- Use React Context for global state
- Keep component state local when possible
- Use custom hooks for complex state logic
- Implement proper loading and error states

## Testing Guidelines
- Write unit tests for all new components
- Use Vitest and React Testing Library
- Test user interactions and state changes
- Mock external dependencies and API calls
- Maintain test coverage above 80%

## Common Patterns

### Custom Hooks
- Create reusable hooks for complex logic
- Use proper TypeScript return types
- Handle loading and error states
- Memoize expensive operations when needed

### API Integration
- Use async/await for asynchronous operations
- Implement proper error handling
- Use try-catch blocks for error handling
- Provide loading states for async operations

### Styling
- Use Tailwind utility classes
- Implement responsive design
- Support dark mode with appropriate classes
- Use consistent spacing and color schemes

## Development Workflow

### Before Making Changes
1. Read existing code to understand patterns
2. Check for existing implementations
3. Follow established conventions
4. Ensure dependencies are already installed

### After Making Changes
1. Run tests: `npm run test`
2. Run linting: `npm run lint`
3. Build project: `npm run build`
4. Test the application manually

### Git Guidelines
- Write clear, descriptive commit messages
- Keep commits focused and atomic
- Test changes before committing
- Follow conventional commit format when possible

## Key Components and Features

### Core Features
- Spaced repetition algorithm implementation
- Flashcard creation and management
- Study session management
- Progress tracking and statistics
- Import/export functionality

### UI Components
- Theme provider with dark mode support
- Keyboard shortcuts handling
- Error boundaries for graceful error handling
- Responsive layout components

### Data Management
- IndexedDB integration for local storage
- Backup and restore functionality
- Data import/export in multiple formats

## Common Issues and Solutions

### Import Errors
- Always check import statements for missing React hooks
- Use @/ alias for src directory imports
- Verify file paths and extensions

### TypeScript Errors
- Ensure proper type definitions
- Use interfaces for object shapes
- Handle optional properties correctly

### State Management Issues
- Use proper dependency arrays in useEffect
- Avoid infinite re-renders
- Implement proper cleanup in useEffect

## Performance Considerations
- Use React.memo for expensive components
- Implement proper memoization for calculations
- Optimize re-renders with proper key props
- Use useCallback and useMemo when appropriate

## Security Guidelines
- Sanitize user inputs
- Validate data on import
- Implement proper error boundaries
- Avoid exposing sensitive information

## Browser Compatibility
- Test in modern browsers
- Use appropriate polyfills if needed
- Implement fallbacks for unsupported features
- Ensure responsive design works across devices

## Documentation
- Update README.md for major features
- Document complex algorithms and logic
- Include usage examples for custom hooks
- Maintain inline comments for complex code
