import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';

// Components Imports
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Loader from './components/Loader';

// Pages Imports
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import AuthGateway from './pages/AuthGateway';
import ArtisanDashboard from './pages/ArtisanDashboard';
import CustomerDashboard from './pages/CustomerDashboard';

function App() {
  const { user, loading } = useContext(AuthContext);

  // Private Route Gatekeepers
  const ArtisanRoute = ({ children }) => {
    if (loading) return <div class="py-20"><Loader message="Verifying Artisan Alley Studio Access..." /></div>;
    return user && user.role === 'artisan' ? children : <Navigate to="/auth" />;
  };

  const CustomerRoute = ({ children }) => {
    if (loading) return <div class="py-20"><Loader message="Verifying Artisan Alley Vault Access..." /></div>;
    return user && user.role === 'customer' ? children : <Navigate to="/auth" />;
  };

  return (
    <Router>
      <div class="flex flex-col min-h-screen bg-[#faf8f5]">
        
        {/* Navigation Bar */}
        <Navbar />

        {/* Core Page Router Content */}
        <main class="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Catalog />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/auth" element={<AuthGateway />} />
            
            {/* Private Checkout Route */}
            <Route 
              path="/checkout" 
              element={
                <CustomerRoute>
                  <Checkout />
                </CustomerRoute>
              } 
            />

            {/* Private Dashboards */}
            <Route 
              path="/dashboard/artisan" 
              element={
                <ArtisanRoute>
                  <ArtisanDashboard />
                </ArtisanRoute>
              } 
            />
            <Route 
              path="/dashboard/customer" 
              element={
                <CustomerRoute>
                  <CustomerDashboard />
                </CustomerRoute>
              } 
            />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        {/* Global Footer */}
        <Footer />

      </div>
    </Router>
  );
}

export default App;
