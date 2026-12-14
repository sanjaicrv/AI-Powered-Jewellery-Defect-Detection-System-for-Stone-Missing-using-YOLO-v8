import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';

/**
 * GlobalSearchBar — Premium enterprise command search.
 *
 * Used identically across every protected page via Topbar.
 * Fixes the placeholder/Ctrl+K overlap by using absolute positioning for
 * the icon and badge, and setting explicit padding-left / padding-right on
 * the <input> so typed text and placeholder can never reach either element.
 *
 * Keyboard shortcut: Ctrl+K / Cmd+K focuses the input.
 */
export const SearchBar: React.FC = () => {
  const [focused, setFocused] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // ── Ctrl+K / Cmd+K shortcut ─────────────────────────────────────────────
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      inputRef.current?.focus();
    }
    if (e.key === 'Escape' && focused) {
      inputRef.current?.blur();
    }
  }, [focused]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        // Responsive width via CSS custom logic (inline style handles defaults;
        // media queries are handled via className below for Tailwind-free approach)
        width: '100%',
        maxWidth: 360,
        minWidth: 0,
        height: 48,
        borderRadius: 16,
        backgroundColor: focused ? '#FFFFFF' : '#F8FAFC',
        border: `1px solid ${focused ? '#4F46E5' : 'rgb(229 231 235)'}`,
        boxShadow: focused
          ? '0 0 0 3px rgba(79,70,229,0.10), 0 4px 20px rgba(15,23,42,0.06)'
          : '0 1px 4px rgba(15,23,42,0.04)',
        transition: 'border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        flexShrink: 0,
      }}
      className="search-bar-wrapper"
    >
      {/* ── Search Icon ──────────────────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 1,
          transition: 'color 0.18s ease',
          color: focused ? '#4F46E5' : 'rgb(148 163 184)',
        }}
      >
        <Search size={17} strokeWidth={2} />
      </div>

      {/* ── Text Input ───────────────────────────────────────────────────── */}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search inspections, reports, history, scans..."
        aria-label="Global search"
        style={{
          // Critical: left padding clears the icon, right padding clears the badge
          paddingLeft: 46,
          paddingRight: 90,
          height: '100%',
          width: '100%',
          border: 'none',
          outline: 'none',
          background: 'transparent',
          fontSize: 14,
          fontWeight: 400,
          fontFamily: 'inherit',
          color: '#0F172A',
          letterSpacing: '-0.006em',
          caretColor: '#4F46E5',
          // Prevent any layout shift
          boxSizing: 'border-box',
        }}
      />

      {/* ── Ctrl+K Badge — hidden on mobile (< 640px) ───────────────────── */}
      <div
        className="search-kbd-badge"
        style={{
          position: 'absolute',
          right: 10,
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          height: 26,
          padding: '0 8px',
          backgroundColor: focused ? 'rgb(238 242 255)' : 'rgb(248 250 252)',
          border: `1px solid ${focused ? 'rgb(199 210 254)' : 'rgb(226 232 240)'}`,
          borderRadius: 8,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.04em',
          color: focused ? '#4F46E5' : 'rgb(100 116 139)',
          whiteSpace: 'nowrap',
          userSelect: 'none',
          pointerEvents: 'none',
          transition: 'all 0.18s ease',
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: 10, fontWeight: 600 }}>⌘</span>
        <span>K</span>
      </div>

      {/* Inline responsive styles — no Tailwind needed */}
      <style>{`
        /* Desktop: 360px */
        .search-bar-wrapper {
          max-width: 360px;
        }

        /* Laptop: 320px */
        @media (max-width: 1280px) {
          .search-bar-wrapper {
            max-width: 320px;
          }
        }

        /* Tablet: 280px */
        @media (max-width: 1024px) {
          .search-bar-wrapper {
            max-width: 280px;
          }
        }

        /* Mobile: full width, hide badge */
        @media (max-width: 640px) {
          .search-bar-wrapper {
            max-width: 100%;
          }
          .search-kbd-badge {
            display: none !important;
          }
        }

        /* Placeholder styling */
        .search-bar-wrapper input::placeholder {
          color: rgb(148 163 184);
          font-weight: 400;
          opacity: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Remove browser default focus ring — we handle it via border */
        .search-bar-wrapper input:focus {
          outline: none;
          box-shadow: none;
        }

        /* Hover border (only when not focused) */
        .search-bar-wrapper:hover:not(:focus-within) {
          border-color: rgb(203 213 225) !important;
          box-shadow: 0 2px 8px rgba(15,23,42,0.06) !important;
        }
      `}</style>
    </div>
  );
};

export default SearchBar;
