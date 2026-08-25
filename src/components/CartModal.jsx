import { memo } from 'react';
import { useCart } from '../context/CartContext';
import { formatPrice, formatPriceChange } from '../utils/pricing';
import '../styles/components/CartModal.css';

function CartModal() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartItemPrice, marketData } = useCart();

  if (!isCartOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      setIsCartOpen(false);
    }
  };

  const getPriceChangeInfo = (itemId) => {
    const marketItem = marketData[itemId];
    if (!marketItem) return { change: 0, changePercent: 0, trend: 'neutral' };
    
    return {
      change: marketItem.priceChange,
      changePercent: marketItem.priceChangePercent,
      trend: marketItem.trend
    };
  };

  return (
    <div className="cart-overlay" onClick={handleOverlayClick}>
      <div className="cart-modal">
        <div className="cart-header">
          <h2 className="cart-title">Shopping Cart</h2>
          <button 
            className="cart-close-button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>

        <div className="cart-content">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <span className="cart-empty-icon">🛒</span>
              <p className="cart-empty-text">Your cart is empty</p>
              <button 
                className="cart-continue-button"
                onClick={() => setIsCartOpen(false)}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item) => {
                  const currentPrice = getCartItemPrice(item.id);
                  const priceInfo = getPriceChangeInfo(item.id);
                  
                  return (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-image">
                        <img src={item.image} alt={item.name} loading="lazy" />
                        <span className="cart-item-id">#{item.id.toString().padStart(3, '0')}</span>
                      </div>
                      
                      <div className="cart-item-details">
                        <h3 className="cart-item-name">{item.name}</h3>
                        <div className="cart-item-types">
                          {item.types.map(type => (
                            <span key={type} className={`cart-item-type cart-item-type-${type}`}>
                              {type}
                            </span>
                          ))}
                        </div>
                        <div className="cart-item-price-info">
                          <p className="cart-item-price">{formatPrice(currentPrice)}</p>
                          {priceInfo.trend !== 'neutral' && (
                            <span className={`cart-item-change ${priceInfo.trend === 'up' ? 'cart-change-up' : 'cart-change-down'}`}>
                              {formatPriceChange(priceInfo.changePercent)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="cart-item-actions">
                        <div className="quantity-controls">
                          <button 
                            className="quantity-button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="quantity-value">{item.quantity}</span>
                          <button 
                            className="quantity-button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button 
                          className="remove-button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label="Remove item"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="cart-footer">
                <div className="cart-summary">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>{formatPrice(getCartTotal())}</span>
                  </div>
                  <div className="summary-row summary-row-total">
                    <span>Total</span>
                    <span className="total-price">{formatPrice(getCartTotal())}</span>
                  </div>
                </div>

                <div className="cart-actions">
                  <button 
                    className="checkout-button"
                    onClick={() => {
                      alert('Checkout functionality coming soon!');
                      setIsCartOpen(false);
                    }}
                  >
                    Proceed to Checkout
                  </button>
                  <button 
                    className="clear-cart-button"
                    onClick={() => {
                      if (window.confirm('Are you sure you want to clear your cart?')) {
                        clearCart();
                      }
                    }}
                  >
                    Clear Cart
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(CartModal);