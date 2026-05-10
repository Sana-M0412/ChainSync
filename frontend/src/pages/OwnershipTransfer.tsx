import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRightLeft, 
  Search, 
  ChevronRight, 
  UserPlus, 
  ShieldCheck, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  Package,
  User,
  ArrowRight
} from 'lucide-react';
import { blockchainService } from '../services/api';
import { Product } from '../types';
import { cn } from '../utils/cn';

const OwnershipTransfer: React.FC = () => {
  const [step, setStep] = useState(1);
  const [productID, setProductID] = useState('');
  const [newOwner, setNewOwner] = useState('');
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchProduct = async () => {
    if (!productID) return;
    setLoading(true);
    setError(null);
    try {
      const data = await blockchainService.readProduct(productID);
      setProduct(data);
      setStep(2);
    } catch (err) {
      setError('Product not found. Verify the ID and try again.');
      // Mock for demo
      if (productID === 'PRD-12345') {
        setProduct({
          productID: 'PRD-12345',
          productName: 'Eco-Friendly Denim Roll',
          manufacturer: 'EcoFab Inc',
          owner: 'EcoFab Inc',
          location: 'Factory A',
          status: 'Produced',
          timestamp: new Date().toISOString()
        });
        setStep(2);
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!newOwner) return;
    setLoading(true);
    setError(null);
    try {
      await blockchainService.transferOwnership(productID, newOwner);
      setSuccess(`Ownership of ${productID} successfully transferred to ${newOwner}.`);
      setStep(3);
    } catch (err: any) {
      setError(err.message || 'Transfer failed. Check permissions and try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setProductID('');
    setNewOwner('');
    setProduct(null);
    setSuccess(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight italic">Transfer Asset Ownership</h1>
        <p className="text-slate-500">Atomic ownership migration recorded on the distributed ledger.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-center gap-4 mb-12">
        {[1, 2, 3].map((s) => (
          <React.Fragment key={s}>
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300",
              step === s ? "bg-slate-900 text-white shadow-lg ring-4 ring-slate-100" : 
              step > s ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-400"
            )}>
              {step > s ? <CheckCircle2 size={20} /> : s}
            </div>
            {s < 3 && (
              <div className={cn(
                "w-12 h-0.5 rounded-full",
                step > s ? "bg-emerald-500" : "bg-slate-200"
              )} />
            )}
          </React.Fragment>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white p-10 rounded-3xl border border-slate-200 shadow-sm text-center space-y-8"
          >
            <div className="bg-slate-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
               <Search size={32} />
            </div>
            <div className="space-y-4 max-w-md mx-auto">
               <h3 className="text-xl font-bold text-slate-900 leading-tight">Find Transactional Asset</h3>
               <p className="text-slate-500 text-sm">Enter the immutable ID of the product you wish to transfer.</p>
               <input 
                type="text" 
                placeholder="Product ID (e.g. PRD-12345)"
                value={productID}
                onChange={(e) => setProductID(e.target.value)}
                className="w-full px-6 py-4 rounded-2xl border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none transition-all font-mono font-bold text-center"
               />
               {error && <p className="text-red-500 text-xs font-semibold">{error}</p>}
               <button 
                onClick={fetchProduct}
                disabled={loading || !productID}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-50 transition-all shadow-xl shadow-slate-100"
               >
                 {loading ? <Loader2 className="animate-spin" size={20} /> : 'Search Global Ledger'}
               </button>
            </div>
          </motion.div>
        )}

        {step === 2 && product && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid md:grid-cols-2 gap-8"
          >
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 uppercase text-xs tracking-widest text-slate-400">
                 Asset Identity
              </h3>
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                 <div className="p-3 bg-white rounded-xl shadow-sm text-slate-900">
                    <Package size={24} />
                 </div>
                 <div>
                    <p className="font-black text-slate-900 italic italic">{product.productName}</p>
                    <p className="font-mono text-[10px] text-slate-400">{product.productID}</p>
                 </div>
              </div>
              
              <div className="space-y-4">
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-slate-50 rounded-lg text-slate-400"><User size={16} /></div>
                   <div>
                     <p className="text-[10px] uppercase font-bold text-slate-300">Current Owner</p>
                     <p className="text-sm font-bold text-slate-700">{product.owner}</p>
                   </div>
                 </div>
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-slate-50 rounded-lg text-slate-400"><ShieldCheck size={16} /></div>
                   <div>
                     <p className="text-[10px] uppercase font-bold text-slate-300">On-Chain Status</p>
                     <p className="text-sm font-bold text-slate-700 uppercase">{product.status}</p>
                   </div>
                 </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-900 border-2 shadow-2xl shadow-slate-200 space-y-6">
               <h3 className="font-bold text-slate-900 flex items-center gap-2 uppercase text-xs tracking-widest">
                  Migrate Ownership
               </h3>
               <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Recipient Entity Name</label>
                    <input 
                      type="text" 
                      placeholder="Enter new owner username..."
                      value={newOwner}
                      onChange={(e) => setNewOwner(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-slate-900 outline-none transition-all font-medium"
                    />
                  </div>
                  {error && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg flex items-center gap-2">
                    <AlertCircle size={14} /> {error}
                  </div>}
                  <button 
                    onClick={handleTransfer}
                    disabled={loading || !newOwner}
                    className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : 'Sign & Transfer'}
                  </button>
               </div>
               <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                  By clicking "Sign & Transfer", you are cryptographically signing this transaction. 
                  This action is permanent and cannot be undone.
               </p>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-12 rounded-3xl border border-emerald-100 shadow-2xl shadow-emerald-50 text-center space-y-6"
          >
            <div className="bg-emerald-500 w-24 h-24 rounded-full flex items-center justify-center mx-auto text-white shadow-lg shadow-emerald-200">
               <CheckCircle2 size={48} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-slate-900">Transaction Confirmed</h3>
              <p className="text-slate-500 max-w-sm mx-auto leading-relaxed">{success}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 max-w-xs mx-auto">
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Receipt Hash</p>
               <p className="font-mono text-xs text-slate-700 break-all leading-tight">tx-0x5f3e4a2b1c8d9e7f...a9b0c1d2</p>
            </div>
            <button 
              onClick={reset}
              className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm tracking-tight hover:bg-slate-800 transition-all flex items-center gap-2 mx-auto"
            >
              New Transaction
              <ArrowRight size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OwnershipTransfer;
