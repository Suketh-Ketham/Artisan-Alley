import React, { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight } from 'lucide-react';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/auth?redirect=cart');
    }
  }, [user, navigate]);

  const handleCheckoutRedirect = () => {
    if (!user) {
      navigate('/auth?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen text-left">
      
      <h1 class="text-3xl font-extrabold text-craft-950 mb-8">Your Collector Bag</h1>

      {cartItems.length > 0 ? (
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Cart Items List (8 Columns) */}
          <div class="lg:col-span-8 flex flex-col gap-4">
            {cartItems.map((item) => (
              <div
                key={item._id}
                class="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4 justify-between border border-craft-100/60 shadow-sm"
              >
                {/* Product Detail Thumbnail */}
                <div class="flex items-center gap-4 self-start sm:self-center">
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    class="w-20 h-20 rounded-xl object-cover border border-craft-200"
                  />
                  <div class="text-left">
                    <span class="text-[10px] font-bold text-terracotta-600 bg-terracotta-50 px-2.5 py-0.5 rounded-full border border-terracotta-100">{item.category}</span>
                    <h3 class="text-base font-bold text-craft-900 mt-1 hover:text-terracotta-700 transition-colors">
                      <Link to={`/product/${item._id}`}>{item.title}</Link>
                    </h3>
                    <p class="text-xs text-craft-400 font-medium">By {item.artisan?.name || 'Artisan'}</p>
                  </div>
                </div>

                {/* Adjusting Quantity Controls & Pricing */}
                <div class="flex items-center justify-between sm:justify-end gap-8 w-full sm:w-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-craft-100">
                  
                  {/* Quantity controls */}
                  <div class="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      class="w-8 h-8 rounded-lg bg-craft-50 hover:bg-craft-100 flex items-center justify-center border text-craft-600 cursor-pointer"
                    >
                      <Minus class="w-3.5 h-3.5" />
                    </button>
                    <span class="text-sm font-bold text-craft-800 w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      class="w-8 h-8 rounded-lg bg-craft-50 hover:bg-craft-100 flex items-center justify-center border text-craft-600 cursor-pointer disabled:opacity-40"
                    >
                      <Plus class="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Price */}
                  <div class="text-right">
                    <p class="text-sm font-bold text-craft-400">₹{item.price.toFixed(2)} each</p>
                    <p class="text-base font-black text-craft-900 mt-0.5">₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item._id)}
                    class="p-2 text-craft-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer border border-transparent hover:border-red-100"
                    title="Remove item"
                  >
                    <Trash2 class="w-5 h-5" />
                  </button>

                </div>

              </div>
            ))}
          </div>

          {/* Cart totals Summary (4 Columns) */}
          <div class="lg:col-span-4 self-start">
            <div class="glass-panel rounded-3xl p-6 border border-craft-200/50 text-left">
              <h3 class="text-lg font-bold text-craft-900 mb-4 pb-2 border-b border-craft-100">Collector Summary</h3>
              
              <div class="flex flex-col gap-3 pb-4 border-b border-craft-100">
                <div class="flex justify-between text-sm text-craft-500 font-light">
                  <span>Subtotal Items</span>
                  <span class="font-bold text-craft-850">
                    {cartItems.reduce((acc, i) => acc + i.quantity, 0)} units
                  </span>
                </div>
                <div class="flex justify-between text-sm text-craft-500 font-light">
                  <span>Shipping Studio Fee</span>
                  <span class="text-green-600 font-bold">Complimentary</span>
                </div>
                <div class="flex justify-between text-sm text-craft-500 font-light">
                  <span>Authenticity Certificate</span>
                  <span class="text-green-600 font-bold">Included</span>
                </div>
              </div>

              <div class="flex justify-between items-center py-4 text-craft-950 font-bold mb-4">
                <span class="text-base">Order Total</span>
                <span class="text-2xl font-black">₹{getCartTotal().toFixed(2)}</span>
              </div>

              <button
                onClick={handleCheckoutRedirect}
                class="btn-primary w-full justify-center font-bold"
              >
                Proceed to Checkout
                <ArrowRight class="w-5 h-5" />
              </button>

              <p class="text-[10px] text-craft-400 text-center leading-normal mt-4">
                We support secure Pay on Delivery (Cash/UPI). 90% of your total payment is routed directly to the independent artisans.
              </p>
            </div>
          </div>

        </div>
      ) : (
        <div class="glass-panel rounded-3xl p-16 text-center max-w-xl mx-auto mt-10">
          <ShoppingBag class="w-16 h-16 text-craft-300 mx-auto mb-4 animate-float" />
          <h3 class="text-xl font-bold text-craft-800">Your Collector Bag is Empty</h3>
          <p class="text-sm text-craft-400 font-light mt-2 max-w-xs mx-auto">
            You haven't added any handcrafted masterpieces to your collection yet. Start exploring now!
          </p>
          <Link to="/shop" class="btn-primary mt-6 inline-flex">
            Discover Studio Creations
          </Link>
        </div>
      )}

    </div>
  );
};

export default Cart;
