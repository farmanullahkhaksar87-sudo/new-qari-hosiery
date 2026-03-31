import React, { useState, useMemo, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, addDoc } from 'firebase/firestore';
import { 
  ShoppingCart, Search, Menu, X, Star, Trash2, ArrowLeft, 
  CheckCircle, Home, Plus, Minus, CreditCard, Truck, Settings, UploadCloud
} from 'lucide-react';

// --- 1. Firebase Configuration ---
// یہاں اپنی فائر بیس کی اصل کنفیگریشن (Config) پیسٹ کریں
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- Constants ---
const DELIVERY_CHARGE = 250; 
const categories = ['All', 'Vests', 'Caps', 'Trousers', 'Undergarments', 'Accessories'];

// --- Main App Component ---
export default function App() {
  const [view, setView] = useState('home'); // 'home', 'cart', 'checkout', 'success', 'admin'
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // --- Fetch Products from Firebase ---
  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "products"));
      const productsList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsList);
    } catch (error) {
      console.error("Error fetching products: ", error);
      showToast("Error loading products. Check your Firebase Config.");
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Toast Notification
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // --- Cart Functions ---
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    showToast(`${product.name} added to cart!`);
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId, delta) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === productId) {
          const newQuantity = item.quantity + delta;
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
        }
        return item;
      })
    );
  };

  const getCartSubtotal = () => cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const getCartItemsCount = () => cart.reduce((count, item) => count + item.quantity, 0);
  const getGrandTotal = () => getCartSubtotal() > 0 ? getCartSubtotal() + DELIVERY_CHARGE : 0;

  // --- Filtered Products ---
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch = product.name?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, searchQuery, selectedCategory]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(price);
  };

  // --- Navbar Component ---
  const Navbar = () => (
    <nav className="bg-emerald-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden mr-2 p-2 rounded-md hover:bg-emerald-600">
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => setView('home')}>
              <ShoppingCart className="h-6 w-6 sm:h-8 sm:w-8 mr-2 text-emerald-300" />
              <span className="font-bold text-lg sm:text-xl tracking-tight">New Qari Hosiery</span>
            </div>
          </div>

          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full text-gray-900">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 rounded-lg leading-5 bg-emerald-50 focus:bg-white focus:ring-2 focus:ring-emerald-500"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); if (view !== 'home') setView('home'); }}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <button onClick={() => setView('admin')} className="text-emerald-100 hover:text-white flex items-center text-sm font-medium">
              <Settings size={20} className="mr-1" /> <span className="hidden sm:inline">Admin</span>
            </button>
            
            <button onClick={() => setView('cart')} className="relative p-2 rounded-full hover:bg-emerald-600">
              <ShoppingCart size={24} />
              {getCartItemsCount() > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                  {getCartItemsCount()}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Search Bar */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-emerald-800 px-4 pt-2 pb-4 space-y-3">
           <div className="relative w-full text-gray-900">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 rounded-lg leading-5 bg-emerald-50 focus:bg-white"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); if (view !== 'home') setView('home'); }}
              />
            </div>
            <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => {
                  setSelectedCategory(category);
                  setIsMobileMenuOpen(false);
                  if (view !== 'home') setView('home');
                }}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === category
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-emerald-700 text-emerald-100 border border-emerald-600'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );

  // --- Admin Add Product Component ---
  const AdminView = () => {
    const [newProduct, setNewProduct] = useState({
      name: '', price: '', category: 'Vests', image: '', description: '', rating: 5, reviews: 0
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleAddProduct = async (e) => {
      e.preventDefault();
      setIsSaving(true);
      try {
        await addDoc(collection(db, "products"), {
          ...newProduct,
          price: Number(newProduct.price),
          rating: Number(newProduct.rating),
          reviews: Number(newProduct.reviews)
        });
        showToast("Product successfully added to database!");
        setNewProduct({ name: '', price: '', category: 'Vests', image: '', description: '', rating: 5, reviews: 0 });
        fetchProducts(); 
      } catch (error) {
        console.error("Error adding document: ", error);
        showToast("Error adding product.");
      }
      setIsSaving(false);
    };

    return (
      <div className="max-w-3xl mx-auto px-4 py-8 animate-fadeIn">
        <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md border border-gray-200">
          <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
            <UploadCloud className="mr-2 text-emerald-600" /> Add New Product
          </h2>
          <form onSubmit={handleAddProduct} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Product Name</label>
                <input required type="text" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="mt-1 w-full px-4 py-2 border rounded-md" placeholder="e.g. Cotton Vest" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Price (PKR)</label>
                <input required type="number" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="mt-1 w-full px-4 py-2 border rounded-md" placeholder="e.g. 500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} className="mt-1 w-full px-4 py-2 border rounded-md">
                  {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Image URL</label>
                <input required type="url" value={newProduct.image} onChange={e => setNewProduct({...newProduct, image: e.target.value})} placeholder="https://..." className="mt-1 w-full px-4 py-2 border rounded-md" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea required rows="3" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="mt-1 w-full px-4 py-2 border rounded-md" placeholder="Product details..."></textarea>
            </div>
            <button type="submit" disabled={isSaving} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-bold disabled:bg-emerald-400 transition-colors">
              {isSaving ? 'Saving to Database...' : 'Add Product to Store'}
            </button>
          </form>
        </div>
      </div>
    );
  };

  // --- Home View Component ---
  const HomeView = () => (
    <div className="animate-fadeIn">
      <div className="bg-emerald-50 py-10 px-4 mb-8 border-b border-emerald-100">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-emerald-900 mb-4">New Qari Hosiery Store</h1>
          <p className="mt-3 max-w-md mx-auto text-base text-gray-600 sm:text-lg">Premium Quality Wholesale & Retail Hosiery Products.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-12">
        {/* Desktop Categories */}
        <div className="hidden md:flex justify-center flex-wrap gap-4 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2 rounded-full font-medium shadow-sm transition-colors ${selectedCategory === category ? 'bg-emerald-600 text-white' : 'bg-white text-gray-700 hover:bg-emerald-50'}`}
            >
              {category}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-emerald-600 font-bold text-xl animate-pulse">
            Loading products from database...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div key={product.id} className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col border border-gray-100 hover:shadow-lg transition-shadow">
                  <div className="relative h-48 overflow-hidden bg-gray-100">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded-md text-xs font-bold text-emerald-600">{product.category}</div>
                  </div>
                  <div className="p-5 flex flex-col flex-grow">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{product.name}</h3>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{product.description}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <span className="text-xl font-extrabold text-emerald-700">{formatPrice(product.price)}</span>
                      <button onClick={() => addToCart(product)} className="bg-emerald-600 text-white p-2 rounded-full hover:bg-emerald-700 transition-colors">
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
                <UploadCloud className="mx-auto h-16 w-16 text-emerald-200 mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">No Products Yet!</h3>
                <p className="text-gray-500 mb-4">Your store is empty. Go to the Admin panel to add your first product.</p>
                <button onClick={() => setView('admin')} className="bg-emerald-600 text-white px-6 py-2 rounded-md font-medium">Go to Admin Panel</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  // --- Cart View Component ---
  const CartView = () => (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      <div className="flex items-center mb-8 border-b pb-4">
        <button onClick={() => setView('home')} className="text-emerald-600 hover:text-emerald-800 mr-4 flex items-center font-medium">
          <ArrowLeft size={20} className="mr-1" /> Back
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 border-l-2 pl-4 border-gray-300">Your Cart</h1>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-gray-100">
          <ShoppingCart className="mx-auto h-16 w-16 text-gray-300 mb-4" />
          <h2 className="text-2xl font-medium text-gray-900 mb-2">Your cart is empty</h2>
          <button onClick={() => setView('home')} className="mt-4 px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700">
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-grow">
            <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
              <ul className="divide-y divide-gray-200">
                {cart.map((item) => (
                  <li key={item.id} className="p-4 flex flex-col sm:flex-row items-center">
                    <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-md border border-gray-200 mb-4 sm:mb-0" />
                    <div className="sm:ml-6 flex-1 text-center sm:text-left w-full">
                      <div className="flex flex-col sm:flex-row justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                          <p className="text-sm text-gray-500">{item.category}</p>
                        </div>
                        <p className="text-lg font-bold text-emerald-700 mt-2 sm:mt-0">{formatPrice(item.price)}</p>
                      </div>
                      <div className="flex justify-between items-center mt-4">
                        <div className="flex items-center border border-gray-300 rounded-md">
                          <button onClick={() => updateQuantity(item.id, -1)} className="p-1 sm:p-2 text-gray-600 hover:bg-gray-100 rounded-l-md"><Minus size={16} /></button>
                          <span className="px-4 font-medium">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="p-1 sm:p-2 text-gray-600 hover:bg-gray-100 rounded-r-md"><Plus size={16} /></button>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-700 p-2 flex items-center text-sm font-medium">
                          <Trash2 size={18} className="mr-1" /> Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="w-full lg:w-80 flex-shrink-0">
            <div className="bg-gray-50 rounded-lg shadow-sm border border-gray-200 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-4">Order Summary</h2>
              <div className="space-y-4 mb-6 text-gray-700">
                <div className="flex justify-between"><span>Items Total</span><span>{formatPrice(getCartSubtotal())}</span></div>
                <div className="flex justify-between"><span>Delivery</span><span className="text-emerald-700">+{formatPrice(DELIVERY_CHARGE)}</span></div>
              </div>
              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="flex justify-between items-center"><span className="text-lg font-bold text-gray-900">Total</span><span className="text-2xl font-extrabold text-emerald-700">{formatPrice(getGrandTotal())}</span></div>
              </div>
              <button onClick={() => setView('checkout')} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-bold shadow-md">Proceed to Checkout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // --- Checkout View Component ---
  const CheckoutView = () => {
    const [formData, setFormData] = useState({ name: '', phone: '', address: '', city: '' });
    const handleSubmit = (e) => { e.preventDefault(); setCart([]); setView('success'); };
    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="flex items-center mb-8 border-b pb-4">
          <button onClick={() => setView('cart')} className="text-emerald-600 hover:text-emerald-800 mr-4 flex items-center font-medium">
            <ArrowLeft size={20} className="mr-1" /> Back
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 border-l-2 pl-4 border-gray-300">Checkout</h1>
        </div>
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-grow bg-white p-6 md:p-8 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center"><Truck className="mr-2 text-emerald-600" /> Delivery Details</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-6 mb-6">
                <div><label className="block text-sm font-medium mb-1">Full Name *</label><input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" /></div>
                <div><label className="block text-sm font-medium mb-1">Phone Number *</label><input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" /></div>
                <div><label className="block text-sm font-medium mb-1">City *</label><input required type="text" name="city" value={formData.city} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" /></div>
                <div><label className="block text-sm font-medium mb-1">Complete Address *</label><textarea required name="address" rows="3" value={formData.address} onChange={handleChange} className="w-full px-4 py-2 border rounded-md"></textarea></div>
              </div>
              <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center mt-8 border-t pt-6"><CreditCard className="mr-2 text-emerald-600" /> Payment Method</h2>
              <div className="bg-emerald-50 border border-emerald-200 rounded-md p-4 mb-8">
                <div className="flex items-center"><input id="cod" type="radio" checked readOnly className="h-4 w-4 text-emerald-600" /><label htmlFor="cod" className="ml-3 text-sm font-medium text-emerald-900">Cash on Delivery</label></div>
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-lg font-bold text-lg shadow-md">Confirm Order ({formatPrice(getGrandTotal())})</button>
            </form>
          </div>
          <div className="w-full md:w-80 flex-shrink-0">
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4 pb-2 border-b">Your Order</h3>
              <ul className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-2">
                {cart.map(item => (
                  <li key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 truncate mr-2">{item.quantity}x {item.name}</span>
                    <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-gray-600">Subtotal:</span><span className="font-medium">{formatPrice(getCartSubtotal())}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-600">Delivery:</span><span className="font-medium text-emerald-700">+{formatPrice(DELIVERY_CHARGE)}</span></div>
                <div className="flex justify-between items-center pt-2 border-t mt-2"><span className="font-bold">Total:</span><span className="text-xl font-bold text-emerald-700">{formatPrice(getGrandTotal())}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const SuccessView = () => (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-sm p-10 border border-gray-100">
        <CheckCircle className="mx-auto h-20 w-20 text-emerald-500 mb-6" />
        <h1 className="text-3xl font-extrabold text-gray-900 mb-4">Order Placed!</h1>
        <p className="text-gray-600 mb-8">Thank you! Your order has been recorded successfully.</p>
        <button onClick={() => setView('home')} className="inline-flex items-center px-8 py-3 rounded-md text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm"><Home className="mr-2" size={20} /> Go to Homepage</button>
      </div>
    </div>
  );

  return (
    <div dir="ltr" className="min-h-screen bg-gray-50 font-sans text-left">
      <Navbar />
      {toastMessage && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-emerald-800 text-white px-6 py-3 rounded-full shadow-lg flex items-center">
            <CheckCircle size={20} className="mr-2 text-emerald-300" />
            <span className="font-medium whitespace-nowrap">{toastMessage}</span>
          </div>
        </div>
      )}
      <main className="min-h-[calc(100vh-80px)]">
        {view === 'home' && <HomeView />}
        {view === 'admin' && <AdminView />}
        {view === 'cart' && <CartView />}
        {view === 'checkout' && <CheckoutView />}
        {view === 'success' && <SuccessView />}
      </main>
    </div>
  );
}
