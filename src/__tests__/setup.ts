import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';

// Extend Vitest's expect
expect.extend(matchers);

// Clean up after each test
afterEach(() => {
  cleanup();
});

// Mock IndexedDB for tests
const indexedDB = {
  open: () => ({
    result: {
      createObjectStore: () => ({}),
      transaction: () => ({
        objectStore: () => ({
          add: () => Promise.resolve(),
          get: () => Promise.resolve(undefined),
          getAll: () => Promise.resolve([]),
          put: () => Promise.resolve(),
          delete: () => Promise.resolve(),
          clear: () => Promise.resolve(),
        })
      })
    },
    onsuccess: null,
    onerror: null,
  })
};

// Mock window.indexedDB
Object.defineProperty(window, 'indexedDB', {
  value: indexedDB,
  writable: true,
});
