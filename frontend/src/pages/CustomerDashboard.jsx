import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext, apiClient } from '../context/AuthContext';
import { ShoppingBag, MessageSquare, User, MapPin, Calendar, Clock, ArrowRight, Palette, Send, CheckCircle, Truck, ShieldCheck } from 'lucide-react';
import UserInitials from '../components/UserInitials';
import Loader from '../components/Loader';

const CustomerDashboard = () => {
  const { user, updateProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  // Active Menu: 'orders', 'messages', 'profile'
  const [activeMenu, setActiveMenu] = useState('orders');

  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingInquiries, setLoadingInquiries] = useState(true);

  // Order Success Banner State
  const [successOrder, setSuccessOrder] = useState(null);
  const [showSuccessCard, setShowSuccessCard] = useState(false);

  // Chat/Commission state
  const [activeInquiryId, setActiveInquiryId] = useState(null);
  const [activeInquiry, setActiveInquiry] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);

  // Profile Form state
  const [profileName, setProfileName] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('orderSuccess') === 'true') {
      setShowSuccessCard(true);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    setProfileName(user.name);
    setProfileAvatar(user.avatar);

    fetchOrders();
    fetchInquiries();
  }, [user]);

  useEffect(() => {
    if (showSuccessCard && orders.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const orderId = params.get('orderId');
      const found = orders.find(o => o._id === orderId);
      if (found) {
        setSuccessOrder(found);
      } else {
        // Fallback to the latest order if not matched
        setSuccessOrder(orders[0]);
      }
    }
  }, [orders, showSuccessCard]);

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await apiClient.get('/orders/myorders');
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchInquiries = async () => {
    try {
      setLoadingInquiries(true);
      const res = await apiClient.get('/inquiries');
      if (res.data.success) {
        setInquiries(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load inquiries:', err);
    } finally {
      setLoadingInquiries(false);
    }
  };

  const handleSelectInquiry = async (id) => {
    try {
      setActiveInquiryId(id);
      setLoadingChat(true);
      const res = await apiClient.get(`/inquiries/${id}`);
      if (res.data.success) {
        setActiveInquiry(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load inquiry thread:', err);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;

    try {
      const res = await apiClient.post(`/inquiries/${activeInquiryId}/reply`, {
        message: replyMessage,
      });
      if (res.data.success) {
        setActiveInquiry(res.data.data);
        setReplyMessage('');
        
        // Refresh inquiries list overview
        fetchInquiries();
      }
    } catch (err) {
      console.error('Failed to reply:', err);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    
    try {
      const res = await updateProfile({
        name: profileName,
        avatar: profileAvatar,
      });

      if (res.success) {
        setProfileSuccess('Profile updated successfully!');
      } else {
        setProfileError(res.message);
      }
    } catch (err) {
      setProfileError('Failed to save profile changes.');
    }
  };

  if (!user) return null;

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen text-left">
      
      {/* Welcome Banner */}
      <div class="glass-panel rounded-3xl p-6 sm:p-8 border border-craft-200/50 mb-10 flex flex-col sm:flex-row items-center gap-6 justify-between">
        <div class="flex items-center gap-4 text-left w-full sm:w-auto">
          <UserInitials name={user.name} size="w-16 h-16" textClass="text-xl" />
          <div>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-craft-950">Welcome, {user.name}</h1>
            <p class="text-xs text-craft-400 font-medium uppercase mt-0.5">MEMBER COLLECTOR SINCE {new Date(user.createdAt).getFullYear()}</p>
          </div>
        </div>

        {/* Dynamic Badges */}
        <div class="flex gap-4 self-stretch sm:self-center bg-craft-50/50 p-3 rounded-2xl border w-full sm:w-auto justify-around">
          <div class="text-center px-4">
            <p class="text-[10px] text-craft-400 font-bold uppercase">Orders Placed</p>
            <p class="text-xl font-extrabold text-craft-900 mt-0.5">{orders.length}</p>
          </div>
          <div class="w-[1px] bg-craft-200" />
          <div class="text-center px-4">
            <p class="text-[10px] text-craft-400 font-bold uppercase">Commissions</p>
            <p class="text-xl font-extrabold text-craft-900 mt-0.5">{inquiries.length}</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* SIDE BAR NAVIGATION MENU (3 Columns) */}
        <nav class="lg:col-span-3 glass-panel rounded-3xl p-3 border border-craft-200/50 flex flex-col gap-1 text-left">
          <button
            onClick={() => setActiveMenu('orders')}
            class={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
              activeMenu === 'orders' ? 'bg-terracotta-50 text-terracotta-700' : 'text-craft-600 hover:bg-craft-50'
            }`}
          >
            <ShoppingBag class="w-4.5 h-4.5" />
            Purchased Masterpieces
          </button>
          <button
            onClick={() => {
              setActiveMenu('messages');
              setActiveInquiryId(null);
              setActiveInquiry(null);
            }}
            class={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
              activeMenu === 'messages' ? 'bg-terracotta-50 text-terracotta-700' : 'text-craft-600 hover:bg-craft-50'
            }`}
          >
            <MessageSquare class="w-4.5 h-4.5" />
            Custom Requests
          </button>
          <button
            onClick={() => setActiveMenu('profile')}
            class={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
              activeMenu === 'profile' ? 'bg-terracotta-50 text-terracotta-700' : 'text-craft-600 hover:bg-craft-50'
            }`}
          >
            <User class="w-4.5 h-4.5" />
            Collector Profile
          </button>
        </nav>

        {/* WORKSPACE DETAIL PANEL (9 Columns) */}
        <main class="lg:col-span-9">
          
          {/* Order Success Card */}
          {showSuccessCard && successOrder && (
            <div class="glass-panel rounded-3xl p-6 sm:p-8 border-2 border-green-200 bg-green-50/10 shadow-lg flex flex-col items-center gap-6 animate-fade-up mb-8 relative text-left">
              <button
                onClick={() => {
                  setShowSuccessCard(false);
                  navigate('/dashboard/customer', { replace: true });
                }}
                class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white hover:bg-craft-100 flex items-center justify-center text-craft-550 hover:text-craft-800 transition-colors border cursor-pointer font-bold animate-pulse"
              >
                &times;
              </button>

              <div class="flex items-center gap-4 w-full border-b border-craft-200 pb-4">
                <div class="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center border border-green-200 shadow-sm flex-shrink-0 animate-float">
                  <CheckCircle class="w-7 h-7" />
                </div>
                <div>
                  <h2 class="text-xl sm:text-2xl font-extrabold text-craft-950 font-sans">Masterwork Secured!</h2>
                  <p class="text-xs text-craft-500 font-light mt-0.5">Your order has been placed successfully under Pay on Delivery.</p>
                </div>
              </div>

              {/* Delivery Milestone Stepper */}
              <div class="w-full py-2 border-b border-craft-100 pb-4">
                <h4 class="text-[10px] font-bold text-craft-400 uppercase tracking-widest text-center mb-4 font-sans">Fulfillment Roadmap</h4>
                <div class="w-full flex items-center justify-between px-2">
                  <div class="flex flex-col items-center flex-1 relative">
                    <div class="w-7 h-7 rounded-full bg-green-500 text-white flex items-center justify-center font-bold text-[10px] z-10 shadow-sm">
                      ✓
                    </div>
                    <span class="text-[9px] sm:text-[10px] font-bold text-craft-800 mt-1.5 text-center font-sans">Order Placed</span>
                    <div class="absolute left-1/2 top-3.5 w-full h-[2px] bg-green-500 -z-0"></div>
                  </div>
                  
                  <div class="flex flex-col items-center flex-1 relative">
                    <div class="w-7 h-7 rounded-full bg-craft-50 text-craft-400 border border-craft-200 flex items-center justify-center font-bold text-[10px] z-10 shadow-sm animate-pulse">
                      2
                    </div>
                    <span class="text-[9px] sm:text-[10px] font-medium text-craft-500 mt-1.5 text-center font-sans">Dispatching</span>
                    <div class="absolute left-1/2 top-3.5 w-full h-[2px] bg-craft-200 -z-0"></div>
                  </div>

                  <div class="flex flex-col items-center flex-1">
                    <div class="w-7 h-7 rounded-full bg-craft-50 text-craft-400 border border-craft-200 flex items-center justify-center font-bold text-[10px] z-10 shadow-sm">
                      3
                    </div>
                    <span class="text-[9px] sm:text-[10px] font-medium text-craft-500 mt-1.5 text-center font-sans">COD Delivery</span>
                  </div>
                </div>
              </div>

              {/* Delivery Details */}
              <div class="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="bg-white/80 p-4 rounded-2xl border border-craft-200/60 flex items-start gap-3">
                  <div class="p-2 bg-terracotta-50 text-terracotta-600 rounded-xl flex-shrink-0">
                    <Calendar class="w-5 h-5" />
                  </div>
                  <div>
                    <span class="text-[9px] text-craft-400 font-bold uppercase tracking-wider block font-sans">Expected Delivery Range</span>
                    <span class="text-xs font-extrabold text-craft-950 mt-0.5 block font-sans">
                      {(() => {
                        const dateObj = new Date(successOrder.createdAt);
                        const minDelivery = new Date(dateObj.getTime() + 5 * 24 * 60 * 60 * 1000);
                        const maxDelivery = new Date(dateObj.getTime() + 7 * 24 * 60 * 60 * 1000);
                        const opts = { month: 'short', day: 'numeric', year: 'numeric' };
                        return `${minDelivery.toLocaleDateString('en-IN', opts)} – ${maxDelivery.toLocaleDateString('en-IN', opts)}`;
                      })()}
                    </span>
                    <span class="text-[9px] text-craft-450 font-light mt-0.5 block font-sans">Insured delivery within India</span>
                  </div>
                </div>

                <div class="bg-white/80 p-4 rounded-2xl border border-craft-200/60 flex items-start gap-3">
                  <div class="p-2 bg-green-50 text-green-600 rounded-xl flex-shrink-0">
                    <Truck class="w-5 h-5" />
                  </div>
                  <div>
                    <span class="text-[9px] text-craft-400 font-bold uppercase tracking-wider block font-sans">Fulfillment To</span>
                    <span class="text-xs font-extrabold text-craft-950 mt-0.5 block font-sans truncate max-w-[180px]" title={successOrder.shippingAddress?.address}>
                      {successOrder.shippingAddress?.address}
                    </span>
                    <span class="text-[9px] text-craft-450 font-light mt-0.5 block font-sans">
                      {successOrder.shippingAddress?.city}, {successOrder.shippingAddress?.postalCode}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items Card */}
              <div class="w-full bg-white/50 p-4 rounded-2xl border border-craft-200/60">
                <div class="flex justify-between items-center pb-2 border-b border-craft-200/80 mb-2 text-[10px] text-craft-400 font-bold uppercase tracking-wider">
                  <span class="font-sans">Reserved Masterpieces</span>
                  <span>Order Ref: {successOrder.paymentResult?.id || successOrder._id}</span>
                </div>
                
                <div class="flex flex-col gap-2 max-h-36 overflow-y-auto pr-1">
                  {successOrder.orderItems?.map((item, idx) => (
                    <div key={idx} class="flex items-center justify-between py-1 border-b border-craft-100/50 last:border-b-0 last:pb-0">
                      <div class="flex items-center gap-2">
                        <img src={item.image} class="w-8 h-8 rounded-lg object-cover border bg-white" />
                        <div class="text-left">
                          <h4 class="text-xs font-bold text-craft-800 truncate max-w-[200px]">{item.title}</h4>
                          <p class="text-[9px] text-craft-400 font-medium">Qty: {item.quantity} x ₹{item.price.toFixed(2)}</p>
                        </div>
                      </div>
                      <span class="text-xs font-extrabold text-craft-950">₹{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div class="border-t border-craft-200/80 pt-2 mt-2 flex justify-between items-center text-craft-950 font-bold">
                  <span class="text-[10px] uppercase tracking-wider text-craft-500 font-sans">Pay on Delivery Due</span>
                  <span class="text-base font-black">₹{successOrder.totalAmount?.toFixed(2)}</span>
                </div>
              </div>

              {/* Notice */}
              <div class="w-full p-3 bg-amber-50/50 border border-amber-200/60 rounded-2xl flex items-start gap-2.5 shadow-sm">
                <ShieldCheck class="w-4.5 h-4.5 text-amber-700 flex-shrink-0 mt-0.5" />
                <p class="text-[9px] text-amber-800 leading-normal font-sans">
                  No advance payment was taken. Please ensure the amount of <strong>₹{successOrder.totalAmount?.toFixed(2)}</strong> is ready in cash or active UPI (Paytm, GPay, PhonePe) during delivery.
                </p>
              </div>

            </div>
          )}

          {/* MENU 1: ORDERS */}
          {activeMenu === 'orders' && (
            <div class="flex flex-col gap-6">
              <h2 class="text-xl font-extrabold text-craft-950">Your Purchased Treasures</h2>
              
              {loadingOrders ? (
                <Loader message="Loading your purchased treasures..." />
              ) : orders.length > 0 ? (
                <div class="flex flex-col gap-6">
                  {orders.map((ord) => (
                    <div key={ord._id} class="glass-panel rounded-3xl border border-craft-100/60 p-6 flex flex-col gap-4 text-left shadow-sm">
                      
                      {/* Order info details */}
                      <div class="flex flex-col sm:flex-row justify-between border-b pb-4 gap-3 text-xs text-craft-500 font-bold uppercase">
                        <div>
                          <span>Order Date:</span>
                          <span class="text-craft-800 ml-1.5">{new Date(ord.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div>
                          <span>Reference:</span>
                          <span class="text-craft-800 ml-1.5 font-extrabold">{ord.paymentResult?.id || ord._id}</span>
                        </div>
                        <div>
                          <span>Status:</span>
                          <span class={`ml-1.5 px-2.5 py-0.5 rounded-full text-[10px] ${
                            ord.status === 'Delivered' ? 'bg-green-50 text-green-700 border border-green-150' : 'bg-amber-50 text-amber-700 border border-amber-150'
                          }`}>{ord.status}</span>
                        </div>
                      </div>

                      {/* Purchased Products Items */}
                      <div class="flex flex-col gap-4 py-2">
                        {ord.orderItems.map((item, idx) => (
                          <div key={idx} class="flex items-center justify-between gap-4">
                            <div class="flex items-center gap-3">
                              <img src={item.image} class="w-12 h-12 rounded-xl object-cover border" />
                              <div class="text-left">
                                <h4 class="text-sm font-bold text-craft-900 hover:text-terracotta-700 transition-colors">
                                  <Link to={`/product/${item.product?._id || item.product}`}>{item.title}</Link>
                                </h4>
                                <p class="text-[11px] text-craft-400 font-medium">Qty: {item.quantity} x ₹{item.price.toFixed(2)}</p>
                              </div>
                            </div>
                            <span class="text-sm font-extrabold text-craft-950">₹{(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Total and Shipping address */}
                      <div class="border-t pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-craft-500 font-bold">
                        <div>
                          <span>Shipping to:</span>
                          <span class="text-craft-800 font-semibold ml-1.5">{ord.shippingAddress?.address}, {ord.shippingAddress?.city}</span>
                        </div>
                        <div class="text-right w-full sm:w-auto">
                          <span class="text-craft-500 font-bold mr-2 uppercase">Amount to Pay (COD):</span>
                          <span class="text-lg font-black text-craft-950">₹{ord.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              ) : (
                <div class="glass-panel rounded-3xl p-16 text-center text-craft-400 font-light border">
                  No purchased products logged. Explore the catalog to secure your first piece!
                </div>
              )}
            </div>
          )}

          {/* MENU 2: MESSAGES / INQUIRIES */}
          {activeMenu === 'messages' && (
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Inquiry Threads List (5 Columns if chat is open, 12 if not) */}
              <div class={`flex flex-col gap-4 text-left ${activeInquiryId ? 'lg:col-span-4' : 'lg:col-span-12'}`}>
                <h2 class="text-xl font-extrabold text-craft-950 mb-2">Custom Requests</h2>
                
                {loadingInquiries ? (
                  <Loader message="Loading your custom requests..." />
                ) : inquiries.length > 0 ? (
                  <div class="flex flex-col gap-3">
                    {inquiries.map((inq) => (
                      <button
                        key={inq._id}
                        onClick={() => handleSelectInquiry(inq._id)}
                        class={`p-4 rounded-2xl border text-left flex flex-col gap-2 transition-all cursor-pointer w-full ${
                          activeInquiryId === inq._id
                            ? 'bg-terracotta-50/60 border-terracotta-300 shadow-sm'
                            : 'bg-white border-craft-150 hover:bg-craft-50'
                        }`}
                      >
                        <div class="flex justify-between items-center w-full">
                          <span class="text-[10px] font-bold text-terracotta-600 bg-terracotta-100/60 px-2 py-0.5 rounded border border-terracotta-150 uppercase tracking-wider">
                            {inq.status}
                          </span>
                          <span class="text-[9px] text-craft-400">{new Date(inq.updatedAt).toLocaleDateString()}</span>
                        </div>
                        <h4 class="text-sm font-bold text-craft-900 truncate w-full">{inq.subject}</h4>
                        <p class="text-xs text-craft-500 font-medium">To: {inq.artisan?.name}</p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div class="glass-panel rounded-3xl p-12 text-center text-craft-400 font-light w-full">
                    No custom requests active. Click "Custom Inquiry" on product listings to commission custom pieces.
                  </div>
                )}
              </div>

              {/* Right Conversation Thread (8 Columns) */}
              {activeInquiryId && (
                <div class="lg:col-span-8 flex flex-col gap-4">
                  {loadingChat ? (
                    <Loader message="Opening custom commission thread..." />
                  ) : activeInquiry ? (
                    <div class="glass-panel rounded-3xl border border-craft-250/50 flex flex-col h-[520px] shadow-lg relative overflow-hidden bg-white">
                      
                      {/* Chat Header */}
                      <div class="p-5 border-b border-craft-100 flex items-center justify-between bg-craft-50">
                        <div class="text-left">
                          <h3 class="text-sm font-extrabold text-craft-900 truncate max-w-[280px]">{activeInquiry.subject}</h3>
                          <p class="text-xs text-craft-400 font-medium mt-0.5">Artisan Partner: {activeInquiry.artisan?.name}</p>
                        </div>
                        <span class="text-xs font-bold text-terracotta-700 bg-terracotta-50 px-2.5 py-1 rounded-full border border-terracotta-100 uppercase">
                          {activeInquiry.status}
                        </span>
                      </div>

                      {/* Chat Message Logs */}
                      <div class="flex-1 overflow-y-auto p-6 flex flex-col gap-4 bg-craft-50/20">
                        
                        {/* Initial Inquiry Message */}
                        <div class="flex gap-3 items-start self-start max-w-[80%] text-left">
                          <UserInitials name={activeInquiry.customer?.name} size="w-8 h-8" textClass="text-xs" />
                          <div class="p-3.5 bg-white border border-craft-150 rounded-2xl rounded-tl-none shadow-sm flex flex-col gap-1">
                            <span class="text-[9px] font-bold text-craft-400">{activeInquiry.customer?.name} (You)</span>
                            <p class="text-xs text-craft-700 leading-relaxed font-light">{activeInquiry.message}</p>
                            <span class="text-[8px] text-craft-400 text-right self-end mt-1">{new Date(activeInquiry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>

                        {/* Reply Threads */}
                        {activeInquiry.replies?.map((rep, index) => {
                          const isMe = rep.sender?._id === user._id || rep.sender === user._id;
                          return (
                            <div
                              key={index}
                              class={`flex gap-3 items-start max-w-[80%] text-left ${
                                isMe ? 'self-end flex-row-reverse' : 'self-start'
                              }`}
                            >
                              <UserInitials name={isMe ? user.name : activeInquiry.artisan?.name} size="w-8 h-8" textClass="text-xs" />
                              <div
                                class={`p-3.5 rounded-2xl shadow-sm flex flex-col gap-1 border ${
                                  isMe
                                    ? 'bg-terracotta-600 border-terracotta-500 rounded-tr-none text-white'
                                    : 'bg-white border-craft-150 rounded-tl-none text-craft-700'
                                }`}
                              >
                                <span class={`text-[9px] font-bold ${isMe ? 'text-terracotta-100' : 'text-craft-400'}`}>
                                  {isMe ? 'You' : activeInquiry.artisan?.name}
                                </span>
                                <p class="text-xs leading-relaxed font-light">{rep.message}</p>
                                <span class={`text-[8px] text-right self-end mt-1 ${isMe ? 'text-terracotta-200' : 'text-craft-400'}`}>
                                  {new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            </div>
                          );
                        })}

                      </div>

                      {/* Chat Input form */}
                      <form onSubmit={handleSendReply} class="p-4 border-t border-craft-100 bg-white flex items-center gap-3">
                        <input
                          type="text"
                          placeholder="Type your response to the artisan..."
                          value={replyMessage}
                          onChange={(e) => setReplyMessage(e.target.value)}
                          class="glass-input flex-grow py-2 px-4 rounded-xl text-sm border bg-craft-50"
                        />
                        <button
                          type="submit"
                          class="p-2.5 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white transition-all cursor-pointer hover:shadow"
                        >
                          <Send class="w-4 h-4" />
                        </button>
                      </form>

                    </div>
                  ) : null}
                </div>
              )}

            </div>
          )}

          {/* MENU 3: PROFILE */}
          {activeMenu === 'profile' && (
            <div class="glass-panel rounded-3xl p-6 border border-craft-200/50 text-left">
              <h2 class="text-xl font-extrabold text-craft-950 mb-6 pb-2 border-b">Configure Account Details</h2>
              
              {profileSuccess && <div class="p-3 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-xl mb-4">{profileSuccess}</div>}
              {profileError && <div class="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl mb-4">{profileError}</div>}

              <form onSubmit={handleProfileSubmit} class="flex flex-col gap-5 max-w-xl">
                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    class="glass-input w-full bg-white border border-craft-200"
                  />
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-bold text-craft-500 uppercase tracking-wider">Registered Email</label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    class="glass-input w-full bg-craft-50 border border-craft-200 text-craft-400 cursor-not-allowed opacity-75"
                  />
                </div>

                <button type="submit" class="btn-primary self-start font-bold text-sm px-6 py-3">
                  Save Changes
                </button>
              </form>
            </div>
          )}

        </main>

      </div>

    </div>
  );
};

export default CustomerDashboard;
