import React from 'react';
import { useAuth } from '../context/AuthContext';
import { themes, ThemeName } from '../themes';
import { PaintBrushIcon } from '@heroicons/react/24/solid';

const ThemeSelector: React.FC = () => {
  const { theme, setTheme } = useAuth();
  const themeNames = Object.keys(themes) as ThemeName[];

  return (
    <div className="p-2 border-t border-[var(--border-color)]">
        <label htmlFor="theme-selector" className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
            <PaintBrushIcon className="h-5 w-5" />
            Theme
        </label>
        <select
            id="theme-selector"
            value={theme}
            onChange={(e) => setTheme(e.target.value as ThemeName)}
            className="mt-1 block w-full p-2 border-none rounded-md bg-[var(--bg-tertiary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)]"
        >
            {themeNames.map(name => (
                <option key={name} value={name}>
                    {name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </option>
            ))}
        </select>
    </div>
  );
};

export default ThemeSelector;