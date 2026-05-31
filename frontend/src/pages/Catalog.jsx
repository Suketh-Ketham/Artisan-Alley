import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal, Trash2, Compass, Star, Check } from 'lucide-react';

const Catalog = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [customizable, setCustomizable] = useState(searchParams.get('customizable') === 'true');
  const [rating, setRating] = useState(searchParams.get('rating') || '');
  const [artisanFilter, setArtisanFilter] = useState(searchParams.get('artisan') || '');

  const categories = [
    'Pottery & Ceramics',
    'Handwoven Textiles',
    'Woodwork & Carving',
    'Fine Jewelry',
    'Leathercraft',
    'Art & Decor'
  ];

  // Watch URL params for changes (e.g. from homepage category click)
  useEffect(() => {
    setCategory(searchParams.get('category') || '');
    setQ(searchParams.get('q') || '');
    
    const artisanParam = searchParams.get('artisan');
    if (artisanParam === 'true') {
      // Find Chitra Venkat in seed and query Chitra's product (email is clara@artisan-alley.com)
      // We will handle artisan list query or general artisan products query in backend
    }
  }, [searchParams]);

  const fetchFilteredProducts = async () => {
    try {
      setLoading(true);
      let queryParams = {};
      
      if (q) queryParams.q = q;
      if (category) queryParams.category = category;
      if (minPrice) queryParams.minPrice = minPrice;
      if (maxPrice) queryParams.maxPrice = maxPrice;
      if (customizable) queryParams.customizable = 'true';
      if (rating) queryParams.rating = rating;
      
      // If user clicked "Clara's Collection" on homepage, we can filter by artisan
      if (searchParams.get('artisan') === 'true') {
        try {
          const artRes = await apiClient.get('/auth/artisans');
          const clara = artRes.data.data.find(a => a.name.includes('Clara'));
          if (clara) {
            queryParams.artisan = clara._id;
          }
        } catch (e) {
          console.error(e);
        }
      }

      const res = await apiClient.get('/products', { params: queryParams });
      if (res.data.success) {
        setProducts(res.data.data);
      }
    } catch (err) {
      console.error('[Catalog] Failed to load catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Run filter fetch on any query/filter change
    fetchFilteredProducts();
    
    // Sync back to URL search params
    let params = {};
    if (q) params.q = q;
    if (category) params.category = category;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (customizable) params.customizable = 'true';
    if (rating) params.rating = rating;
    if (searchParams.get('artisan') === 'true') params.artisan = 'true';
    setSearchParams(params);

  }, [q, category, minPrice, maxPrice, customizable, rating]);

  const handleResetFilters = () => {
    setQ('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setCustomizable(false);
    setRating('');
    setSearchParams({});
  };

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen">
      
      {/* Page Title */}
      <div class="text-left mb-10">
        <h1 class="text-3xl sm:text-4xl font-extrabold text-craft-950">Artisan Studio Catalog</h1>
        <p class="text-sm text-craft-500 font-light mt-2">
          Discover authentic handcrafted designs created patiently by independent studio artisans across India.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* FILTERS SIDEBAR (3 Columns on Large Screens) */}
        <aside class="lg:col-span-3 flex flex-col gap-6 self-start lg:sticky lg:top-24 z-10">
          
          <div class="glass-panel rounded-3xl p-6 flex flex-col gap-6 text-left border border-craft-200/50">
            
            {/* Header */}
            <div class="flex items-center justify-between pb-4 border-b border-craft-100">
              <span class="font-bold text-craft-900 flex items-center gap-2">
                <SlidersHorizontal class="w-4 h-4 text-terracotta-600" />
                Refine Studio
              </span>
              <button
                onClick={handleResetFilters}
                class="text-xs font-bold text-terracotta-600 hover:text-terracotta-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Trash2 class="w-3.5 h-3.5" />
                Reset All
              </button>
            </div>

            {/* 1. Search Filter */}
            <div class="flex flex-col gap-2">
              <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Search Catalog</label>
              <div class="relative flex items-center">
                <Search class="absolute left-4 w-4 h-4 text-craft-400" />
                <input
                  type="text"
                  placeholder="Vase, bowl, silver..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  class="glass-input pl-10 pr-4 py-2 w-full text-sm rounded-xl focus:ring-2 focus:ring-terracotta-200 focus:border-terracotta-500 outline-none border border-craft-200/80 bg-white"
                />
              </div>
            </div>

            {/* 2. Category Filter */}
            <div class="flex flex-col gap-2">
              <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Medium Category</label>
              <div class="flex flex-col gap-2 mt-1">
                {categories.map((cat, i) => (
                  <button
                    key={i}
                    onClick={() => setCategory(category === cat ? '' : cat)}
                    class={`text-left px-3 py-2 text-sm rounded-xl font-medium transition-all cursor-pointer flex items-center justify-between ${
                      category === cat
                        ? 'bg-terracotta-50 text-terracotta-750 font-bold border border-terracotta-100'
                        : 'text-craft-600 hover:bg-craft-50 hover:text-craft-900 border border-transparent'
                    }`}
                  >
                    <span>{cat}</span>
                    {category === cat && <Check class="w-3.5 h-3.5 text-terracotta-600" />}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Price Filter */}
            <div class="flex flex-col gap-2">
              <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Price Boundary</label>
              <div class="flex items-center gap-3 mt-1">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  class="glass-input px-3 py-2 w-full text-sm text-center rounded-xl bg-white border border-craft-200"
                />
                <span class="text-craft-400 text-xs">to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  class="glass-input px-3 py-2 w-full text-sm text-center rounded-xl bg-white border border-craft-200"
                />
              </div>
            </div>

            {/* 4. Rating Filter */}
            <div class="flex flex-col gap-2">
              <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Minimum Rating</label>
              <div class="flex flex-col gap-2 mt-1">
                {[4, 3, 2].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => setRating(rating == stars ? '' : stars)}
                    class={`text-left px-3.5 py-2 text-sm rounded-xl font-medium transition-all cursor-pointer flex items-center justify-between border ${
                      rating == stars
                        ? 'bg-amber-50/50 text-amber-800 font-bold border-amber-200'
                        : 'text-craft-600 border-transparent hover:bg-craft-50 hover:text-craft-900'
                    }`}
                  >
                    <span class="flex items-center gap-1">
                      <span class="flex items-center text-amber-400">
                        <Star class="w-4 h-4 fill-amber-400" />
                      </span>
                      <span>{stars}.0 & Up</span>
                    </span>
                    {rating == stars && <Check class="w-3.5 h-3.5 text-amber-600" />}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Custom Orders Filter */}
            <div class="flex items-center justify-between pt-4 border-t border-craft-100">
              <div class="flex flex-col text-left">
                <span class="text-xs font-bold text-craft-900">Custom Commissions</span>
                <span class="text-[10px] text-craft-400">Products open to custom adaptations</span>
              </div>
              <button
                onClick={() => setCustomizable(!customizable)}
                class={`w-10 h-6 rounded-full p-1 transition-all cursor-pointer ${
                  customizable ? 'bg-terracotta-600 justify-end flex' : 'bg-craft-200 justify-start flex'
                }`}
              >
                <span class="w-4 h-4 bg-white rounded-full shadow-sm" />
              </button>
            </div>

          </div>

        </aside>

        {/* PRODUCTS GRID (9 Columns on Large Screens) */}
        <main class="lg:col-span-9">
          
          {loading ? (
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} class="glass-panel rounded-3xl p-4 animate-pulse flex flex-col gap-4">
                  <div class="aspect-square bg-craft-100 rounded-2xl animate-pulse" />
                  <div class="h-4 bg-craft-200 rounded w-1/3 animate-pulse" />
                  <div class="h-6 bg-craft-200 rounded w-2/3 animate-pulse" />
                  <div class="h-8 bg-craft-200 rounded mt-auto animate-pulse" />
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div class="glass-panel rounded-3xl p-16 text-center max-w-lg mx-auto mt-10">
              <Compass class="w-16 h-16 text-craft-300 mx-auto mb-4 animate-float" />
              <h3 class="text-xl font-bold text-craft-800">No Masterpieces Found</h3>
              <p class="text-sm text-craft-400 font-light mt-2 max-w-xs mx-auto">
                We couldn't find any products matching your current studio filter rules. Try relaxing your parameters or search term.
              </p>
              <button
                onClick={handleResetFilters}
                class="btn-primary mt-6 mx-auto px-6 py-2.5 text-sm"
              >
                Reset Studio Filters
              </button>
            </div>
          )}

        </main>

      </div>

    </div>
  );
};

export default Catalog;
