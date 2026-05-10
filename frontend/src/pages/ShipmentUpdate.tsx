import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Truck, 
  MapPin, 
  CheckCircle2, 
  Loader2, 
  Search, 
  ChevronRight, 
  Info,
  Navigation,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { blockchainService } from '../services/api';
import { Product } from '../types';
import { cn } from '../utils/cn';

const ShipmentUpdate: React.FC = () => {
  const [productID, setProductID] = useState('');
  const [product, setProduct] = useState<Product | null>(null);
  const [newLocation, setNewLocation] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const statuses = [
    'Produced',
    'Packed',
    'In Transit',
    'Customs Clearance',
    'Arrived at Port',
    'Out for Delivery',
    'Delivered'
  ];

  const fetchProduct = async () => {
    if (!productID) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      const data = await blockchainService.readProduct(productID);
      setProduct(data);
      setNewLocation(data.location);
      setNewStatus(data.status);
    } catch (err) {
      setError('Product not found in the ledger.');
      // Mock for demo
      if (productID === 'PRD-12345') {
        const mock: Product = {
          productID: 'PRD-12345',
          productName: 'Eco-Friendly Denim Roll',
          manufacturer: 'EcoFab Inc',
          owner: 'Delta Logistics',
          location: 'Hub 7 - Brussels',
          status: 'In Transit',
          timestamp: new Date().toISOString()
        };
        setProduct(mock);
        setNewLocation(mock.location);
        setNewStatus(mock.status);
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!product) return;
    setLoading(true);
    setError(null);
    try {
      if (newLocation !== product.location) {
        await blockchainService.updateLocation(productID, newLocation);
      }
      if (newStatus !== product.status) {
        await blockchainService.updateStatus(productID, newStatus);
      }
      setSuccess('Shipment metadata successfully updated and verified on-chain.');
      const updated = { ...product, location: newLocation, status: newStatus, timestamp: new Date().toISOString() };
      setProduct(updated);
    } catch (err: any) {
      setError(err.message || 'Verification failed. Blockchain network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight italic">Shipment & Logistics</h1>
        <p className="text-slate-500">Update real-time asset geolocation and lifecycle status on the ledger.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="relative group">
          <input 
            type="text" 
            placeholder="Search Product ID to update shipment status..."
            value={productID}
            onChange={(e) => setProductID(e.target.value)}
            className="w-full pl-14 pr-32 py-4 bg-slate-50 rounded-2xl border border-slate-100 focus:bg-white focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none transition-all font-mono font-bold"
          />
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={20} />
          <button 
            onClick={fetchProduct}
            disabled={loading || !productID}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-slate-800 disabled:opacity-50 transition-all"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : 'Fetch Ledger'}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {product ? (
          <motion.div 
            key="edit"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid lg:grid-cols-3 gap-8"
          >
            <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
               <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                  <div className="bg-slate-900 text-white p-3 rounded-2xl">
                     <Truck size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 uppercase italic leading-none">{product.productName}</h3>
                    <p className="text-sm text-slate-400 mt-1 uppercase tracking-widest font-bold font-mono">{product.productID}</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                     <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                       <MapPin size={14} /> New Geolocation / Site
                     </label>
                     <input 
                       type="text" 
                       value={newLocation}
                       onChange={(e) => setNewLocation(e.target.value)}
                       className="w-full px-5 py-3 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-slate-900 outline-none transition-all font-medium"
                     />
                  </div>
                  <div className="space-y-3">
                     <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                       <Navigation size={14} /> Tracking Status
                     </label>
                     <select 
                       value={newStatus}
                       onChange={(e) => setNewStatus(e.target.value)}
                       className="w-full px-5 py-3 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-slate-900 outline-none transition-all font-medium"
                     >
                       {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                     </select>
                  </div>
               </div>

               <div className="pt-4">
                  <button 
                    onClick={handleUpdate}
                    disabled={loading || (newLocation === product.location && newStatus === product.status)}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-50 shadow-xl shadow-slate-100 transition-all"
                  >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : (
                      <>
                        <ShieldCheck size={20} />
                        Update & Re-verify
                      </>
                    )}
                  </button>
                  {error && <p className="text-red-500 text-xs mt-3 text-center font-bold uppercase tracking-tight">{error}</p>}
               </div>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl">
                 <div className="flex items-center gap-3 mb-6">
                   <Info className="text-blue-400" />
                   <h3 className="font-bold text-sm italic italic uppercase tracking-widest">Metadata Context</h3>
                 </div>
                 <div className="space-y-6">
                   <div className="relative pl-6 border-l border-slate-700">
                     <div className="absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-slate-900"></div>
                     <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Previous State</p>
                     <p className="text-sm font-medium">{product.status} @ {product.location}</p>
                   </div>
                   <div className="relative pl-6 border-l border-slate-700">
                     <div className="absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-600 ring-4 ring-slate-900"></div>
                     <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Incoming Transaction</p>
                     <p className="text-sm font-medium">{newStatus} @ {newLocation}</p>
                   </div>
                 </div>
              </div>

              <AnimatePresence>
                {success && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100 flex items-start gap-4"
                  >
                    <div className="bg-emerald-500 p-2 rounded-xl text-white">
                      <CheckCircle2 size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-emerald-900 font-mono text-xs uppercase tracking-widest">Signed & Verified</h4>
                      <p className="text-xs text-emerald-700 mt-1">{success}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <div className="py-20 flex flex-col items-center justify-center space-y-4 opacity-50 grayscale">
             <div className="bg-slate-100 p-10 rounded-full border border-slate-200">
                <Truck size={64} className="text-slate-300" />
             </div>
             <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Search for an asset to update documentation.</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShipmentUpdate;
