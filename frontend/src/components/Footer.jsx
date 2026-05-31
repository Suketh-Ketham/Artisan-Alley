import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Heart, Flower2 } from 'lucide-react';

const Footer = () => {
  return (
    <footer class="bg-craft-950 text-craft-200 border-t border-craft-900 pt-16 pb-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          {/* Brand Info */}
          <div class="flex flex-col gap-4">
            <Link to="/" class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 via-orange-500 to-yellow-500 flex items-center justify-center shadow-md">
                <Flower2 class="w-5 h-5 text-white animate-spin-slow" />
              </div>
              <span class="text-xl font-bold tracking-tight text-white font-sans">
                Artisan <span class="text-terracotta-400 font-semibold">Alley</span>
              </span>
            </Link>
            <p class="text-sm text-craft-400 leading-relaxed font-light">
              Connecting appreciative collectors with skilled, independent artisans. Preserving ancient heritage in a modern Indian marketplace.
            </p>
          </div>

          {/* Categories Links */}
          <div>
            <h3 class="text-sm font-semibold uppercase tracking-wider text-white mb-5">Craft Categories</h3>
            <ul class="flex flex-col gap-3 text-sm text-craft-400">
              <li>
                <Link to="/shop?category=Pottery+%26+Ceramics" class="hover:text-terracotta-400 transition-colors">
                  Pottery & Ceramics
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Woodwork+%26+Carving" class="hover:text-terracotta-400 transition-colors">
                  Woodwork & Carving
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Handwoven+Textiles" class="hover:text-terracotta-400 transition-colors">
                  Handwoven Textiles
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Fine+Jewelry" class="hover:text-terracotta-400 transition-colors">
                  Fine Jewelry
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 class="text-sm font-semibold uppercase tracking-wider text-white mb-5">Explore</h3>
            <ul class="flex flex-col gap-3 text-sm text-craft-400">
              <li>
                <Link to="/shop" class="hover:text-terracotta-400 transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/auth?tab=register&role=artisan" class="hover:text-terracotta-400 transition-colors">
                  Join as an Artisan
                </Link>
              </li>
              <li>
                <span class="hover:text-terracotta-400 transition-colors cursor-pointer">
                  Sustainability Pledge
                </span>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 class="text-sm font-semibold uppercase tracking-wider text-white mb-5">Our Studio</h3>
            <ul class="flex flex-col gap-4 text-sm text-craft-400">
              <li class="flex items-start gap-3">
                <MapPin class="w-5 h-5 text-terracotta-400 flex-shrink-0" />
                <span>12 Craftsmanship Way, Jaipur, Rajasthan 302001, India</span>
              </li>
              <li class="flex items-center gap-3">
                <Mail class="w-5 h-5 text-terracotta-400 flex-shrink-0" />
                <a href="mailto:hello@artisan-alley.com" class="hover:text-white transition-colors">hello@artisan-alley.com</a>
              </li>
              <li class="flex items-center gap-3">
                <Phone class="w-5 h-5 text-terracotta-400 flex-shrink-0" />
                <span>+91 141 555 0199</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Footer Sub-bar */}
        <div class="border-t border-craft-900 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-craft-500">
          <p>&copy; {new Date().getFullYear()} Artisan Alley Marketplace. All rights reserved.</p>
          <p class="flex items-center gap-1">
            Made with <Heart class="w-3.5 h-3.5 text-terracotta-500 fill-terracotta-500" /> by independent creators across India.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
