/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#1E1E1E", // Deep Charcoal
                surface: "#2C2C2C",    // Lighter Grey for cards
                primary: "#FFFFFF",    // White accent
                secondary: "#A1A1AA",  // Muted Grey text
                danger: "#EF4444",
                success: "#10B981",    // Emerald
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
