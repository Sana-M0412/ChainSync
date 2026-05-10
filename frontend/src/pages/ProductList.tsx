import React, { useState, useEffect } from 'react';
import { 
  Boxes, 
  Search, 
  Filter, 
  ChevronRight, 
  Loader2, 
  MapPin, 
  Tag, 
  Building2,
  TrendingUp,
  ExternalLink,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { blockchainService } from '../services/api';
import { Product } from '../types';
import { useNavigate } from 'react-router-dom';
import { cn } from '../utils/cn';

const ProductList: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await blockchainService.getAllProducts();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.warn('API error, using mock data');
        setProducts([
          { productID: 'PRD-001', productName: 'Premium Textile', manufacturer: 'EcoFab Inc', owner: 'EcoFab Inc', location: 'Warehouse A', status: 'In Transit', timestamp: new Date().toISOString() },
          { productID: 'PRD-002', productName: 'Raw Silk', manufacturer: 'Silk Route', owner: 'Logistics Co', location: 'Port B', status: 'In Transit', timestamp: new Date().toISOString() },
          { productID: 'PRD-003', productName: 'Cotton Yarn', manufacturer: 'Global Cottons', owner: 'Global Cottons', location: 'Factory 1', status: 'Produced', timestamp: new Date().toISOString() },
          { productID: 'PRD-004', productName: 'Linen Roll', manufacturer: 'EcoFab Inc', owner: 'Retailer X', location: 'Store 5', status: 'Delivered', timestamp: new Date().toISOString() },
          { productID: 'PRD-005', productName: 'Velvet Fabric', manufacturer: 'Silk Route', owner: 'Logistics Co', location: 'Port B', status: 'Arrived at Port', timestamp: new Date().toISOString() },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = (products || []).filter(p => {
    const matchesSearch = (p.productName || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.productID || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statuses = ['All', ...new Set((products || []).map(p => p.status))];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight italic">Asset Inventory</h1>
          <p className="text-slate-500">Comprehensive list of all products registered on the blockchain.</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
           <button 
             onClick={() => navigate('/register')}
             className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-[14px] text-sm font-bold shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all"
           >
              <Plus size={18} />
              Register New
           </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-2 relative group">
          <input 
            type="text" 
            placeholder="Search by ID or Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none transition-all font-medium"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={20} />
        </div>
        
        <div className="relative">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full appearance-none pl-12 pr-4 py-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm focus:border-slate-900 outline-none cursor-pointer font-medium"
          >
            {statuses.map(s => <option key={s} value={s}>{s} Status</option>)}
          </select>
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        </div>

        <div className="flex items-center justify-center bg-slate-100/50 rounded-2xl border border-slate-100 px-4">
           <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">
             Results: <span className="text-slate-900">{filteredProducts.length}</span>
           </span>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-4">
            <Loader2 className="animate-spin text-slate-900" size={48} />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hydrating Ledger State...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Identity</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Manufacturer</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Current Location</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((p, idx) => (
                  <motion.tr 
                    key={p.productID}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="group hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/track?id=${p.productID}`)}
                  >
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-4">
                          <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-slate-900 group-hover:text-white transition-all">
                             <Tag size={20} />
                          </div>
                          <div>
                             <p className="text-sm font-bold text-slate-900 uppercase italic italic leading-none">{p.productName}</p>
                             <p className="text-[10px] font-mono text-slate-400 mt-1">{p.productID}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-2">
                          <Building2 size={16} className="text-slate-300" />
                          <span className="text-sm font-semibold text-slate-700">{p.manufacturer}</span>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-slate-300" />
                          <span className="text-sm text-slate-600 font-medium">{p.location}</span>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex justify-center">
                          <span className={cn(
                             "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm",
                             p.status === 'Delivered' ? "bg-emerald-500 text-white" : 
                             p.status === 'In Transit' ? "bg-blue-600 text-white" : 
                             "bg-slate-200 text-slate-600"
                          )}>
                             {p.status}
                          </span>
                       </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <button className="p-2 text-slate-300 group-hover:text-slate-900 transition-colors">
                          <ChevronRight size={20} />
                       </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-40 gap-4 opacity-50">
             <Boxes size={64} className="text-slate-200" />
             <p className="text-sm font-bold text-slate-400 uppercase tracking-widest italic">No assets found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;
