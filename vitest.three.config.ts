import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['tests/dist/three-hub.test.ts'], environment: 'node' } });
