import '@testing-library/jest-dom'

const mockStorageData: Record<string, string> = {};

Object.defineProperties(Storage.prototype, {
  getItem: {
    value: (key: string) => mockStorageData[key] ?? null,
    writable: true,
    configurable: true,
  },
  setItem: {
    value: (key: string, value: string) => {
      mockStorageData[key] = value;
    },
    writable: true,
    configurable: true,
  },
  removeItem: {
    value: (key: string) => {
      delete mockStorageData[key];
    },
    writable: true,
    configurable: true,
  },
  clear: {
    value: () => {
      Object.keys(mockStorageData).forEach((key) => {
        delete mockStorageData[key];
      });
    },
    writable: true,
    configurable: true,
  },
  key: {
    value: (index: number) => {
      const keys = Object.keys(mockStorageData);
      return keys[index] ?? null;
    },
    writable: true,
    configurable: true,
  },
  length: {
    get: () => Object.keys(mockStorageData).length,
    configurable: true,
  },
});

globalThis.localStorage = Object.create(Storage.prototype) as Storage;
