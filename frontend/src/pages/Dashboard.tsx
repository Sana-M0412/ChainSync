import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ReChartsTooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  AreaChart,
  Area
} from 'recharts';
import { 
  Plus, 
  Boxes, 
  Truck, 
  CheckCircle2, 
  TrendingUp, 
  Activity,
  History,
  ExternalLink,
  ArrowUpRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { blockchainService } from '../services/api';
import { Product, TransactionSummary } from '../types';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

const StatCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm transition-all"
  >
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      {trend && (
        <span className="flex items-center gap-1 text-emerald-600 text-sm font-bold bg-emerald-50 px-2 py-1 rounded-lg">
          <TrendingUp size={14} />
          {trend}
        </span>
      )}
    </div>
    <div>
      <p className="text-slate-500 text-sm font-medium uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
    </div>
  </motion.div>
);

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data for charts
  const volumeData = [
    { name: 'Mon', count: 12 },
    { name: 'Tue', count: 18 },
    { name: 'Wed', count: 15 },
    { name: 'Thu', count: 25 },
    { name: 'Fri', count: 20 },
    { name: 'Sat', count: 10 },
    { name: 'Sun', count: 8 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const allProducts = await blockchainService.getAllProducts();
        setProducts(Array.isArray(allProducts) ? allProducts : []);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
        // Using mock data if API fails for demo purposes
        setProducts([
          { productID: 'PRD-001', productName: 'Premium Textile', manufacturer: 'EcoFab Inc', owner: 'EcoFab Inc', location: 'Warehouse A', status: 'In Transit', timestamp: new Date().toISOString() },
          { productID: 'PRD-002', productName: 'Raw Silk', manufacturer: 'Silk Route', owner: 'Logistics Co', location: 'Port B', status: 'Processed', timestamp: new Date().toISOString() },
          { productID: 'PRD-003', productName: 'Cotton Yarn', manufacturer: 'Global Cottons', owner: 'Global Cottons', location: 'Factory 1', status: 'Produced', timestamp: new Date().toISOString() },
          { productID: 'PRD-004', productName: 'Linen Roll', manufacturer: 'EcoFab Inc', owner: 'Retailer X', location: 'Store 5', status: 'Delivered', timestamp: new Date().toISOString() },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = [
    { title: 'Total Assets', value: (products || []).length, icon: Boxes, color: 'bg-slate-900', trend: '+12%' },
    { title: 'In Transit', value: (products || []).filter(p => p?.status === 'In Transit').length, icon: Truck, color: 'bg-blue-600', trend: '+5%' },
    { title: 'Verified Delivery', value: (products || []).filter(p => p?.status === 'Delivered').length, icon: CheckCircle2, color: 'bg-emerald-600', trend: '+8%' },
    ...(user?.role === 'DISTRIBUTOR' || user?.role === 'RETAILER' || user?.role === 'ADMIN' ? [
      { 
        title: 'Shipment Updates', 
        value: (products || []).filter(p => p?.status !== 'Delivered' && p?.status !== 'Produced').length, 
        icon: AlertCircle, 
        color: 'bg-orange-500',
        trend: 'Pending'
      }
    ] : [
      { title: 'Active Txns', value: '1.2k', icon: Activity, color: 'bg-slate-500' }
    ]),
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-widest border border-slate-200">
               {user?.role} Portal
             </span>
             {user?.role === 'ADMIN' && (
               <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded text-[10px] font-bold uppercase tracking-widest border border-red-100">
                 Root Access
               </span>
             )}
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            Welcome, {user?.username}
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          </h1>
          <p className="text-slate-500">You are monitoring the {user?.role.toLowerCase()} node of the global supply chain ledger.</p>
        </div>
        <div className="flex gap-3">
           <button className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-slate-50 transition-colors">
              <History size={16} />
              Export Report
           </button>
           <button 
              onClick={() => {
                if (user?.role === 'MANUFACTURER') navigate('/register');
                else if (user?.role === 'DISTRIBUTOR' || user?.role === 'RETAILER') navigate('/shipment');
                else navigate('/transfer');
              }}
              className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200">
              <Plus size={16} />
              New Transaction
           </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm"
        >
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-slate-900 text-lg">Transaction Volume</h3>
            <select className="text-sm bg-slate-50 border-none rounded-lg font-semibold px-3 py-1 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                   dataKey="name" 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fill: '#64748b', fontSize: 12 }} 
                   dy={10}
                />
                <YAxis 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fill: '#64748b', fontSize: 12 }} 
                />
                <ReChartsTooltip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Area 
                   type="monotone" 
                   dataKey="count" 
                   stroke="#0f172a" 
                   strokeWidth={3}
                   fillOpacity={1} 
                   fill="url(#colorCount)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm"
        >
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-bold text-slate-900 text-lg">Asset Lifecycle Distribution</h3>
            <div className="flex items-center gap-2">
               <div className="flex items-center gap-1">
                 <span className="w-2 h-2 rounded-full bg-slate-900"></span>
                 <span className="text-[10px] text-slate-400 font-bold uppercase">Produced</span>
               </div>
               <div className="flex items-center gap-1">
                 <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                 <span className="text-[10px] text-slate-400 font-bold uppercase">Transit</span>
               </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                   dataKey="name" 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fill: '#64748b', fontSize: 12 }} 
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <ReChartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Bar 
                   dataKey="count" 
                   fill="#0f172a" 
                   radius={[6, 6, 0, 0]} 
                   barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Recent Transactions Table */}
      <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Immutable Ledger Entries</h3>
              <p className="text-sm text-slate-500">Most recent state transitions verified on-chain.</p>
            </div>
            <button className="text-slate-900 text-sm font-bold flex items-center gap-1 hover:underline">
               View Explorer <ArrowUpRight size={16} />
            </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Asset ID</th>
                <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Product Name</th>
                <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Current Owner</th>
                <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(products || []).slice(0, 5).map((product) => (
                <tr key={product.productID} className="hover:bg-slate-50 transition-colors group cursor-pointer">
                  <td className="px-8 py-5 text-sm font-mono font-bold text-slate-900">{product.productID}</td>
                  <td className="px-8 py-5">
                    <span className="text-sm font-semibold text-slate-900">{product.productName}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-sm text-slate-600">{product.owner}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase transition-transform group-hover:scale-105 ${
                      product.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' : 
                      product.status === 'In Transit' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <button className="text-slate-400 hover:text-slate-900 transition-colors">
                       <ExternalLink size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
