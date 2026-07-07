import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

// Helper para detectar si estamos en el cliente
const isClient = typeof window !== "undefined";

const ThemeContext = createContext<
  { theme: Theme; toggleTheme: () => void } | null
>(null);

const COOKIE_NAME = "theme";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 año

function getCookie(name: string): string | undefined {
  if (!isClient) return undefined;
  const match = document.cookie.match(
    new RegExp(
      "(?:^|; )" + name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1") + "=([^;]*)",
    ),
  );
  return match ? decodeURIComponent(match[1]) : undefined;
}

function setCookie(name: string, value: string, maxAge: number) {
  if (isClient) {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}`;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Siempre empezar con "light" para SSR consistente
  const [theme, setTheme] = useState<Theme>("light");
  const initialized = useRef(false);

  // Sincronizar con cookie después del mount
  useEffect(() => {
    const saved = getCookie(COOKIE_NAME) as Theme | undefined;
    if (saved && saved !== theme) {
      setTheme(saved);
    }
  }, []);

  useEffect(() => {
    if (!isClient) return;
    
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    if (initialized.current) {
      setCookie(COOKIE_NAME, theme, COOKIE_MAX_AGE);
    }
    initialized.current = true;
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

