import { useEffect, useRef, useState, memo, useCallback } from 'react';
import { useCart } from '../context/CartContext';
import { formatPrice, getPokemonPrice, formatPriceChange } from '../utils/pricing';
import '../styles/components/PokemonCard.css';

function PokemonCard({ pokemon, onLoreClick, marketData }) {
  const { id, name, image, types } = pokemon;
  const cardRef = useRef(null);
  const { addToCart, isInCart, getCartItemQuantity } = useCart();
  const [showAddAnimation, setShowAddAnimation] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Ensure pokemon has a price (without mutating the original object)
  const basePrice = pokemon.price || getPokemonPrice(pokemon);

  // Get current market price if available
  const currentPrice = marketData?.[id]?.currentPrice || basePrice;
  const priceChange = marketData?.[id]?.priceChange || 0;
  const priceChangePercent = marketData?.[id]?.priceChangePercent || 0;
  const trend = marketData?.[id]?.trend || 'neutral';

  const getTypeIcon = useCallback((type) => {
    const icons = {
      normal: '⚪',
      fire: '🔥',
      water: '💧',
      electric: '⚡',
      grass: '🌿',
      ice: '❄️',
      fighting: '👊',
      poison: '☠️',
      ground: '🌍',
      flying: '🕊️',
      psychic: '🔮',
      bug: '🐛',
      rock: '🪨',
      ghost: '👻',
      dragon: '🐉',
      dark: '🌑',
      steel: '⚙️',
      fairy: '✨'
    };
    return icons[type] || '⚪';
  }, []);

  const primaryType = types[0];

  // Set the type class on card mount
  useEffect(() => {
    if (cardRef.current) {
      cardRef.current.className = `pokemon-card type-${primaryType}`;
    }
  }, [primaryType]);

  // Lazy load image
  useEffect(() => {
    const img = new Image();
    img.src = image;
    img.onload = () => {
      setImageLoaded(true);
    };
  }, [image]);

  const handleAddToCart = useCallback((e) => {
    e.stopPropagation();
    addToCart({ ...pokemon, price: currentPrice });
    setShowAddAnimation(true);
    setTimeout(() => setShowAddAnimation(false), 1000);
  }, [pokemon, currentPrice, addToCart]);

  const handleCardClick = useCallback(() => {
    onLoreClick({ ...pokemon, currentPrice, priceChange, priceChangePercent, trend });
  }, [pokemon, currentPrice, priceChange, priceChangePercent, trend, onLoreClick]);

  const cartQuantity = getCartItemQuantity(id);

  const getTrendIcon = useCallback(() => {
    switch (trend) {
      case 'up': return '▲';
      case 'down': return '▼';
      default: return '●';
    }
  }, [trend]);

  const getTrendColor = useCallback(() => {
    switch (trend) {
      case 'up': return '#4ade80';
      case 'down': return '#f87171';
      default: return '#f59e0b';
    }
  }, [trend]);

  return (
    <div 
      ref={cardRef} 
      className="pokemon-card"
      onClick={handleCardClick}
    >
      <div className="pokemon-card-header">
        <div className="pokemon-image-container">
          {imageLoaded ? (
            <img 
              src={image} 
              alt={name} 
              className="pokemon-image"
              loading="lazy"
            />
          ) : (
            <div className="pokemon-image-skeleton"></div>
          )}
        </div>
        <div className="pokemon-id-badge">
          #{id.toString().padStart(3, '0')}
        </div>
        <div className="pokemon-price-badge">
          {formatPrice(currentPrice)}
        </div>
        {marketData?.[id] && (
          <div className="pokemon-trend-badge" style={{ color: getTrendColor() }}>
            <span className="trend-icon">{getTrendIcon()}</span>
            <span className="trend-change">{formatPriceChange(priceChangePercent)}</span>
          </div>
        )}
      </div>
      
      <div className="pokemon-card-body">
        <h3 className="pokemon-name">{name}</h3>

        <div className="pokemon-types">
          {types.map((type) => (
            <span 
              key={type}
              className={`type-badge type-badge-${type}`}
            >
              <span>{getTypeIcon(type)}</span>
              <span>{type}</span>
            </span>
          ))}
        </div>

        <div className="pokemon-card-actions">
          <button 
            className={`pokemon-lore-button ${showAddAnimation ? 'pokemon-lore-button-animate' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick();
            }}
          >
            📖 View Details
          </button>
          <button 
            className={`pokemon-cart-button ${isInCart(id) ? 'pokemon-cart-button-in-cart' : ''}`}
            onClick={handleAddToCart}
          >
            {isInCart(id) ? `🛒 ${cartQuantity}` : '🛒 Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(PokemonCard, (prevProps, nextProps) => {
  return (
    prevProps.pokemon.id === nextProps.pokemon.id &&
    prevProps.marketData?.[prevProps.pokemon.id]?.currentPrice === nextProps.marketData?.[nextProps.pokemon.id]?.currentPrice &&
    prevProps.marketData?.[prevProps.pokemon.id]?.trend === nextProps.marketData?.[nextProps.pokemon.id]?.trend
  );
});
