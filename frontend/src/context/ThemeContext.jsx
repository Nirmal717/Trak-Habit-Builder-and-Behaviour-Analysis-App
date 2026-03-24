import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    const [isBright, setIsBright] = useState(() => {
        const saved = localStorage.getItem('brightMode');
        return saved === 'true';
    });

    useEffect(() => {
        if (isBright) {
            document.documentElement.classList.add('bright-mode');
        } else {
            document.documentElement.classList.remove('bright-mode');
        }
        localStorage.setItem('brightMode', isBright);
    }, [isBright]);

    const toggleTheme = () => setIsBright(!isBright);

    return (
        <ThemeContext.Provider value={{ isBright, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => useContext(ThemeContext);
