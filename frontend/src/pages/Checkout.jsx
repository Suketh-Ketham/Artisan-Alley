import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext, apiClient } from '../context/AuthContext';
import { ShieldCheck, Sparkles, CheckCircle, ArrowLeft, Loader2, Truck, Calendar, ShoppingBag } from 'lucide-react';

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Redirect if cart is empty or not logged in
  useEffect(() => {
    if (!user) {
      navigate('/auth?redirect=checkout');
    } else if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [user, cartItems, navigate]);

  // Shipping Form State
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country] = useState('India');

  // Shipping Field Errors State
  const [addressError, setAddressError] = useState('');
  const [cityError, setCityError] = useState('');
  const [postalCodeError, setPostalCodeError] = useState('');

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setCheckoutError('');
    setAddressError('');
    setCityError('');
    setPostalCodeError('');

    let valid = true;

    // 1. Street Address Validation
    if (!address.trim()) {
      setAddressError('Street address is required.');
      valid = false;
    } else if (address.trim().length < 5) {
      setAddressError('Street address must be at least 5 characters.');
      valid = false;
    }

    // 2. City Validation
    if (!city.trim()) {
      setCityError('City is required.');
      valid = false;
    } else if (!/^[A-Za-z\s]+$/.test(city.trim())) {
      setCityError('City must contain letters and spaces only.');
      valid = false;
    }

    // 3. PIN Code (postalCode) Validation
    const pin = postalCode.trim();
    if (!pin) {
      setPostalCodeError('PIN Code is required.');
      valid = false;
    } else if (!/^\d+$/.test(pin)) {
      setPostalCodeError('PIN Code must contain numbers only.');
      valid = false;
    } else if (pin.length !== 6) {
      setPostalCodeError('PIN Code must be exactly 6 digits.');
      valid = false;
    } else if (/^0/.test(pin)) {
      setPostalCodeError('PIN Code cannot start with 0 in India.');
      valid = false;
    }

    if (!valid) {
      setCheckoutError('Please resolve all validation errors in the shipping form.');
      return;
    }

    try {
      setCheckoutLoading(true);

      // Map cart items to Mongoose schemas structure
      const orderItems = cartItems.map(item => ({
        product: item._id,
        title: item.title,
        quantity: item.quantity,
        price: item.price,
        image: item.images[0],
        artisan: item.artisan._id || item.artisan // Handle populated or raw ID
      }));

      const res = await apiClient.post('/orders', {
        orderItems,
        shippingAddress: {
          address: address.trim(),
          city: city.trim(),
          postalCode: pin,
          country
        },
        paymentMethod: 'Pay on Delivery',
        totalAmount: getCartTotal()
      });

      if (res.data.success) {
        clearCart(); // Wipes local context cart items
        navigate(`/dashboard/customer?orderSuccess=true&orderId=${res.data.data._id}`);
      }

    } catch (err) {
      setCheckoutError(err.response?.data?.message || 'Checkout failed. Please try again.');
    } finally {
      setCheckoutLoading(false);
    }
  };



  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen text-left">
      
      <Link to="/cart" class="inline-flex items-center gap-1 text-sm font-bold text-craft-500 hover:text-craft-800 transition-colors mb-8">
        &larr; Return to Bag
      </Link>

      <h1 class="text-3xl font-extrabold text-craft-950 mb-8">Secure Checkout</h1>

      {checkoutError && (
        <div class="p-4 bg-red-50 border border-red-200 text-red-700 text-sm font-bold rounded-2xl mb-8 max-w-4xl">
          {checkoutError}
        </div>
      )}

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Left Column: Form Details (8 Columns) */}
        <form onSubmit={handleCheckoutSubmit} class="lg:col-span-8 flex flex-col gap-8">
          
          {/* Section 1: Shipping Address */}
          <div class="glass-panel rounded-3xl p-6 border border-craft-200/50 flex flex-col gap-5 text-left">
            <h3 class="text-lg font-bold text-craft-950 flex items-center gap-2 pb-2 border-b border-craft-100">
              <span class="w-7 h-7 rounded-lg bg-terracotta-100 text-terracotta-700 text-xs font-black flex items-center justify-center">1</span>
              Collector Delivery Address
            </h3>

            <div class="flex flex-col gap-2">
              <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Street Address</label>
              <input
                type="text"
                placeholder="123 Studio Way, Apt 4"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                class={`glass-input w-full bg-white border ${addressError ? 'border-red-500 ring-1 ring-red-200' : 'border-craft-200'}`}
              />
              {addressError && <span class="text-xs font-bold text-red-650 mt-0.5 ml-1">{addressError}</span>}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="flex flex-col gap-2">
                <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">City / Town</label>
                <input
                  type="text"
                  placeholder="Mumbai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  class={`glass-input w-full bg-white border ${cityError ? 'border-red-500 ring-1 ring-red-200' : 'border-craft-200'}`}
                />
                {cityError && <span class="text-xs font-bold text-red-650 mt-0.5 ml-1">{cityError}</span>}
              </div>

              <div class="flex flex-col gap-2">
                <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">PIN Code (6 Digits)</label>
                <input
                  type="text"
                  placeholder="400001"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  class={`glass-input w-full bg-white border ${postalCodeError ? 'border-red-500 ring-1 ring-red-200' : 'border-craft-200'}`}
                />
                {postalCodeError && <span class="text-xs font-bold text-red-650 mt-0.5 ml-1">{postalCodeError}</span>}
              </div>

              <div class="flex flex-col gap-2">
                <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Country</label>
                <input
                  type="text"
                  disabled
                  value="India"
                  class="glass-input w-full bg-craft-100 border border-craft-200 text-craft-500 font-bold cursor-not-allowed select-none opacity-80"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Pay on Delivery Option */}
          <div class="glass-panel rounded-3xl p-6 border border-craft-200/50 flex flex-col gap-5 text-left bg-amber-50/10">
            <h3 class="text-lg font-bold text-craft-950 flex items-center gap-2 pb-2 border-b border-craft-100">
              <span class="w-7 h-7 rounded-lg bg-terracotta-100 text-terracotta-700 text-xs font-black flex items-center justify-center">2</span>
              Payment method
            </h3>
            
            <div class="p-4 bg-white border border-craft-200 rounded-2xl flex items-start gap-4 shadow-sm">
              <div class="p-3 bg-terracotta-50 text-terracotta-600 rounded-xl">
                <ShieldCheck class="w-6 h-6" />
              </div>
              <div class="text-left">
                <h4 class="text-sm font-bold text-craft-900">Pay on Delivery (Cash / UPI)</h4>
                <p class="text-xs text-craft-500 font-light mt-1.5 leading-relaxed">
                  No advance payment is needed! You can pay comfortably using cash or any UPI app (GPay, PhonePe, Paytm) once the artisan masterpiece is hand-delivered to your address.
                </p>
              </div>
            </div>
            
            <p class="text-[10px] text-craft-400 mt-1 leading-normal">
              🚨 Artisan Alley is exclusively available for delivery within India. All orders include complementary authenticity certifications and insured delivery.
            </p>
          </div>

          <button
            type="submit"
            disabled={checkoutLoading}
            class="btn-primary w-full py-4 rounded-2xl justify-center font-bold text-lg disabled:opacity-50"
          >
            {checkoutLoading ? (
              <>
                <Loader2 class="w-5 h-5 animate-spin" />
                Securing Your Order...
              </>
            ) : (
              <>
                Confirm Order (Pay on Delivery) - ₹{getCartTotal().toFixed(2)}
              </>
            )}
          </button>

        </form>

        {/* Right Column: Checkout Items Review (4 Columns) */}
        <aside class="lg:col-span-4 self-start lg:sticky lg:top-24 z-10">
          <div class="glass-panel rounded-3xl p-6 border border-craft-200/50 text-left flex flex-col gap-4">
            <h3 class="text-base font-bold text-craft-900 pb-2 border-b border-craft-100">Review Collector Bag</h3>
            
            <div class="flex flex-col gap-4 max-h-72 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item._id} class="flex items-center gap-3 justify-between">
                  <div class="flex items-center gap-3">
                    <img src={item.images[0]} class="w-12 h-12 rounded-lg object-cover border" />
                    <div class="text-left max-w-[150px]">
                      <h4 class="text-xs font-bold text-craft-800 truncate">{item.title}</h4>
                      <p class="text-[10px] text-craft-400 font-medium">Qty: {item.quantity} x ₹{item.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <span class="text-sm font-extrabold text-craft-900">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div class="border-t border-craft-100 pt-4 flex flex-col gap-2 text-sm text-craft-500 font-light">
              <div class="flex justify-between">
                <span>Vase / Ceramics Total</span>
                <span class="font-bold text-craft-800">₹{getCartTotal().toFixed(2)}</span>
              </div>
              <div class="flex justify-between">
                <span>Fulfillment & Delivery</span>
                <span class="text-green-600 font-bold">Complimentary</span>
              </div>
            </div>

            <div class="border-t border-craft-100 pt-4 flex justify-between items-center text-craft-950 font-bold">
              <span class="text-base">Due Today</span>
              <span class="text-xl font-black">₹{getCartTotal().toFixed(2)}</span>
            </div>
          </div>
        </aside>

      </div>

    </div>
  );
};

export default Checkout;
