import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext, apiClient } from '../context/AuthContext';
import { Palette, Plus, Edit, Trash2, CheckCircle, PackageCheck, MessageSquare, Compass, Send, User, ChevronRight, BarChart3, Grid, ShoppingCart, Sliders } from 'lucide-react';
import UserInitials from '../components/UserInitials';
import Loader from '../components/Loader';

const ArtisanDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Navigation: 'overview', 'products', 'orders', 'messages'
  const [activeTab, setActiveTab] = useState('overview');

  // Stats / Analytics State
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0,
    totalItemsSold: 0,
    ordersCount: 0,
    salesOverTime: [],
    salesByCategory: []
  });

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingInquiries, setLoadingInquiries] = useState(true);

  // Inquiries Chat Thread State
  const [activeInqId, setActiveInqId] = useState(null);
  const [activeInq, setActiveInq] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);

  // Product Creator/Editor Form State
  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null); // If editing, holds the product object
  
  const [pTitle, setPTitle] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pCategory, setPCategory] = useState('Pottery & Ceramics');
  const [pStock, setPStock] = useState('5');
  const [pMaterials, setPMaterials] = useState('');
  const [pDimensions, setPDimensions] = useState('');
  const [pCustomizable, setPCustomizable] = useState(false);
  
  // Custom visual asset selection gallery
  const [pImageUrl, setPImageUrl] = useState('');
  const assetGallery = [
    { name: 'Pottery Speckled Vase', url: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&q=80&w=600' },
    { name: 'Ritual Coffee Dripper', url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600' },
    { name: 'Cedar Wood Bowl', url: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=600' },
    { name: 'Traditional Hinoki Desk Tray', url: 'https://images.unsplash.com/photo-1596073419667-9d77d59f033f?auto=format&fit=crop&q=80&w=600' },
    { name: 'Indigo Handwoven Table Runner', url: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&q=80&w=600' },
    { name: 'Silver Filigree Ring', url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600' }
  ];

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (user.role !== 'artisan') {
      navigate('/dashboard/customer');
      return;
    }

    fetchAnalytics();
    fetchProducts();
    fetchOrders();
    fetchInquiries();
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      setLoadingOverview(true);
      const res = await apiClient.get('/orders/analytics');
      if (res.data.success) {
        setAnalytics(res.data.data);
      }
    } catch (e) {
      console.error('Failed to load analytics:', e);
    } finally {
      setLoadingOverview(false);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await apiClient.get('/products', { params: { artisan: user._id } });
      if (res.data.success) {
        setProducts(res.data.data);
      }
    } catch (e) {
      console.error('Failed to load products:', e);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await apiClient.get('/orders/myorders');
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (e) {
      console.error('Failed to load orders:', e);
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
    } catch (e) {
      console.error('Failed to load inquiries:', e);
    } finally {
      setLoadingInquiries(false);
    }
  };

  const handleOpenCreateForm = () => {
    setEditProduct(null);
    setPTitle('');
    setPDescription('');
    setPPrice('');
    setPCategory('Pottery & Ceramics');
    setPStock('5');
    setPMaterials('');
    setPDimensions('');
    setPCustomizable(false);
    setPImageUrl(assetGallery[0].url); // pre-select first Unsplash thumbnail
    
    setFormError('');
    setFormSuccess('');
    setFormOpen(true);
  };

  const handleOpenEditForm = (prod) => {
    setEditProduct(prod);
    setPTitle(prod.title);
    setPDescription(prod.description);
    setPPrice(prod.price.toString());
    setPCategory(prod.category);
    setPStock(prod.stock.toString());
    setPMaterials(prod.materials.join(', '));
    setPDimensions(prod.dimensions);
    setPCustomizable(prod.customizable);
    setPImageUrl(prod.images[0]);
    
    setFormError('');
    setFormSuccess('');
    setFormOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!pTitle || !pDescription || !pPrice || !pImageUrl) {
      setFormError('Please complete all required product fields.');
      return;
    }

    const matArray = pMaterials.split(',').map(m => m.trim()).filter(Boolean);

    const productPayload = {
      title: pTitle,
      description: pDescription,
      price: Number(pPrice),
      category: pCategory,
      stock: Number(pStock),
      images: [pImageUrl],
      materials: matArray,
      dimensions: pDimensions,
      customizable: pCustomizable
    };

    try {
      if (editProduct) {
        // Edit existing product
        const res = await apiClient.put(`/products/${editProduct._id}`, productPayload);
        if (res.data.success) {
          setFormSuccess('Product listing updated successfully!');
        }
      } else {
        // Create new product
        const res = await apiClient.post('/products', productPayload);
        if (res.data.success) {
          setFormSuccess('New product listing added successfully!');
        }
      }
      
      // Refresh products and analytics
      fetchProducts();
      fetchAnalytics();
      
      setTimeout(() => {
        setFormOpen(false);
      }, 2000);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to submit product details.');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this listing?')) return;

    try {
      const res = await apiClient.delete(`/products/${id}`);
      if (res.data.success) {
        fetchProducts();
        fetchAnalytics();
      }
    } catch (err) {
      alert('Failed to delete product: ' + (err.response?.data?.message || 'Error occurred'));
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await apiClient.put(`/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        fetchOrders();
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectInquiry = async (id) => {
    try {
      setActiveInqId(id);
      setLoadingChat(true);
      const res = await apiClient.get(`/inquiries/${id}`);
      if (res.data.success) {
        setActiveInq(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;

    try {
      const res = await apiClient.post(`/inquiries/${activeInqId}/reply`, {
        message: replyMessage,
      });
      if (res.data.success) {
        setActiveInq(res.data.data);
        setReplyMessage('');
        fetchInquiries();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleInquiryStatusUpdate = async (newStatus) => {
    try {
      const res = await apiClient.put(`/inquiries/${activeInqId}/status`, { status: newStatus });
      if (res.data.success) {
        // Reload inq chat detail
        const chatRes = await apiClient.get(`/inquiries/${activeInqId}`);
        if (chatRes.data.success) {
          setActiveInq(chatRes.data.data);
        }
        fetchInquiries();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return null;

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen text-left">
      
      {/* Banner */}
      <div class="glass-panel rounded-3xl p-6 sm:p-8 border border-craft-250/50 mb-10 flex flex-col sm:flex-row items-center gap-6 justify-between bg-white shadow">
        <div class="flex items-center gap-4 text-left w-full sm:w-auto">
          <UserInitials name={user.name} size="w-16 h-16" textClass="text-xl" />
          <div>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-craft-950">{user.name}'s Studio</h1>
            <p class="text-xs text-craft-400 font-bold uppercase mt-0.5">{user.specialty} | {user.location}</p>
          </div>
        </div>

        <button
          onClick={handleOpenCreateForm}
          class="btn-primary w-full sm:w-auto"
        >
          <Plus class="w-5 h-5" />
          Add New Craft Listing
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* NAV TABS (3 Columns) */}
        <nav class="lg:col-span-3 glass-panel rounded-3xl p-3 border border-craft-200/50 flex flex-col gap-1 text-left bg-white">
          <button
            onClick={() => setActiveTab('overview')}
            class={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
              activeTab === 'overview' ? 'bg-terracotta-50 text-terracotta-700' : 'text-craft-600 hover:bg-craft-50'
            }`}
          >
            <BarChart3 class="w-4.5 h-4.5" />
            Studio Performance
          </button>
          <button
            onClick={() => setActiveTab('products')}
            class={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
              activeTab === 'products' ? 'bg-terracotta-50 text-terracotta-700' : 'text-craft-600 hover:bg-craft-50'
            }`}
          >
            <Grid class="w-4.5 h-4.5" />
            Manage Listings ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            class={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
              activeTab === 'orders' ? 'bg-terracotta-50 text-terracotta-700' : 'text-craft-600 hover:bg-craft-50'
            }`}
          >
            <ShoppingCart class="w-4.5 h-4.5" />
            Fulfill Orders ({orders.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('messages');
              setActiveInqId(null);
              setActiveInq(null);
            }}
            class={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer ${
              activeTab === 'messages' ? 'bg-terracotta-50 text-terracotta-700' : 'text-craft-600 hover:bg-craft-50'
            }`}
          >
            <MessageSquare class="w-4.5 h-4.5" />
            Custom Requests ({inquiries.length})
          </button>
        </nav>

        {/* WORKSPACE DETAIL PANEL (9 Columns) */}
        <main class="lg:col-span-9">
          
          {/* TAB 1: OVERVIEW / STATS & CHARTS */}
          {activeTab === 'overview' && (
            <div class="flex flex-col gap-8">
              <h2 class="text-xl font-extrabold text-craft-950">Performance Summary</h2>
              
              {loadingOverview ? (
                <Loader message="Loading Performance Analytics..." />
              ) : (
                <>
                  {/* Stats Cards */}
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div class="glass-panel rounded-3xl p-6 border text-left flex flex-col gap-1 bg-white">
                      <span class="text-xs font-bold text-craft-400 uppercase">Gross Sales Revenue</span>
                      <span class="text-3xl font-black text-craft-950">₹{analytics.totalRevenue.toFixed(2)}</span>
                    </div>
                    <div class="glass-panel rounded-3xl p-6 border text-left flex flex-col gap-1 bg-white">
                      <span class="text-xs font-bold text-craft-400 uppercase">Handicrafts Sold</span>
                      <span class="text-3xl font-black text-craft-950">{analytics.totalItemsSold} items</span>
                    </div>
                    <div class="glass-panel rounded-3xl p-6 border text-left flex flex-col gap-1 bg-white">
                      <span class="text-xs font-bold text-craft-400 uppercase">Batch Orders Count</span>
                      <span class="text-3xl font-black text-craft-950">{analytics.ordersCount} batches</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: PRODUCT CATALOG CRUD */}
          {activeTab === 'products' && (
            <div class="flex flex-col gap-6">
              <h2 class="text-xl font-extrabold text-craft-950">Active Studio Listings</h2>
              
              {loadingProducts ? (
                <Loader message="Loading active studio listings..." />
              ) : products.length > 0 ? (
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {products.map((prod) => (
                    <div key={prod._id} class="glass-panel rounded-3xl overflow-hidden border p-4 bg-white flex gap-4 items-center">
                      <img src={prod.images[0]} class="w-20 h-20 rounded-2xl object-cover border" />
                      
                      <div class="text-left flex-grow max-w-[200px]">
                        <span class="text-[9px] font-bold text-terracotta-600 bg-terracotta-50 px-2 py-0.5 border border-terracotta-100 rounded-full">{prod.category}</span>
                        <h4 class="text-sm font-bold text-craft-900 truncate mt-1">{prod.title}</h4>
                        <p class="text-xs text-craft-400">Stock left: {prod.stock} units</p>
                        <p class="text-sm font-black text-craft-950 mt-1">₹{prod.price.toFixed(2)}</p>
                      </div>

                      <div class="flex flex-col gap-2">
                        <button
                          onClick={() => handleOpenEditForm(prod)}
                          class="p-2 bg-craft-50 hover:bg-terracotta-50 text-craft-500 hover:text-terracotta-600 rounded-xl transition-all cursor-pointer border"
                          title="Edit Listing"
                        >
                          <Edit class="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod._id)}
                          class="p-2 bg-craft-50 hover:bg-red-50 text-craft-500 hover:text-red-650 rounded-xl transition-all cursor-pointer border"
                          title="Delete Listing"
                        >
                          <Trash2 class="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              ) : (
                <div class="glass-panel p-16 text-center text-craft-400 font-light border rounded-3xl">
                  No listings created yet. Click "Add New Craft Listing" to add products!
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ORDER FULFILLMENT */}
          {activeTab === 'orders' && (
            <div class="flex flex-col gap-6">
              <h2 class="text-xl font-extrabold text-craft-950 font-sans">Batch Fulfillments</h2>
              
              {loadingOrders ? (
                <Loader message="Loading collector batches..." />
              ) : orders.length > 0 ? (
                <div class="flex flex-col gap-5">
                  {orders.map((ord) => (
                    <div key={ord._id} class="glass-panel rounded-3xl border p-6 bg-white text-left flex flex-col gap-4 shadow-sm">
                      
                      <div class="flex flex-col sm:flex-row justify-between pb-3 border-b text-xs text-craft-500 font-bold uppercase gap-2">
                        <div>
                          <span>Buyer Name:</span>
                          <span class="text-craft-800 ml-1.5">{ord.customer?.name} ({ord.customer?.email})</span>
                        </div>
                        <div>
                          <span>Reference:</span>
                          <span class="text-craft-800 ml-1.5">{ord._id}</span>
                        </div>
                        <div>
                          <span>Fulfillment Status:</span>
                          <span class={`ml-1.5 px-2.5 py-0.5 rounded-full text-[10px] ${
                            ord.status === 'Delivered' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                          }`}>{ord.status}</span>
                        </div>
                      </div>

                      {/* Display ONLY this artisan's items from the order */}
                      <div class="flex flex-col gap-4">
                        {ord.orderItems?.map((item, idx) => (
                          <div key={idx} class="flex items-center justify-between">
                            <div class="flex items-center gap-3">
                              <img src={item.image} class="w-12 h-12 rounded-xl object-cover border" />
                              <div class="text-left">
                                <h4 class="text-sm font-bold text-craft-900">{item.title}</h4>
                                <p class="text-xs text-craft-400 font-medium">Quantity: {item.quantity} x ₹{item.price.toFixed(2)}</p>
                              </div>
                            </div>
                            <span class="text-sm font-extrabold text-craft-950">₹{(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Controls to Ship/Deliver */}
                      <div class="border-t pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-craft-500 font-bold">
                        <div>
                          <span>Shipping Destination:</span>
                          <span class="text-craft-800 font-semibold ml-1.5">{ord.shippingAddress?.address}, {ord.shippingAddress?.city}</span>
                        </div>
                        
                        {ord.status !== 'Delivered' && (
                          <div class="flex gap-3 w-full sm:w-auto">
                            {ord.status === 'Pending' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord._id, 'Shipped')}
                                class="btn-primary py-2 px-4 text-xs font-bold"
                              >
                                Mark as Shipped
                              </button>
                            )}
                            {ord.status === 'Shipped' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord._id, 'Delivered')}
                                class="btn-primary py-2 px-4 text-xs font-bold bg-green-600 hover:bg-green-700 shadow-green-600/10"
                              >
                                Mark as Delivered
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              ) : (
                <div class="glass-panel p-16 text-center text-craft-400 font-light border rounded-3xl">
                  No orders logged containing your handcrafted items. Once customers purchase, you will fulfill them here!
                </div>
              )}
            </div>
          )}

          {/* TAB 4: COMMISSION INQUIRIES CHAT */}
          {activeTab === 'messages' && (
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Commissions List */}
              <div class={`flex flex-col gap-4 text-left ${activeInqId ? 'lg:col-span-4' : 'lg:col-span-12'}`}>
                <h2 class="text-xl font-extrabold text-craft-950 mb-2">Collector Commissions</h2>
                
                {loadingInquiries ? (
                  <Loader message="Loading custom requests..." />
                ) : inquiries.length > 0 ? (
                  <div class="flex flex-col gap-3">
                    {inquiries.map((inq) => (
                      <button
                        key={inq._id}
                        onClick={() => handleSelectInquiry(inq._id)}
                        class={`p-4 rounded-2xl border text-left flex flex-col gap-2 transition-all cursor-pointer w-full ${
                          activeInqId === inq._id
                            ? 'bg-terracotta-50/60 border-terracotta-300 shadow-sm'
                            : 'bg-white border-craft-150 hover:bg-craft-50'
                        }`}
                      >
                        <div class="flex justify-between items-center w-full">
                          <span class="text-[10px] font-bold text-terracotta-700 bg-terracotta-50 px-2 py-0.5 rounded border border-terracotta-100 uppercase tracking-wider">
                            {inq.status}
                          </span>
                          <span class="text-[9px] text-craft-400">{new Date(inq.updatedAt).toLocaleDateString()}</span>
                        </div>
                        <h4 class="text-sm font-bold text-craft-900 truncate w-full">{inq.subject}</h4>
                        <p class="text-xs text-craft-550 font-medium">From: {inq.customer?.name}</p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div class="glass-panel rounded-3xl p-12 text-center text-craft-400 font-light w-full">
                    No inquiries received yet. When users request custom adjustments, they will appear here!
                  </div>
                )}
              </div>

              {/* Right Conversation thread */}
              {activeInqId && (
                <div class="lg:col-span-8 flex flex-col gap-4">
                  {loadingChat ? (
                    <Loader message="Opening custom commission thread..." />
                  ) : activeInq ? (
                    <div class="glass-panel rounded-3xl border border-craft-250/50 flex flex-col h-[520px] shadow-lg relative overflow-hidden bg-white">
                      
                      {/* Chat Header */}
                      <div class="p-5 border-b border-craft-100 flex items-center justify-between bg-craft-50">
                        <div class="text-left max-w-[200px]">
                          <h3 class="text-sm font-extrabold text-craft-900 truncate">{activeInq.subject}</h3>
                          <p class="text-xs text-craft-400 font-medium mt-0.5">Collector: {activeInq.customer?.name}</p>
                        </div>
                        
                        {/* Commission Decision Actions */}
                        <div class="flex items-center gap-2">
                          {activeInq.status === 'Pending' && (
                            <div class="flex gap-2">
                              <button
                                onClick={() => handleInquiryStatusUpdate('Approved')}
                                class="bg-green-600 hover:bg-green-700 text-white font-bold text-[10px] uppercase py-1 px-2.5 rounded-full cursor-pointer transition-all shadow-sm"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleInquiryStatusUpdate('Declined')}
                                class="bg-red-650 hover:bg-red-750 text-white font-bold text-[10px] uppercase py-1 px-2.5 rounded-full cursor-pointer transition-all shadow-sm"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                          {activeInq.status === 'Approved' && (
                            <button
                              onClick={() => handleInquiryStatusUpdate('Completed')}
                              class="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] uppercase py-1 px-2.5 rounded-full cursor-pointer transition-all shadow-sm"
                            >
                              Mark Completed
                            </button>
                          )}
                          {['Completed', 'Declined', 'Replied'].includes(activeInq.status) && (
                            <span class="text-xs font-bold text-terracotta-700 bg-terracotta-50 px-2.5 py-1 rounded-full border border-terracotta-100 uppercase">
                              {activeInq.status}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Chat Messages */}
                      <div class="flex-1 overflow-y-auto p-6 flex flex-col gap-4 bg-craft-50/20">
                        
                        {/* Initial message */}
                        <div class="flex gap-3 items-start self-start max-w-[80%] text-left">
                          <UserInitials name={activeInq.customer?.name} size="w-8 h-8" textClass="text-xs" />
                          <div class="p-3.5 bg-white border border-craft-150 rounded-2xl rounded-tl-none shadow-sm flex flex-col gap-1">
                            <span class="text-[9px] font-bold text-craft-400">{activeInq.customer?.name}</span>
                            <p class="text-xs text-craft-700 leading-relaxed font-light">{activeInq.message}</p>
                            <span class="text-[8px] text-craft-400 text-right self-end mt-1">{new Date(activeInq.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>

                        {/* Thread Replies */}
                        {activeInq.replies?.map((rep, index) => {
                          const isMe = rep.sender?._id === user._id || rep.sender === user._id;
                          return (
                            <div
                              key={index}
                              class={`flex gap-3 items-start max-w-[80%] text-left ${
                                isMe ? 'self-end flex-row-reverse' : 'self-start'
                              }`}
                            >
                              <UserInitials name={isMe ? user.name : activeInq.customer?.name} size="w-8 h-8" textClass="text-xs" />
                              <div
                                class={`p-3.5 rounded-2xl shadow-sm flex flex-col gap-1 border ${
                                  isMe
                                    ? 'bg-terracotta-600 border-terracotta-500 rounded-tr-none text-white'
                                    : 'bg-white border-craft-150 rounded-tl-none text-craft-700'
                                }`}
                              >
                                <span class={`text-[9px] font-bold ${isMe ? 'text-terracotta-100' : 'text-craft-400'}`}>
                                  {isMe ? 'You (Artisan)' : activeInq.customer?.name}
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

                      {/* Send Form input */}
                      <form onSubmit={handleSendReply} class="p-4 border-t border-craft-100 bg-white flex items-center gap-3">
                        <input
                          type="text"
                          placeholder="Type your response to the collector..."
                          value={replyMessage}
                          onChange={(e) => setReplyMessage(e.target.value)}
                          class="glass-input flex-grow py-2 px-4 rounded-xl text-sm border bg-craft-50"
                        />
                        <button
                          type="submit"
                          class="p-2.5 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white transition-all cursor-pointer"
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

        </main>

      </div>

      {/* 5. GORGEOUS ADD / EDIT PRODUCT MODAL OVERLAY */}
      {formOpen && (
        <div class="fixed inset-0 bg-craft-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div class="glass-panel w-full max-w-2xl rounded-3xl p-8 border shadow-2xl relative my-8 animate-fade-up bg-white text-left">
            
            <button
              onClick={() => setFormOpen(false)}
              class="absolute top-6 right-6 w-8 h-8 rounded-full bg-craft-50 hover:bg-craft-100 flex items-center justify-center text-craft-500 hover:text-craft-800 border transition-colors cursor-pointer"
            >
              &times;
            </button>

            <h3 class="text-xl font-bold text-craft-950 mb-6 flex items-center gap-2">
              <Palette class="w-5 h-5 text-terracotta-600" />
              {editProduct ? 'Edit Craft Listing Details' : 'Publish New Craft Listing'}
            </h3>

            {formSuccess && <div class="p-3 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-xl mb-4">{formSuccess}</div>}
            {formError && <div class="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl mb-4">{formError}</div>}

            <form onSubmit={handleProductSubmit} class="flex flex-col gap-4 text-xs font-medium">
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex flex-col gap-1.5">
                  <label class="text-craft-500 uppercase tracking-wider">Product Title *</label>
                  <input
                    type="text"
                    placeholder="Hand-Thrown Speckled Stoneware Vase"
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    class="glass-input w-full py-2 bg-white border border-craft-200 text-xs"
                  />
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-craft-500 uppercase tracking-wider">Medium Category *</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    class="glass-input w-full py-2.5 bg-white border border-craft-200 text-xs"
                  >
                    <option value="Pottery & Ceramics">Pottery & Ceramics</option>
                    <option value="Handwoven Textiles">Handwoven Textiles</option>
                    <option value="Woodwork & Carving">Woodwork & Carving</option>
                    <option value="Fine Jewelry">Fine Jewelry</option>
                    <option value="Leathercraft">Leathercraft</option>
                    <option value="Art & Decor">Art & Decor</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex flex-col gap-1.5">
                  <label class="text-craft-500 uppercase tracking-wider">Retail Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="68.00"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    class="glass-input w-full py-2 bg-white border border-craft-200 text-xs"
                  />
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-craft-500 uppercase tracking-wider">Initial Stock Batch *</label>
                  <input
                    type="number"
                    placeholder="5"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    class="glass-input w-full py-2 bg-white border border-craft-200 text-xs"
                  />
                </div>
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-craft-500 uppercase tracking-wider">Visual Showcase Asset (Image URL) *</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  class="glass-input w-full py-2 bg-white border border-craft-200 text-xs"
                />
                
                {/* Visual Asset Library selector */}
                <div class="flex flex-col gap-1.5 mt-2 bg-craft-50 p-3.5 rounded-2xl border">
                  <span class="text-[10px] text-craft-400 uppercase tracking-wider">Curated High-Res Studio Library</span>
                  <div class="grid grid-cols-6 gap-2 mt-1">
                    {assetGallery.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setPImageUrl(img.url)}
                        class={`aspect-square rounded-lg overflow-hidden border transition-all hover:scale-105 cursor-pointer ${
                          pImageUrl === img.url ? 'border-terracotta-500 ring-2 ring-terracotta-200' : 'border-craft-200'
                        }`}
                        title={img.name}
                      >
                        <img src={img.url} class="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex flex-col gap-1.5">
                  <label class="text-craft-500 uppercase tracking-wider">Materials Used (Comma-separated)</label>
                  <input
                    type="text"
                    placeholder="Red Clay, Matte Ash Glaze"
                    value={pMaterials}
                    onChange={(e) => setPMaterials(e.target.value)}
                    class="glass-input w-full py-2 bg-white border border-craft-200 text-xs"
                  />
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-craft-500 uppercase tracking-wider">Dimensions (e.g. 5" W x 8" H)</label>
                  <input
                    type="text"
                    placeholder='4.5" W x 8.0" H'
                    value={pDimensions}
                    onChange={(e) => setPDimensions(e.target.value)}
                    class="glass-input w-full py-2 bg-white border border-craft-200 text-xs"
                  />
                </div>
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-craft-500 uppercase tracking-wider">The Craft & Process Description *</label>
                <textarea
                  rows="3"
                  placeholder="Detail the firing techniques, custom timber sourcing, raw carving process, or natural dyeing methods used to design this treasure..."
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  class="glass-input w-full bg-white border border-craft-200 text-xs"
                />
              </div>

              <div class="flex items-center justify-between pt-2 border-t border-craft-100">
                <div class="flex flex-col">
                  <span class="text-xs font-bold text-craft-900">Custom Commissions Available</span>
                  <span class="text-[10px] text-craft-400 font-light">Can customers request customized engravings/glazes on this item?</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPCustomizable(!pCustomizable)}
                  class={`w-10 h-6 rounded-full p-1 transition-all cursor-pointer ${
                    pCustomizable ? 'bg-terracotta-600 justify-end flex' : 'bg-craft-200 justify-start flex'
                  }`}
                >
                  <span class="w-4 h-4 bg-white rounded-full shadow-sm" />
                </button>
              </div>

              <button
                type="submit"
                class="btn-primary w-full justify-center font-bold mt-4"
              >
                {editProduct ? 'Publish Changes' : 'Publish to Marketplace'}
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default ArtisanDashboard;
