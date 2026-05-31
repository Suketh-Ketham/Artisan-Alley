import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext, apiClient } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { Star, ShieldCheck, Mail, SlidersHorizontal, Sparkles, MessageSquare, Trash } from 'lucide-react';
import UserInitials from '../components/UserInitials';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  // Review Form State
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Inquiry (Custom Request) Modal State
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySubject, setInquirySubject] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquiryError, setInquiryError] = useState('');
  const [inquirySuccess, setInquirySuccess] = useState('');

  const fetchProductAndReviews = async () => {
    try {
      setLoading(true);
      const prodRes = await apiClient.get(`/products/${id}`);
      if (prodRes.data.success) {
        setProduct(prodRes.data.data);
        
        // Initialize default inquiry subject
        setInquirySubject(`Custom Inquiry: ${prodRes.data.data.title}`);
      }

      const revRes = await apiClient.get(`/reviews/product/${id}`);
      if (revRes.data.success) {
        setReviews(revRes.data.data);
      }
    } catch (err) {
      console.error('[ProductDetails] Failed to load details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductAndReviews();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!user) {
      setReviewError('You must be signed in to submit a review.');
      return;
    }

    if (!userComment) {
      setReviewError('Please enter a comment.');
      return;
    }

    try {
      const res = await apiClient.post('/reviews', {
        productId: product._id,
        rating: userRating,
        comment: userComment,
      });

      if (res.data.success) {
        setReviewSuccess('Review submitted successfully!');
        setUserComment('');
        setUserRating(5);
        // Refresh product details to update average rating and load reviews list
        fetchProductAndReviews();
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review. You can only review a product once.');
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquiryError('');
    setInquirySuccess('');

    if (!inquiryMessage) {
      setInquiryError('Please enter details about your custom request.');
      return;
    }

    try {
      const res = await apiClient.post('/inquiries', {
        artisanId: product.artisan._id,
        productId: product._id,
        subject: inquirySubject,
        message: inquiryMessage,
      });

      if (res.data.success) {
        setInquirySuccess('Your custom request was sent successfully! The artisan will reply shortly.');
        setInquiryMessage('');
        setTimeout(() => {
          setInquiryOpen(false);
          setInquirySuccess('');
        }, 3000);
      }
    } catch (err) {
      setInquiryError(err.response?.data?.message || 'Failed to send custom request.');
    }
  };

  if (loading) {
    return (
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 min-h-screen text-center animate-pulse">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div class="aspect-square bg-craft-200 rounded-3xl" />
          <div class="flex flex-col gap-6 text-left">
            <div class="h-4 bg-craft-200 rounded w-1/4" />
            <div class="h-10 bg-craft-200 rounded w-3/4" />
            <div class="h-6 bg-craft-200 rounded w-1/2" />
            <div class="h-24 bg-craft-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 min-h-screen text-center">
        <h2 class="text-2xl font-bold text-craft-800">Treasure Not Found</h2>
        <p class="text-sm text-craft-400 font-light mt-2">The listing might have been removed by the artisan.</p>
        <Link to="/shop" class="btn-primary mt-6 inline-flex">Return to Shop</Link>
      </div>
    );
  }

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen text-left">
      
      {/* Back Button */}
      <Link to="/shop" class="inline-flex items-center gap-1 text-sm font-bold text-craft-500 hover:text-craft-800 transition-colors mb-8">
        &larr; Back to Catalog
      </Link>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        
        {/* Left Column: Product Image */}
        <div class="flex flex-col gap-4">
          <div class="aspect-square w-full rounded-3xl overflow-hidden bg-craft-100 shadow-md border border-craft-200/50">
            <img
              src={product.images[0]}
              alt={product.title}
              class="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Column: Product Info details */}
        <div class="flex flex-col gap-6 justify-center">
          
          {/* Customizable Indicator Badge */}
          {product.customizable && (
            <span class="bg-terracotta-50 text-terracotta-700 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-terracotta-100 self-start flex items-center gap-1.5 shadow-sm">
              <Sparkles class="w-3.5 h-3.5 text-terracotta-500 fill-terracotta-500" />
              Open to Custom Commissions
            </span>
          )}

          <div>
            <h1 class="text-3xl sm:text-4xl font-extrabold text-craft-950 leading-tight">{product.title}</h1>
            <p class="text-sm text-craft-400 font-medium mt-1">Category: {product.category}</p>
          </div>

          {/* Rating */}
          <div class="flex items-center gap-2 -mt-2">
            <div class="flex items-center gap-0.5 text-amber-400">
              <Star class="w-5 h-5 fill-amber-400" />
            </div>
            <span class="font-extrabold text-craft-800 text-lg">
              {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
            </span>
            <span class="text-sm text-craft-400 font-light">
              ({product.numReviews} artisan reviews)
            </span>
          </div>

          {/* Price */}
          <div class="text-3xl font-black text-craft-950 pb-4 border-b border-craft-100">
            ₹{product.price.toFixed(2)}
          </div>

          {/* Detailed Description */}
          <div class="flex flex-col gap-3">
            <h3 class="text-xs font-bold text-craft-500 uppercase tracking-wider">The Craft & Process</h3>
            <p class="text-base text-craft-600 font-light leading-relaxed">{product.description}</p>
          </div>

          {/* Material & Dimensions Specifications */}
          <div class="grid grid-cols-2 gap-6 bg-craft-50 p-5 rounded-2xl border border-craft-200/50">
            <div>
              <p class="text-xs text-craft-400 font-bold uppercase">Materials Used</p>
              <p class="text-sm font-semibold text-craft-800 mt-1">{product.materials.join(', ') || 'Natural organic sources'}</p>
            </div>
            <div>
              <p class="text-xs text-craft-400 font-bold uppercase">Dimensions</p>
              <p class="text-sm font-semibold text-craft-800 mt-1">{product.dimensions || 'Hand-measured variance'}</p>
            </div>
          </div>

          {/* Checkout Controls */}
          {product.stock > 0 ? (
            <div class="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-craft-100">
              
              {/* Quantity Select dropdown */}
              <div class="flex items-center gap-3">
                <span class="text-sm font-bold text-craft-500 uppercase">Quantity:</span>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  class="glass-input py-2 px-4 rounded-xl text-sm bg-white"
                >
                  {[...Array(product.stock).keys()].map((n) => (
                    <option key={n + 1} value={n + 1}>
                      {n + 1}
                    </option>
                  ))}
                </select>
              </div>

              {/* Add to Cart button */}
              <button
                onClick={handleAddToCart}
                class="btn-primary w-full sm:flex-1 text-center justify-center font-bold"
              >
                Add to Collector Bag
              </button>

              {/* Custom Request message Button */}
              {product.customizable && (
                <button
                  onClick={() => {
                    if (!user) {
                      navigate('/auth');
                    } else {
                      setInquiryOpen(true);
                    }
                  }}
                  class="btn-secondary w-full sm:w-auto font-bold py-3.5 px-6 border-craft-300"
                >
                  <MessageSquare class="w-4.5 h-4.5 text-terracotta-600" />
                  Custom Inquiry
                </button>
              )}

            </div>
          ) : (
            <div class="p-4 bg-red-50 border border-red-200 text-red-700 font-bold rounded-2xl text-center">
              Sold Out - The artisan is crafting more!
            </div>
          )}

          {/* Stock remaining notification */}
          {product.stock > 0 && product.stock <= 2 && (
            <p class="text-xs text-amber-600 font-bold animate-pulse -mt-2">
              ⚠️ Highly limited stock! Only {product.stock} available in this artisan batch.
            </p>
          )}

        </div>

      </div>

      {/* 2. Detailed Artisan Showcase Bio */}
      <section class="border-t border-craft-100 py-12 mb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-3xl p-8 border">
        <div class="lg:col-span-3 flex justify-center">
          <UserInitials name={product.artisan?.name} size="w-32 h-32" textClass="text-4xl" />
        </div>
        <div class="lg:col-span-9 flex flex-col gap-3 text-left">
          <span class="text-xs font-extrabold text-terracotta-600 uppercase tracking-widest">About The Artisan Creator</span>
          <h2 class="text-2xl font-bold text-craft-950">{product.artisan?.name}</h2>
          <p class="text-xs text-craft-400 font-bold -mt-2 uppercase tracking-wide">Studio Location: {product.artisan?.location}</p>
          <p class="text-sm text-craft-600 font-light leading-relaxed">{product.artisan?.bio || 'Dedicated to preserving age-old crafting techniques.'}</p>
          
          <div class="flex items-center gap-3 pt-3 border-t border-craft-100 mt-2">
            <span class="text-xs text-craft-500 font-medium">Craft Specialty:</span>
            <span class="text-xs font-bold text-terracotta-700 bg-terracotta-50 px-3 py-1 rounded-full border border-terracotta-100">{product.artisan?.specialty}</span>
          </div>
        </div>
      </section>

      {/* 3. Customer Reviews Section */}
      <section class="border-t border-craft-100 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left: Reviews List (8 Columns) */}
        <div class="lg:col-span-7 flex flex-col gap-6 text-left">
          <h2 class="text-2xl font-extrabold text-craft-950 mb-2">Artisan Review Logs ({reviews.length})</h2>
          
          {reviews.length > 0 ? (
            <div class="flex flex-col gap-6">
              {reviews.map((rev) => (
                <div key={rev._id} class="p-6 bg-white border border-craft-100 rounded-2xl shadow-sm flex flex-col gap-3">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                      <UserInitials name={rev.user?.name} size="w-9 h-9" textClass="text-xs" />
                      <div>
                        <p class="text-sm font-semibold text-craft-800">{rev.user?.name}</p>
                        <p class="text-[10px] text-craft-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    
                    {/* Stars */}
                    <div class="flex items-center gap-0.5 text-amber-400">
                      {[...Array(rev.rating)].map((_, index) => (
                        <Star key={index} class="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p class="text-sm text-craft-600 font-light leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <div class="glass-panel rounded-2xl p-12 text-center text-craft-400 font-light">
              This artisan piece hasn't been reviewed yet.
            </div>
          )}
        </div>

        {/* Right: Submit Review Form (5 Columns) */}
        <div class="lg:col-span-5 self-start sticky top-24">
          <div class="glass-panel rounded-3xl p-6 border border-craft-200/50 text-left">
            <h3 class="text-lg font-bold text-craft-900 mb-4 pb-2 border-b border-craft-100">Write A Review</h3>
            
            {reviewSuccess && <div class="p-3 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-xl mb-4">{reviewSuccess}</div>}
            {reviewError && <div class="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl mb-4">{reviewError}</div>}
            
            {user ? (
              user.role === 'customer' ? (
                <form onSubmit={handleReviewSubmit} class="flex flex-col gap-4">
                  <div>
                    <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Rating Score</label>
                    <select
                      value={userRating}
                      onChange={(e) => setUserRating(Number(e.target.value))}
                      class="glass-input py-2 px-4 rounded-xl text-sm w-full bg-white mt-1 border border-craft-200"
                    >
                      <option value="5">5 Stars (Excellent)</option>
                      <option value="4">4 Stars (Good)</option>
                      <option value="3">3 Stars (Average)</option>
                      <option value="2">2 Stars (Poor)</option>
                      <option value="1">1 Star (Terrible)</option>
                    </select>
                  </div>
                  <div>
                    <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Your Experience</label>
                    <textarea
                      rows="4"
                      placeholder="Comment on the texture, material, shipping, craftsmanship..."
                      value={userComment}
                      onChange={(e) => setUserComment(e.target.value)}
                      class="glass-input w-full rounded-xl text-sm mt-1 bg-white border border-craft-200"
                    />
                  </div>
                  <button type="submit" class="btn-primary w-full text-center text-sm font-bold">
                    Submit Artisan Review
                  </button>
                </form>
              ) : (
                <p class="text-sm text-craft-400 font-light text-center">Artisans cannot review marketplace listings.</p>
              )
            ) : (
              <div class="text-center py-4 flex flex-col gap-3">
                <p class="text-sm text-craft-500 font-light">Please log in to submit a review.</p>
                <Link to="/auth" class="btn-secondary text-sm font-bold py-2">Sign In</Link>
              </div>
            )}
          </div>
        </div>

      </section>

      {/* 4. CUSTOM INQUIRY MODAL (Drawer overlay) */}
      {inquiryOpen && (
        <div class="fixed inset-0 bg-craft-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="glass-panel w-full max-w-lg rounded-3xl p-8 border shadow-2xl relative animate-fade-up">
            
            <button
              onClick={() => setInquiryOpen(false)}
              class="absolute top-6 right-6 w-8 h-8 rounded-full bg-craft-50 hover:bg-craft-100 flex items-center justify-center text-craft-500 hover:text-craft-800 transition-colors border cursor-pointer"
            >
              &times;
            </button>

            <h3 class="text-xl font-bold text-craft-950 mb-1 flex items-center gap-2">
              <Sparkles class="w-5 h-5 text-terracotta-600 fill-terracotta-600" />
              Custom Order Inquiries
            </h3>
            <p class="text-xs text-craft-400 font-medium mb-6 uppercase">Assigned Artisan: {product.artisan?.name}</p>

            {inquirySuccess && <div class="p-3 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-xl mb-4">{inquirySuccess}</div>}
            {inquiryError && <div class="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl mb-4">{inquiryError}</div>}

            <form onSubmit={handleInquirySubmit} class="flex flex-col gap-4">
              <div class="text-left">
                <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Inquiry Subject</label>
                <input
                  type="text"
                  value={inquirySubject}
                  onChange={(e) => setInquirySubject(e.target.value)}
                  class="glass-input w-full text-sm rounded-xl bg-white mt-1 border border-craft-200"
                />
              </div>

              <div class="text-left">
                <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Describe Your Request</label>
                <p class="text-[10px] text-craft-400 leading-normal -mt-0.5">Please describe custom engraving details, adjusted sizes, bespoke wood cuts, or glazes you need.</p>
                <textarea
                  rows="6"
                  placeholder="Hello! I would love to order this vase but with a raw dark speckled base glaze, and an extra inch of height. Is that possible, and how much would it cost?"
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  class="glass-input w-full text-sm rounded-xl mt-1.5 bg-white border border-craft-200"
                />
              </div>

              <button type="submit" class="btn-primary w-full justify-center font-bold">
                Submit Custom Request Message
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default ProductDetails;
