module.exports = {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            fontFamily: {
                display: ['"Space Grotesk"', 'sans-serif'],
                mono: ['"IBM Plex Mono"', 'monospace'],
            },
            colors: {
                ink: {
                    50: '#f6f7f8',
                    100: '#e3e7eb',
                    200: '#c6ced8',
                    300: '#a4b0bf',
                    400: '#7b8aa1',
                    500: '#5b6b85',
                    600: '#42506a',
                    700: '#2f3a52',
                    800: '#1d263a',
                    900: '#0f1628',
                },
                accent: {
                    500: '#e87f45',
                    600: '#d66c33',
                },
                mint: {
                    100: '#e5f3ec',
                    300: '#b7ddce',
                    500: '#7cb9a2',
                },
            },
            boxShadow: {
                soft: '0 20px 50px -30px rgba(15, 22, 40, 0.35)',
            },
            backgroundImage: {
                'grid-fade':
                    'linear-gradient(rgba(15,22,40,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(15,22,40,0.08) 1px, transparent 1px)',
            },
        },
    },
    plugins: [],
};
