import { useState, memo } from 'react';
import ThemeToggle from './ThemeToggle';
import '../styles/components/Navbar.css';

function Navbar({ cartCount, onCartClick, currentRegion, onRegionChange }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const regions = [
    { id: 'all', name: 'All Regions' },
    { id: 'kanto', name: 'Kanto (Gen 1)' },
    { id: 'johto', name: 'Johto (Gen 2)' },
    { id: 'hoenn', name: 'Hoenn (Gen 3)' },
    { id: 'sinnoh', name: 'Sinnoh (Gen 4)' },
    { id: 'unova', name: 'Unova (Gen 5)' },
    { id: 'kalos', name: 'Kalos (Gen 6)' },
    { id: 'alola', name: 'Alola (Gen 7)' },
    { id: 'galar', name: 'Galar (Gen 8)' },
    { id: 'paldea', name: 'Paldea (Gen 9)' }
  ];

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleThemeToggle = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <span className="navbar-logo">🎮</span>
          <span className="navbar-title">POKÉDEX</span>
        </div>

        <div className={`navbar-menu ${isMobileMenuOpen ? 'navbar-menu-open' : ''}`}>
          <div className="navbar-section">
            <span className="navbar-section-title">Regions</span>
            <div className="region-selector">
              {regions.map((region) => (
                <button
                  key={region.id}
                  className={`region-button ${currentRegion === region.id ? 'region-button-active' : ''}`}
                  onClick={() => {
                    onRegionChange(region.id);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  {region.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="navbar-actions">
          <button 
            className="cart-button"
            onClick={onCartClick}
            aria-label={`Shopping cart with ${cartCount} items`}
          >
            <span className="cart-icon">🛒</span>
            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </button>
          <ThemeToggle toggleTheme={handleThemeToggle} />
          <button 
            className="mobile-menu-button"
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            <span className={`hamburger ${isMobileMenuOpen ? 'hamburger-open' : ''}`}>
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}

export default memo(Navbar);