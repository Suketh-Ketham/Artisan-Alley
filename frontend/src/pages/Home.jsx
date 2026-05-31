import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { Compass, Sparkles, Heart, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "Are these items genuinely handmade?",
      answer: "Yes, absolutely! Every item on Artisan Alley is verified and certified by our team. We perform regular studio checks and trace raw material sourcing to ensure zero industrial production or mass-resellers exist on our platform."
    },
    {
      question: "How does Pay on Delivery (COD) work?",
      answer: "We offer completely secure Pay on Delivery across India. You do not need to pay anything in advance. You can inspect the artisan craft upon arrival and pay comfortably using Cash or any UPI application (GPay, PhonePe, Paytm) to the courier."
    },
    {
      question: "Can I request custom sizes or modifications?",
      answer: "Yes! If a product is marked with the 'Customizable' badge, you can click the 'Custom Inquiry' button on the product details page. This allows you to message the artisan directly to request custom glazes, dimensions, engravings, or custom loom settings."
    },
    {
      question: "What is your shipping policy?",
      answer: "We provide fully insured, complimentary shipping direct from the artisan's local workshop to your doorstep anywhere in India. Packages include layered eco-friendly shock-resistant wraps to guarantee safe arrival of fragile ceramics and glassware."
    }
  ];

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await apiClient.get('/products');
        if (res.data.success) {
          // Take top 4 for homepage showcase
          setProducts(res.data.data.slice(0, 4));
        }
      } catch (err) {
        console.error('[Home] Failed to load featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const categories = [
    {
      name: 'Pottery & Ceramics',
      image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=400',
      tag: 'clay',
    },
    {
      name: 'Handwoven Textiles',
      image: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&q=80&w=400',
      tag: 'textile',
    },
    {
      name: 'Woodwork & Carving',
      image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=400',
      tag: 'wood',
    },
    {
      name: 'Fine Jewelry',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=400',
      tag: 'jewelry',
    }
  ];

  return (
    <div class="premium-gradient-bg min-h-screen relative overflow-hidden">
      {/* Dynamic blurred background accents */}
      <div class="absolute top-20 left-10 w-72 h-72 rounded-full bg-amber-200/25 dark:bg-amber-800/10 blur-3xl animate-float-slow pointer-events-none z-0" />
      <div class="absolute top-[500px] right-10 w-96 h-96 rounded-full bg-terracotta-200/20 dark:bg-terracotta-800/10 blur-3xl animate-float-slow pointer-events-none z-0" style={{ animationDuration: '22s', animationDelay: '2s' }} />
      
      {/* 1. Stunning Hero Section */}
      <header class="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Content */}
          <div class="lg:col-span-7 flex flex-col gap-6 text-left animate-fade-up">
            <div class="inline-flex items-center gap-2 bg-terracotta-50 border border-terracotta-100 rounded-full px-4 py-1.5 self-start shadow-sm">
              <Sparkles class="w-4 h-4 text-terracotta-500 fill-terracotta-500" />
              <span class="text-xs font-bold text-terracotta-700 uppercase tracking-wider">Curated Independent Craftsmanship</span>
            </div>
            
            <h1 class="text-4xl sm:text-6xl font-extrabold text-craft-950 leading-tight tracking-tight">
              Where Time-Honored <br />
              <span class="bg-gradient-to-r from-terracotta-600 to-amber-500 bg-clip-text text-transparent">
                Craft Meets Soul
              </span>
            </h1>
            
            <p class="text-lg text-craft-600 max-w-xl leading-relaxed font-light">
              Connect directly with master artisans across India. Discover premium, certified organic, hand-crafted treasures designed for slow, authentic living.
            </p>
            
            <div class="flex flex-col sm:flex-row items-center gap-4 mt-4">
              <Link to="/shop" class="btn-primary w-full sm:w-auto">
                Explore Studio Collections
                <ArrowRight class="w-5 h-5" />
              </Link>
              <Link to="/auth?tab=register&role=artisan" class="btn-secondary w-full sm:w-auto">
                Sell Your Craft
              </Link>
            </div>
          </div>

          {/* Hero Visual Collage */}
          <div class="lg:col-span-5 relative flex items-center justify-center animate-fade-up" style={{ animationDelay: '200ms' }}>
            <div class="relative w-80 h-96 sm:w-96 sm:h-[450px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white animate-float">
              <img
                src="/hand_thrown_ceramic_sculptures.png"
                alt="Artisan hands shaping a pottery bowl on a wheel"
                class="w-full h-full object-cover"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-craft-950/80 via-transparent to-transparent flex flex-col justify-end p-8 text-left text-white">
                <span class="text-xs font-bold uppercase tracking-wider text-terracotta-300">Spotlight Craft</span>
                <h3 class="text-xl font-bold mt-1">Hand-Thrown Ceramic Sculptures</h3>
                <p class="text-xs text-craft-300 font-light mt-1.5">Kiln-fired using traditional wood ash glazes.</p>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* 2. Grid Categories Navigation */}
      <section class="py-16 bg-white border-y border-craft-100">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-xl mx-auto mb-12 flex flex-col gap-3">
            <h2 class="text-3xl font-extrabold text-craft-950">Shop By Craft Medium</h2>
            <p class="text-sm text-craft-500 font-light">
              Explore authentic, master-crafted designs cataloged by their traditional material mediums.
            </p>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat, index) => (
              <Link
                key={index}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                class="group relative h-48 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
              >
                <img src={cat.image} alt={cat.name} class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div class="absolute inset-0 bg-gradient-to-t from-craft-950/75 to-craft-950/20 flex items-end p-5 text-left">
                  <span class="text-white font-bold text-sm sm:text-base leading-tight tracking-tight group-hover:text-terracotta-300 transition-colors">
                    {cat.name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Curated Showcase */}
      <section class="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-end justify-between mb-12">
          <div class="text-left flex flex-col gap-2">
            <h2 class="text-3xl font-extrabold text-craft-950">Featured Treasures</h2>
            <p class="text-sm text-craft-500 font-light max-w-md">
              Highly sought-after masterpieces hand-selected from our independent studio artisans this season.
            </p>
          </div>
          <Link to="/shop" class="hidden sm:flex items-center gap-1.5 text-sm font-bold text-terracotta-600 hover:text-terracotta-700 transition-colors">
            View Full Catalog
            <ArrowRight class="w-4.5 h-4.5" />
          </Link>
        </div>

        {loading ? (
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} class="glass-panel rounded-3xl p-4 animate-pulse flex flex-col gap-4">
                <div class="aspect-square bg-craft-100 rounded-2xl" />
                <div class="h-4 bg-craft-200 rounded w-1/3" />
                <div class="h-6 bg-craft-200 rounded w-2/3" />
                <div class="h-8 bg-craft-200 rounded mt-auto" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div class="glass-panel rounded-3xl p-16 text-center max-w-xl mx-auto">
            <Compass class="w-12 h-12 text-craft-300 mx-auto mb-4" />
            <h3 class="text-lg font-bold text-craft-800">No Treasures Listed Yet</h3>
            <p class="text-sm text-craft-400 font-light mt-1.5">Our master artisans are currently preparing their catalogs. Check back soon!</p>
          </div>
        )}
      </section>


      {/* 5. Brand Features Banner */}
      <section class="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 class="text-3xl font-extrabold text-craft-950 mb-16">The Artisan Alley Pledge</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div class="flex flex-col items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-terracotta-100 flex items-center justify-center text-terracotta-600">
              <ShieldCheck class="w-7 h-7" />
            </div>
            <h3 class="text-lg font-bold text-craft-900 mt-2">100% Certified Authentic</h3>
            <p class="text-sm text-craft-500 font-light leading-relaxed max-w-xs">
              Every single listing represents genuine handcrafted work. Zero industrial manufacturing or commercial resellers allowed.
            </p>
          </div>

          <div class="flex flex-col items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-terracotta-100 flex items-center justify-center text-terracotta-600">
              <Heart class="w-7 h-7" />
            </div>
            <h3 class="text-lg font-bold text-craft-900 mt-2">Direct Artisan Support</h3>
            <p class="text-sm text-craft-500 font-light leading-relaxed max-w-xs">
              We charge minimal listing fees. Over 90% of your checkout payment goes directly into the hands of the creating artisans.
            </p>
          </div>

          <div class="flex flex-col items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-terracotta-100 flex items-center justify-center text-terracotta-600">
              <Sparkles class="w-7 h-7" />
            </div>
            <h3 class="text-lg font-bold text-craft-900 mt-2">Personal Customization</h3>
            <p class="text-sm text-craft-500 font-light leading-relaxed max-w-xs">
              Directly message studio creators. Inquire about customized engravings, sizes, custom glazes, and color adaptations.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Interactive FAQ Accordion */}
      <section class="py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-craft-100 dark:border-craft-900/60 relative z-10">
        <div class="text-center max-w-xl mx-auto mb-16 flex flex-col gap-3 animate-fade-up">
          <span class="text-xs font-extrabold text-terracotta-600 dark:text-terracotta-400 uppercase tracking-widest">Got Questions?</span>
          <h2 class="text-3xl font-extrabold text-craft-950 dark:text-white">Collector Information & FAQ</h2>
          <p class="text-sm text-craft-500 dark:text-craft-400 font-light">
            Everything you need to know about purchasing authentic Indian handicrafts directly from master creators.
          </p>
        </div>

        <div class="flex flex-col gap-5">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div 
                key={index} 
                class={`glass-panel rounded-3xl border transition-all duration-300 ${
                  isOpen 
                    ? 'border-terracotta-300 dark:border-terracotta-600/50 bg-amber-50/10 dark:bg-craft-900/30 shadow-md ring-4 ring-terracotta-100/10 dark:ring-terracotta-900/10' 
                    : 'border-craft-150 dark:border-craft-800/30 hover:border-craft-300 dark:hover:border-craft-700'
                }`}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  class="w-full flex items-center justify-between p-6 sm:p-7 text-left cursor-pointer focus:outline-none"
                >
                  <span class={`text-base sm:text-lg font-bold transition-colors duration-200 ${isOpen ? 'text-terracotta-700 dark:text-terracotta-400' : 'text-craft-900 dark:text-craft-100'}`}>
                    {faq.question}
                  </span>
                  <span class={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black transition-all duration-300 ${
                    isOpen 
                      ? 'bg-terracotta-100 dark:bg-terracotta-900/50 text-terracotta-700 dark:text-terracotta-400 rotate-180' 
                      : 'bg-craft-100 dark:bg-craft-800 text-craft-500 dark:text-craft-400 hover:bg-craft-200 dark:hover:bg-craft-700'
                  }`}>
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                <div 
                  class={`overflow-hidden transition-all duration-500 ease-in-out ${
                    isOpen ? 'max-h-60 opacity-100 border-t border-craft-100 dark:border-craft-800/40' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p class="p-6 sm:p-7 text-sm sm:text-base text-craft-600 dark:text-craft-300 font-light leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
};

export default Home;
