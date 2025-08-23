(function() {
    'use strict';

    const STORAGE_KEY = 'theme-preference';
    const THEME_ATTRIBUTE = 'data-theme';
    const DARK_THEME = 'dark';
    const LIGHT_THEME = 'light';

    const themeToggle = document.getElementById('theme-toggle');
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');

    function getSystemThemePreference() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return DARK_THEME;
        }
        return LIGHT_THEME;
    }

    function getStoredThemePreference() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored === DARK_THEME || stored === LIGHT_THEME) {
                return stored;
            }
        } catch (error) {
            console.warn('Could not access localStorage:', error);
        }
        return null;
    }

    function setThemePreference(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (error) {
            console.warn('Could not save theme preference:', error);
        }
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
        
        if (metaThemeColor) {
            metaThemeColor.content = theme === DARK_THEME ? '#0f172a' : '#ffffff';
        }

        themeToggle.setAttribute('aria-pressed', theme === DARK_THEME);
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute(THEME_ATTRIBUTE);
        const newTheme = currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME;
        
        applyTheme(newTheme);
        setThemePreference(newTheme);
    }

    function initializeTheme() {
        const storedTheme = getStoredThemePreference();
        const theme = storedTheme || getSystemThemePreference();
        
        applyTheme(theme);
    }

    themeToggle.addEventListener('click', toggleTheme);

    if (window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        mediaQuery.addEventListener('change', function(event) {
            if (!getStoredThemePreference()) {
                const newTheme = event.matches ? DARK_THEME : LIGHT_THEME;
                applyTheme(newTheme);
            }
        });
    }

    initializeTheme();

    document.addEventListener('visibilitychange', function() {
        if (!document.hidden) {
            const storedTheme = getStoredThemePreference();
            if (storedTheme) {
                const currentTheme = document.documentElement.getAttribute(THEME_ATTRIBUTE);
                if (storedTheme !== currentTheme) {
                    applyTheme(storedTheme);
                }
            }
        }
    });

    const mainButton = document.getElementById('main-button');
    let clickCount = 0;
    let clickTimeout;

    mainButton.addEventListener('click', function(event) {
        clickCount++;
        
        const ripple = document.createElement('span');
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
        ripple.style.pointerEvents = 'none';
        ripple.style.animation = 'ripple 0.6s ease-out';
        
        const rect = mainButton.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        
        mainButton.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
        
        clearTimeout(clickTimeout);
        clickTimeout = setTimeout(() => {
            if (clickCount >= 5) {
                mainButton.textContent = `Button (${clickCount} clicks!)`;
                setTimeout(() => {
                    mainButton.textContent = 'Button';
                    clickCount = 0;
                }, 2000);
            }
            clickCount = 0;
        }, 500);
    });

    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

})();