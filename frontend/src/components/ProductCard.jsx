import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { Star, ShoppingCart, Sparkles } from 'lucide-react';

const ProductCard = ({ product }) => {
  const { addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation(); // Avoid navigating to details page
    addToCart(product, 1);
  };

  return (
    <div
      onClick={() => navigate(`/product/${product._id}`)}
      class="group relative glass-panel rounded-3xl overflow-hidden hover:shadow-premium-hover transition-hover cursor-pointer flex flex-col h-full hover:border-terracotta-200/50"
    >
      
      {/* Product Image Section */}
      <div class="relative aspect-square w-full overflow-hidden bg-craft-100">
        <img
          src={product.images[0]}
          alt={product.title}
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Custom Order Badge */}
        {product.customizable && (
          <span class="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-terracotta-700 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1 border border-terracotta-100">
            <Sparkles class="w-3 h-3 text-terracotta-500 fill-terracotta-500" />
            Customizable
          </span>
        )}

        {/* Stock Status Badge */}
        {product.stock === 0 ? (
          <span class="absolute top-4 right-4 bg-red-650/95 backdrop-blur-sm text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shadow-sm">
            Sold Out
          </span>
        ) : product.stock === 1 ? (
          <span class="absolute top-4 right-4 bg-amber-500/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shadow-sm animate-pulse">
            Only 1 Left
          </span>
        ) : null}
      </div>

      {/* Product Content Details */}
      <div class="p-6 flex flex-col flex-grow gap-2.5">
        
        {/* Category & Artisan Name */}
        <div class="flex items-center justify-between text-xs text-craft-400 font-medium">
          <span>{product.category}</span>
          <span class="text-terracotta-600 font-semibold truncate max-w-[120px]">
            {product.artisan?.name || 'Artisan'}
          </span>
        </div>

        {/* Title */}
        <h3 class="text-base font-bold text-craft-900 line-clamp-2 leading-snug group-hover:text-terracotta-700 transition-colors">
          {product.title}
        </h3>

        {/* Rating Stars Summary */}
        <div class="flex items-center gap-1.5 mt-auto">
          <div class="flex items-center gap-0.5 text-amber-400">
            <Star class="w-4 h-4 fill-amber-400" />
          </div>
          <span class="text-sm font-bold text-craft-800">
            {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
          </span>
          <span class="text-xs text-craft-400">
            ({product.numReviews || 0} reviews)
          </span>
        </div>

        {/* Bottom Price & Add Cart */}
        <div class="flex items-center justify-between mt-2.5 pt-4 border-t border-craft-100/60">
          <span class="text-lg font-extrabold text-craft-900">
            ₹{product.price.toFixed(2)}
          </span>
          
          {product.stock > 0 && (
            <button
              onClick={handleQuickAdd}
              class="p-2.5 rounded-2xl bg-craft-100 hover:bg-terracotta-600 text-craft-700 hover:text-white transition-all cursor-pointer shadow-sm hover:shadow-md active:scale-95"
              title="Add to Cart"
            >
              <ShoppingCart class="w-4.5 h-4.5" />
            </button>
          )}
        </div>

      </div>

    </div>
  );
};

export default ProductCard;
