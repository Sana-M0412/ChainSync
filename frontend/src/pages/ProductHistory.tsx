import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  History, 
  Search, 
  Loader2, 
  ShieldCheck, 
  ArrowDown, 
  ArrowRight,
  ExternalLink,
  Calendar,
  Clock,
  User,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Truck,
  Package,
  Factory,
  Box,
  ChevronRight
} from 'lucide-react';
import { blockchainService } from '../services/api';
import { ProductHistory, Product } from '../types';
import { format } from 'date-fns';
import { cn } from '../utils/cn';

const getStatusIcon = (status: string) => {
  const s = status.toLowerCase();
  if (s.includes('produced')) return <Factory size={16} className="text-amber-500" />;
  if (s.includes('transit')) return <Truck size={16} className="text-blue-500" />;
  if (s.includes('delivered')) return <CheckCircle2 size={16} className="text-emerald-500" />;
  if (s.includes('port')) return <Box size={16} className="text-indigo-500" />;
  if (s.includes('warehouse')) return <Package size={16} className="text-orange-500" />;
  return <ChevronRight size={16} className="text-slate-400" />;
};

const TimelineItem = ({ history, isFirst, isLast }: { history: ProductHistory, isFirst?: boolean, isLast?: boolean }) => {
  const { value, timestamp, txId } = history;
  
  return (
    <div className="relative pl-10 pb-12 group last:pb-0">
      {/* Connector Line */}
      {!isLast && (
        <div className="absolute left-4 top-8 bottom-0 w-1 bg-slate-200 rounded-full group-hover:bg-slate-300 transition-colors" />
      )}
      
      {/* Node Bullet */}
      <div className={cn(
        "absolute left-0 top-0 w-9 h-9 rounded-full border-4 border-white shadow-lg flex items-center justify-center z-10 transition-transform group-hover:scale-110",
        isFirst ? "bg-slate-900 text-white" : "bg-white text-slate-400 group-hover:text-slate-900"
      )}>
        {isFirst ? <ShieldCheck size={20} /> : <CheckCircle2 size={18} />}
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm transition-all group-hover:border-slate-400 group-hover:shadow-md">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
               <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                     <Calendar size={12} />
                     {format(new Date(timestamp), 'MMM dd, yyyy')}
                  </span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                     <Clock size={12} />
                     {format(new Date(timestamp), 'HH:mm:ss')}
                  </span>
               </div>
               <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-slate-50 rounded-lg group-hover:bg-slate-100 transition-colors">
                    {getStatusIcon(value.status)}
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 uppercase italic leading-none">{value.status}</h4>
               </div>
            </div>
            <div className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 italic">Block Hash</p>
               <p className="text-[10px] font-mono text-slate-600 truncate max-w-[120px]">{txId}</p>
            </div>
         </div>

         <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-1">
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                 <User size={10} /> Owner
               </p>
               <p className="text-sm font-semibold text-slate-700">{value.owner}</p>
            </div>
            <div className="space-y-1">
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                 <MapPin size={10} /> Site
               </p>
               <p className="text-sm font-semibold text-slate-700">{value.location}</p>
            </div>
            <div className="flex md:justify-end items-end">
               <button className="text-slate-400 hover:text-slate-900 transition-colors text-xs font-bold uppercase tracking-widest flex items-center gap-1">
                  JSON <ExternalLink size={14} />
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};

const ProductHistoryPage: React.FC = () => {
  const [searchId, setSearchId] = useState('');
  const [history, setHistory] = useState<ProductHistory[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchId) return;

    setLoading(true);
    setError(null);
    setHistory([]);
    setProduct(null);

    try {
      const histData = await blockchainService.getProductHistory(searchId);
      const safeHistData = Array.isArray(histData) ? histData : [];
      setHistory(safeHistData);
      if (safeHistData.length > 0) {
        setProduct(safeHistData[0].value);
      }
    } catch (err: any) {
      setError(err.message || 'Traceability data not found for this identifier.');
      // Mock for demo
      if (searchId === 'PRD-12345') {
        const mockHist: ProductHistory[] = [
          {
            txId: 'tx-0x9a8b7c6d5e4f...',
            timestamp: new Date().toISOString(),
            isDelete: false,
            value: { productID: 'PRD-12345', productName: 'Denim Roll', manufacturer: 'EcoFab Inc', owner: 'Delta Logistics', location: 'Hub 7 - Brussels', status: 'In Transit', timestamp: '' }
          },
          {
            txId: 'tx-0xf1e2d3c4b5a6...',
            timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
            isDelete: false,
            value: { productID: 'PRD-12345', productName: 'Denim Roll', manufacturer: 'EcoFab Inc', owner: 'Logistics Co', location: 'Port B', status: 'Arrived at Port', timestamp: '' }
          },
          {
            txId: 'tx-0x1a2b3c4d5e6f...',
            timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
            isDelete: false,
            value: { productID: 'PRD-12345', productName: 'Denim Roll', manufacturer: 'EcoFab Inc', owner: 'EcoFab Inc', location: 'Factory A', status: 'Produced', timestamp: '' }
          }
        ];
        setHistory(mockHist);
        setProduct(mockHist[0].value);
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <div className="text-center space-y-2">
         <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight italic">Traceability Ledger</h1>
         <p className="text-slate-500">Immutable audit trail for individual asset units.</p>
      </div>

      <div className="max-w-xl mx-auto relative group">
        <form onSubmit={handleFetch}>
          <input 
            type="text" 
            placeholder="Asset ID to trace (e.g. PRD-12345)"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="w-full pl-14 pr-32 py-4 bg-white rounded-2xl border border-slate-200 shadow-xl focus:border-slate-900 outline-none transition-all font-mono font-bold"
          />
          <History className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900" size={20} />
          <button 
            type="submit"
            disabled={loading || !searchId}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50 transition-all uppercase tracking-widest"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : 'Trace'}
          </button>
        </form>
      </div>

      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 gap-4"
          >
            <Loader2 className="animate-spin text-slate-900" size={48} />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Reconstructing Blockchain State...</p>
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-orange-50 border border-orange-100 p-8 rounded-3xl text-center space-y-3"
          >
            <AlertTriangle className="mx-auto text-orange-500" size={32} />
            <h4 className="font-bold text-orange-900">Trace Interrupted</h4>
            <p className="text-orange-700 text-sm">{error}</p>
          </motion.div>
        )}

        {product && history.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12"
          >
            {/* Header / Summary */}
            <div className="bg-slate-900 p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
               <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                     <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/20">
                        Blockchain Identity Verified
                     </span>
                  </div>
                  <h2 className="text-4xl font-extrabold italic uppercase italic mb-2">{product.productName}</h2>
                  <p className="font-mono text-slate-400 text-sm mb-8 flex items-center gap-2">
                     <ShieldCheck size={16} className="text-slate-500" />
                     {product.productID}
                  </p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-white/10">
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 italic">Manufacturer</p>
                      <p className="font-bold">{product.manufacturer}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 italic">Total Hops</p>
                      <p className="font-bold">{history.length}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 italic">Genesis Date</p>
                      <p className="font-bold">{format(new Date(history[history.length-1].timestamp), 'MMM dd, yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 italic">Current State</p>
                      <p className="font-bold uppercase text-blue-400">{product.status}</p>
                    </div>
                  </div>
               </div>

               {/* Background graphic */}
               <div className="absolute top-[-50%] right-[-10%] w-[400px] h-[400px] bg-white/5 rounded-full blur-[100px] pointer-events-none"></div>
            </div>

            {/* Timeline */}
            <div className="space-y-0 px-4">
               {history.map((h, i) => (
                 <TimelineItem 
                  key={h.txId} 
                  history={h} 
                  isFirst={i === 0} 
                  isLast={i === history.length - 1} 
                 />
               ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductHistoryPage;
