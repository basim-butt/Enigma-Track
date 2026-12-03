import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  // Share the root .env file (EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY)
  envDir: path.resolve(__dirname, '..'),
  envPrefix: ['VITE_', 'EXPO_PUBLIC_'],
});
