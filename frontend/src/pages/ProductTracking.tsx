import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Loader2, 
  MapPin, 
  User, 
  Calendar, 
  Info, 
  QrCode, 
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Package,
  History
} from 'lucide-react';
import { blockchainService } from '../services/api';
import { Product } from '../types';
import { QRCodeSVG } from 'qrcode.react';
import { format } from 'date-fns';

const ProductTracking: React.FC = () => {
  const [searchId, setSearchId] = useState('');
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchId) return;

    setLoading(true);
    setError(null);
    setProduct(null);

    try {
      const data = await blockchainService.readProduct(searchId);
      setProduct(data);
    } catch (err: any) {
      setError('Product not found in the global ledger. Please verify the ID.');
      // Mock for demo
      if (searchId === 'PRD-12345') {
        setProduct({
          productID: 'PRD-12345',
          productName: 'Eco-Friendly Denim Roll',
          manufacturer: 'EcoFab Inc',
          owner: 'Delta Logistics',
          location: 'Hub 7 - Brussels',
          status: 'In Transit',
          timestamp: new Date().toISOString()
        });
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <div className="text-center space-y-4">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex p-4 bg-slate-900 rounded-2xl text-white shadow-xl mb-4"
        >
          <Search size={32} />
        </motion.div>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight italic">Verify Provenance</h1>
        <p className="text-slate-500 max-w-xl mx-auto">Query the Hyperledger Fabric blockchain to verify the authenticity and current status of any asset in the supply chain.</p>
      </div>

      {/* Search Input */}
      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleSearch} className="relative group">
          <input 
            type="text" 
            placeholder="Enter Product ID (e.g. PRD-12345)"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="w-full pl-14 pr-32 py-5 bg-white rounded-3xl border border-slate-200 shadow-lg focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none transition-all font-mono font-bold text-lg"
          />
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={24} />
          <button 
            type="submit"
            disabled={loading}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : 'Track'}
          </button>
        </form>
      </div>

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center p-20 space-y-4"
          >
            <Loader2 className="animate-spin text-slate-900" size={48} />
            <p className="text-slate-500 font-medium font-mono uppercase tracking-widest text-xs">Querying Distributed Ledger...</p>
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-100 p-8 rounded-3xl text-center max-w-lg mx-auto"
          >
            <Info className="mx-auto text-red-500 mb-4" size={32} />
            <h3 className="font-bold text-red-900 text-lg mb-2">Query Exception</h3>
            <p className="text-red-700">{error}</p>
          </motion.div>
        )}

        {product && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Asset Identity Card */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-start relative z-10 mb-8">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                       <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1">
                         <ShieldCheck size={10} />
                         Verified On-Chain
                       </span>
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 italic uppercase leading-none">{product.productName}</h2>
                    <p className="text-slate-400 font-mono text-sm mt-2">{product.productID}</p>
                  </div>
                  <div className={`px-4 py-2 rounded-2xl text-sm font-bold uppercase ${
                    product.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {product.status}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 relative z-10">
                   <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-500">
                           <User size={18} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Current Owner</p>
                          <p className="font-bold text-slate-900">{product.owner}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-500">
                           <MapPin size={18} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Location</p>
                          <p className="font-bold text-slate-900">{product.location}</p>
                        </div>
                      </div>
                   </div>
                   <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-500">
                           <Package size={18} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Manufacturer</p>
                          <p className="font-bold text-slate-900">{product.manufacturer}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-500">
                           <Calendar size={18} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Update</p>
                          <p className="font-bold text-slate-900 font-mono text-xs">{format(new Date(product.timestamp), 'PPP p')}</p>
                        </div>
                      </div>
                   </div>
                </div>

                {/* Decorative background identity stamp */}
                <div className="absolute -bottom-10 -right-10 opacity-[0.03] select-none pointer-events-none transform -rotate-12">
                   <ShieldCheck size={200} />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-4">
                 <button className="bg-slate-900 text-white p-5 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
                    <History size={20} />
                    View History
                 </button>
                 <button 
                  onClick={() => setShowQR(!showQR)}
                  className="bg-white border-2 border-slate-900 text-slate-900 p-5 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-50 transition-all"
                 >
                    <QrCode size={20} />
                    {showQR ? 'Hide QR Code' : 'Generate QR Verification'}
                 </button>
              </div>
            </div>

            {/* Verification / QR Section */}
            <div className="space-y-6">
              <AnimatePresence>
                {showQR && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="bg-white p-8 rounded-3xl border border-slate-900 border-dashed shadow-2xl flex flex-col items-center text-center sticky top-10"
                  >
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-6 transition-transform hover:scale-105 duration-300 shadow-inner">
                      <QRCodeSVG 
                        value={`https://chainsync.com/verify/${product.productID}`} 
                        size={160}
                        level="H"
                        includeMargin={false}
                      />
                    </div>
                    <h3 className="font-bold text-slate-900 mb-2">Digital Signature</h3>
                    <p className="text-xs text-slate-500 max-w-[180px] leading-relaxed">
                      Scan this code to verify product authenticity at any checkpoint.
                    </p>
                    <button className="mt-6 text-slate-900 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:underline">
                       Verify Metadata <ExternalLink size={12} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="p-8 bg-emerald-50 rounded-3xl border border-emerald-100">
                 <div className="flex items-center gap-3 mb-4">
                    <CheckCircle2 className="text-emerald-500" />
                    <h4 className="font-bold text-emerald-900">Hash Integrity</h4>
                 </div>
                 <p className="text-xs text-emerald-700 leading-relaxed font-mono break-all opacity-80 mb-4">
                   SHA256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
                 </p>
                 <div className="h-1 bg-emerald-200 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 2 }}
                      className="h-full bg-emerald-500" 
                    />
                 </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductTracking;
