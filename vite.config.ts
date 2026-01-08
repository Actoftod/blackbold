import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// SECURITY: API keys should NEVER be exposed to the client-side.
// The proper solution is to create a backend API endpoint that securely
// handles Gemini API calls, and have the frontend call that endpoint instead.
export default defineConfig(() => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      // Removed insecure API key injection - keys should be kept server-side only
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
