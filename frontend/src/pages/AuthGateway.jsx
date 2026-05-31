import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { User, Palette, Mail, ShieldAlert, KeyRound, ArrowRight } from 'lucide-react';

const AuthGateway = () => {
  const { user, login, register, error: authError } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Tab State
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'register' ? 'register' : 'login');
  
  // Shared Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState(searchParams.get('role') === 'artisan' ? 'artisan' : 'customer'); // 'customer' or 'artisan'
  
  // Artisan-specific fields state
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [specialty, setSpecialty] = useState('');

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  // Handle redirects on success log-in
  useEffect(() => {
    if (user) {
      const redirect = searchParams.get('redirect');
      if (redirect === 'checkout') {
        navigate('/checkout');
      } else if (user.role === 'artisan') {
        navigate('/dashboard/artisan');
      } else {
        navigate('/dashboard/customer');
      }
    }
  }, [user, navigate, searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    if (!email || !password) {
      setFormError('Please enter both email and password.');
      setLoading(false);
      return;
    }

    if (activeTab === 'login') {
      const res = await login(email, password);
      if (!res.success) {
        setFormError(res.message);
      }
    } else {
      if (!name) {
        setFormError('Please enter your name.');
        setLoading(false);
        return;
      }

      let userData = {
        name,
        email,
        password,
        role,
      };

      if (role === 'artisan') {
        if (!specialty || !location) {
          setFormError('Please fill out your specialty and location.');
          setLoading(false);
          return;
        }
        userData.bio = bio;
        userData.location = location;
        userData.specialty = specialty;
      }

      const res = await register(userData);
      if (!res.success) {
        setFormError(res.message);
      }
    }
    setLoading(false);
  };

  return (
    <div class="max-w-md mx-auto px-4 py-16 min-h-screen flex flex-col justify-center text-left">
      
      <div class="glass-panel rounded-3xl p-8 border border-craft-200/60 shadow-2xl animate-fade-up">
        
        {/* Toggle Tabs */}
        <div class="flex border-b border-craft-100 mb-8">
          <button
            onClick={() => {
              setActiveTab('login');
              setFormError('');
            }}
            class={`flex-1 py-3 text-center text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'login' ? 'border-terracotta-600 text-terracotta-700' : 'border-transparent text-craft-400 hover:text-craft-600'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setActiveTab('register');
              setFormError('');
            }}
            class={`flex-1 py-3 text-center text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'register' ? 'border-terracotta-600 text-terracotta-700' : 'border-transparent text-craft-400 hover:text-craft-600'
            }`}
          >
            Create Studio Account
          </button>
        </div>

        <div class="text-center mb-6">
          <h2 class="text-xl font-bold text-craft-950">
            {activeTab === 'login' ? 'Welcome Back to Artisan Alley' : 'Join Artisan Alley Studio'}
          </h2>
          <p class="text-xs text-craft-400 mt-1">
            {activeTab === 'login' ? 'Access your customized dashboard and collector settings' : 'Start your journey as an artisan or dedicated collector'}
          </p>
        </div>

        {/* Errors Display */}
        {(formError || authError) && (
          <div class="p-3.5 bg-red-50 border border-red-200 text-red-750 text-xs font-bold rounded-2xl mb-5 flex items-center gap-2">
            <ShieldAlert class="w-4.5 h-4.5 text-red-650 flex-shrink-0" />
            <span>{formError || authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} class="flex flex-col gap-4">
          
          {/* Sign Up Specific: Name */}
          {activeTab === 'register' && (
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Your Full Name</label>
              <input
                type="text"
                placeholder="Siddharth Mehta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                class="glass-input w-full bg-white border border-craft-200"
              />
            </div>
          )}

          {/* Email */}
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Email Address</label>
            <div class="relative flex items-center">
              <Mail class="absolute left-4 w-4 h-4 text-craft-400" />
              <input
                type="email"
                placeholder="collector@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                class="glass-input w-full pl-11 bg-white border border-craft-200"
              />
            </div>
          </div>

          {/* Password */}
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Security Password</label>
            <div class="relative flex items-center">
              <KeyRound class="absolute left-4 w-4 h-4 text-craft-400" />
              <input
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                class="glass-input w-full pl-11 bg-white border border-craft-200"
              />
            </div>
          </div>

          {/* Sign Up Specific: Role selection Cards */}
          {activeTab === 'register' && (
            <div class="flex flex-col gap-3 mt-2">
              <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Select Your Platform Role</label>
              <div class="grid grid-cols-2 gap-4">
                
                {/* Customer card */}
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  class={`p-4 rounded-2xl text-center border transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    role === 'customer'
                      ? 'bg-terracotta-50/70 border-terracotta-400 text-terracotta-800 font-bold'
                      : 'bg-white border-craft-200 text-craft-600 hover:bg-craft-50'
                  }`}
                >
                  <User class="w-5 h-5" />
                  <span class="text-xs">Collector / Buyer</span>
                </button>

                {/* Artisan card */}
                <button
                  type="button"
                  onClick={() => setRole('artisan')}
                  class={`p-4 rounded-2xl text-center border transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    role === 'artisan'
                      ? 'bg-terracotta-50/70 border-terracotta-400 text-terracotta-800 font-bold'
                      : 'bg-white border-craft-200 text-craft-600 hover:bg-craft-50'
                  }`}
                >
                  <Palette class="w-5 h-5" />
                  <span class="text-xs">Studio Artisan</span>
                </button>

              </div>
            </div>
          )}

          {/* Artisan-specific inputs fields in Registration */}
          {activeTab === 'register' && role === 'artisan' && (
            <div class="flex flex-col gap-4 mt-2 border-t border-craft-100 pt-4 animate-fade-up">
              
              <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Medium Specialty</label>
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    class="glass-input py-2.5 w-full bg-white border border-craft-200 text-xs"
                  >
                    <option value="">Select Specialty</option>
                    <option value="Pottery & Ceramics">Pottery & Ceramics</option>
                    <option value="Handwoven Textiles">Handwoven Textiles</option>
                    <option value="Woodwork & Carving">Woodwork & Carving</option>
                    <option value="Fine Jewelry">Fine Jewelry</option>
                    <option value="Leathercraft">Leathercraft</option>
                    <option value="Art & Decor">Art & Decor</option>
                  </select>
                </div>
                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Studio City / State</label>
                  <input
                    type="text"
                    placeholder="Jaipur, Rajasthan"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    class="glass-input w-full bg-white border border-craft-200 text-xs"
                  />
                </div>
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Artisan Bio / Studio Vision</label>
                <textarea
                  rows="3"
                  placeholder="Share a short bio detailing your crafting background, oven/firing techniques..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  class="glass-input w-full bg-white border border-craft-200 text-xs"
                />
              </div>

            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            class="btn-primary w-full py-3.5 rounded-2xl justify-center font-bold text-sm mt-4 cursor-pointer"
          >
            {loading ? 'Processing Gateway...' : activeTab === 'login' ? 'Authenticate Account' : 'Register Studio Account'}
            <ArrowRight class="w-4 h-4" />
          </button>

        </form>

      </div>

    </div>
  );
};

export default AuthGateway;
