import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProducts, saveProducts, getAllOrders, updateOrderStatus } from '../utils';
import { Product, Order, User } from '../types';
import {
  Package, ShoppingBag, Users, TrendingUp, Plus, Edit2, Trash2,
  Search, X, Check, AlertCircle, BarChart2, Eye,
} from 'lucide-react';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'users';

interface ProductForm {
  name: string;
  price: number;
  originalPrice: number;
  category: string;
  description: string;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  tags: string[];
  featured: boolean;
  brand: string;
  sku: string;
}

const EMPTY_FORM: ProductForm = {
  name: '', price: 0, originalPrice: 0, category: 'Electronics',
  description: '', images: [], rating: 4.0, reviewCount: 0,
  stock: 10, tags: [], featured: false, brand: '', sku: '',
};

const AdminPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [storedUsers, setStoredUsers] = useState<User[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductForm>(EMPTY_FORM);
  const [imageInput, setImageInput] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!currentUser) { navigate('/login'); return; }
    if (currentUser.role !== 'admin') { navigate('/'); return; }
  }, [currentUser, navigate]);

  useEffect(() => {
    setProducts(getProducts());
    setOrders(getAllOrders());
    const raw = localStorage.getItem('shopverse_users');
    if (raw) setStoredUsers(JSON.parse(raw));
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const outOfStock = products.filter(p => p.stock === 0).length;

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData(EMPTY_FORM);
    setImageInput('');
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name, price: product.price,
      originalPrice: product.originalPrice ?? 0,
      category: product.category, description: product.description,
      images: product.images, rating: product.rating,
      reviewCount: product.reviewCount, stock: product.stock,
      tags: product.tags, featured: product.featured,
      brand: product.brand, sku: product.sku,
    });
    setImageInput(product.images[0] || '');
    setFormErrors({});
    setShowModal(true);
  };

  // BUG #26: NO confirmation dialog — instant delete
  const handleDelete = (id: number) => {
    const updated = products.filter(p => p.id !== id);
    saveProducts(updated);
    setProducts(updated);
    showSuccess('Product deleted.');
  };

  const validateForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = 'Name is required';
    // BUG #27: no minimum price validation (negatives allowed)
    if (isNaN(Number(formData.price))) errs.price = 'Valid price required';
    if (!formData.category) errs.category = 'Category is required';
    // BUG #28: no image URL validation
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    const images = imageInput.trim() ? [imageInput.trim()] : formData.images;
    const allProducts = getProducts();
    if (editingProduct) {
      const updated = allProducts.map(p => p.id === editingProduct.id ? { ...p, ...formData, images } : p);
      saveProducts(updated); setProducts(updated);
      showSuccess('Product updated.');
    } else {
      const maxId = allProducts.reduce((m, p) => Math.max(m, p.id), 0);
      const newP: Product = { ...formData, id: maxId + 1, images, sku: formData.sku || `SKU-${maxId + 1}`, brand: formData.brand || 'Generic' };
      const updated = [...allProducts, newP];
      saveProducts(updated); setProducts(updated);
      showSuccess('Product added.');
    }
    setShowModal(false);
  };

  const filteredOrders = orders.filter(o =>
    o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
    o.shippingAddress.city.toLowerCase().includes(orderSearch.toLowerCase())
  );

  // BUG #29: resets state including search filter
  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    updateOrderStatus(orderId, newStatus);
    setOrders(getAllOrders());
    showSuccess(`Order ${orderId} updated.`);
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const categories = ['Electronics', 'Furniture', 'Sports', 'Kitchen', 'Accessories', 'Home'];
  const statusOptions: Order['status'][] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  const statusColor: Record<Order['status'], string> = {
    pending: 'bg-yellow-100 text-yellow-800', processing: 'bg-blue-100 text-blue-800',
    shipped: 'bg-purple-100 text-purple-800', delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  if (!currentUser || currentUser.role !== 'admin') return null;

  const TabBtn = ({ id, label }: { id: AdminTab; label: string }) => (
    <button onClick={() => setActiveTab(id)}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === id ? 'bg-primary-600 text-white' : 'text-gray-600 hover:text-gray-900'}`}>
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center"><BarChart2 className="w-5 h-5 text-white" /></div>
            <span className="font-display font-bold text-gray-900">ShopVerse Admin</span>
          </div>
          <div className="flex items-center gap-4">
            {successMsg && <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-1.5 rounded-full"><Check className="w-4 h-4" />{successMsg}</div>}
            <button onClick={() => navigate('/')} className="text-sm text-gray-500 hover:text-gray-900">← Back to Store</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-1 mb-8 bg-white rounded-xl p-1 border border-gray-200 w-fit">
          <TabBtn id="dashboard" label="Dashboard" />
          <TabBtn id="products" label="Products" />
          <TabBtn id="orders" label="Orders" />
          <TabBtn id="users" label="Users" />
        </div>

        {/* DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900 mb-6">Dashboard Overview</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { label: 'Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: TrendingUp, color: 'bg-green-500', sub: '+12.5%' },
                { label: 'Orders', value: String(orders.length), icon: ShoppingBag, color: 'bg-blue-500', sub: 'Total orders' },
                { label: 'Products', value: String(products.length), icon: Package, color: 'bg-purple-500', sub: `${outOfStock} out of stock` },
                { label: 'Users', value: String(storedUsers.length), icon: Users, color: 'bg-orange-500', sub: 'Registered' },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 ${s.color} rounded-xl flex items-center justify-center`}><s.icon className="w-6 h-6 text-white" /></div>
                    <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">{s.sub}</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">{s.value}</div>
                  <div className="text-sm text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-100"><h3 className="font-semibold text-gray-900">Recent Orders</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>{['Order ID','City','Date','Total','Status'].map(h => <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.slice(0, 5).map(o => (
                      <tr key={o.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-mono text-primary-600">{o.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{o.shippingAddress.city}, {o.shippingAddress.state}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">${o.total.toFixed(2)}</td>
                        <td className="px-6 py-4"><span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusColor[o.status]}`}>{o.status}</span></td>
                      </tr>
                    ))}
                    {orders.length === 0 && <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No orders yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {activeTab === 'products' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-display font-bold text-gray-900">Products</h2>
              <button onClick={openAddModal} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <div className="relative max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="text" placeholder="Search products..." value={productSearch} onChange={e => setProductSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>{['Product','Category','Price','Stock','Rating','Actions'].map(h => <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredProducts.map(p => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100"
                              onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/40'; }} />
                            <div>
                              <div className="text-sm font-medium text-gray-900 max-w-xs truncate">{p.name}</div>
                              <div className="text-xs text-gray-400">{p.sku}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{p.category}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">${p.price.toFixed(2)}</td>
                        <td className="px-6 py-4"><span className={`text-sm font-medium ${p.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>{p.stock > 0 ? p.stock : 'Out of Stock'}</span></td>
                        <td className="px-6 py-4 text-sm text-gray-600">⭐ {p.rating}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button onClick={() => openEditModal(p)} className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Edit"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete product"><Trash2 className="w-4 h-4" /></button>
                            <button onClick={() => navigate(`/products/${p.id}`)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="View"><Eye className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400">No products found</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {activeTab === 'orders' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-display font-bold text-gray-900">Orders</h2>
              <div className="text-sm text-gray-500">{orders.length} total orders</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <div className="relative max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="text" placeholder="Search by order ID or city..." value={orderSearch} onChange={e => setOrderSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>{['Order ID','Shipping To','Items','Date','Total','Status','Update'].map(h => <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredOrders.map(o => (
                      <tr key={o.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-mono text-primary-600">{o.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{o.shippingAddress.city}, {o.shippingAddress.state}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{o.items.length}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">${o.total.toFixed(2)}</td>
                        <td className="px-6 py-4"><span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusColor[o.status]}`}>{o.status}</span></td>
                        <td className="px-6 py-4">
                          <select value={o.status} onChange={e => handleStatusChange(o.id, e.target.value as Order['status'])}
                            className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500">
                            {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400">No orders found</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {activeTab === 'users' && (
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900 mb-6">Users</h2>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>{['User','Email','Role','Phone','Joined'].map(h => <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {storedUsers.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-sm">{u.firstName?.[0]}{u.lastName?.[0]}</div>
                            <span className="text-sm font-medium text-gray-900">{u.firstName} {u.lastName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-700'}`}>{u.role}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{u.phone || '—'}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PRODUCT MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
              <h3 className="text-lg font-display font-bold text-gray-900">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                  <input type="text" value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                    className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${formErrors.name ? 'border-red-400' : 'border-gray-200'}`}
                    placeholder="e.g., Wireless Headphones" />
                  {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                  <input type="number" value={formData.price} onChange={e => setFormData(f => ({ ...f, price: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Original Price</label>
                  <input type="number" value={formData.originalPrice || ''} onChange={e => setFormData(f => ({ ...f, originalPrice: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select value={formData.category} onChange={e => setFormData(f => ({ ...f, category: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                  <input type="text" value={formData.brand} onChange={e => setFormData(f => ({ ...f, brand: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="e.g., Sony" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                  <input type="number" value={formData.stock} onChange={e => setFormData(f => ({ ...f, stock: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rating (0–5)</label>
                  <input type="number" value={formData.rating} onChange={e => setFormData(f => ({ ...f, rating: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" min="0" max="5" step="0.1" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <input type="text" value={imageInput} onChange={e => setImageInput(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="https://example.com/product-image.jpg" />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="featured" checked={formData.featured} onChange={e => setFormData(f => ({ ...f, featured: e.target.checked }))} className="w-4 h-4 text-primary-600 rounded" />
                  <label htmlFor="featured" className="text-sm font-medium text-gray-700">Featured product</label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea value={formData.description} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} rows={3}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
                </div>
              </div>
              {Object.keys(formErrors).length > 0 && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-4 py-3 rounded-lg">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />Please fix the errors above.
                </div>
              )}
            </div>
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg">{editingProduct ? 'Save Changes' : 'Add Product'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
