/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#08090A',
        coal: '#0D0F12',
        panel: '#13161B',
        panel2: '#191D24',
        panel3: '#20252D',
        line: '#272D36',
        muted: '#939CAB',
        dim: '#6B7484',
        brand: { DEFAULT: '#FF6B00', 400: '#FF8A33', 600: '#E25E00' },
        ok: '#2FBF71',
        warn: '#F5B83D',
        bad: '#EF5350',
        info: '#4A9EFF',
      },
      fontFamily: {
        sans: ['Cairo', 'IBM Plex Sans Arabic', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.03) inset, 0 12px 32px -18px rgba(0,0,0,0.9)',
        glow: '0 0 0 1px rgba(255,107,0,0.35), 0 8px 30px -12px rgba(255,107,0,0.45)',
      },
      borderRadius: { xl2: '18px' },
    },
  },
  plugins: [],
}
