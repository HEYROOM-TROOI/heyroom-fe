import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'heyroom-primary': '#3b82f6',
        'heyroom-success': '#10b981',
        'heyroom-warning': '#f59e0b',
        'heyroom-danger': '#ef4444',
      },
    },
  },
  plugins: [],
};

export default config;
