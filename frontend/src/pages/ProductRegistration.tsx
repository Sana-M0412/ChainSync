import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PackagePlus, 
  Info, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ArrowRight,
  ShieldCheck,
  Building2,
  MapPin,
  Tag
} from 'lucide-react';
import { blockchainService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

const ProductRegistration: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    productID: `PRD-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
    productName: '',
    manufacturer: user?.username || '',
    owner: user?.username || '',
    location: '',
    status: 'Produced'
  });

  const [validationErrors, setValidationErrors] = useState<{productName?: string, location?: string}>({});

  const validate = () => {
    const errors: {productName?: string, location?: string} = {};
    
    if (!formData.productName.trim()) {
      errors.productName = 'Product name is required';
    } else if (formData.productName.trim().length < 3) {
      errors.productName = 'Product name must be at least 3 characters long';
    } else if (formData.productName.length > 100) {
      errors.productName = 'Product name must be less than 100 characters';
    }

    if (!formData.location.trim()) {
      errors.location = 'Origin location is required';
    } else if (formData.location.trim().length < 3) {
      errors.location = 'Origin location must be at least 3 characters long';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      setError('Form validation failed. Please check the required fields.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    setValidationErrors({});

    try {
      await blockchainService.createProduct(formData);
      setSuccess(`Product ${formData.productID} successfully committed to blockchain.`);
      // Reset form with new ID
      setFormData({
        ...formData,
        productID: `PRD-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
        productName: '',
        location: '',
      });
    } catch (err: any) {
      setError(err.message || 'Blockchain transaction failed. Please check network connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Mint New Asset</h1>
        <p className="text-slate-500">Register a new product on the Hyperledger Fabric ledger to begin tracking.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-2">
          <motion.form 
            onSubmit={handleSubmit}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Tag size={14} className="text-slate-400" />
                  Product ID (Immutable)
                </label>
                <input 
                  type="text" 
                  value={formData.productID}
                  disabled
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 font-mono font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <PackagePlus size={14} className="text-slate-400" />
                  Product Name
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Premium Cotton Roll"
                  value={formData.productName}
                  onChange={(e) => {
                    setFormData({ ...formData, productName: e.target.value });
                    if (validationErrors.productName) {
                      setValidationErrors({ ...validationErrors, productName: undefined });
                    }
                  }}
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium",
                    validationErrors.productName 
                      ? "border-red-500 focus:ring-1 focus:ring-red-500" 
                      : "border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
                  )}
                />
                {validationErrors.productName && (
                  <motion.p 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs font-bold text-red-500 ml-1"
                  >
                    {validationErrors.productName}
                  </motion.p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Building2 size={14} className="text-slate-400" />
                  Manufacturer
                </label>
                <input 
                  type="text" 
                  value={formData.manufacturer}
                  disabled
                  className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <MapPin size={14} className="text-slate-400" />
                  Origin Location
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Factory Alpha - Hall 4"
                  value={formData.location}
                  onChange={(e) => {
                    setFormData({ ...formData, location: e.target.value });
                    if (validationErrors.location) {
                      setValidationErrors({ ...validationErrors, location: undefined });
                    }
                  }}
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border outline-none transition-all font-medium",
                    validationErrors.location 
                      ? "border-red-500 focus:ring-1 focus:ring-red-500" 
                      : "border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
                  )}
                />
                {validationErrors.location && (
                  <motion.p 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs font-bold text-red-500 ml-1"
                  >
                    {validationErrors.location}
                  </motion.p>
                )}
              </div>
            </div>

            <div className="pt-4">
              <button 
                type="submit" 
                disabled={loading}
                className={cn(
                  "w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-xl shadow-slate-200 transition-all",
                  loading ? "opacity-70 cursor-not-allowed" : "hover:bg-slate-800 hover:-translate-y-1"
                )}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Validating On-Chain...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={24} />
                    Commit to Ledger
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <Info className="text-blue-400" />
              <h3 className="font-bold text-lg italic">Blockchain Invariant</h3>
            </div>
            <ul className="space-y-4 text-sm text-slate-400 font-light">
              <li className="flex gap-2 leading-relaxed">
                <div className="mt-1"><ArrowRight size={14} className="text-blue-400" /></div>
                Registration creates an immutable record that cannot be deleted.
              </li>
              <li className="flex gap-2 leading-relaxed">
                <div className="mt-1"><ArrowRight size={14} className="text-blue-400" /></div>
                The Product ID is uniquely generated and serves as the global key.
              </li>
              <li className="flex gap-2 leading-relaxed">
                <div className="mt-1"><ArrowRight size={14} className="text-blue-400" /></div>
                Manufacturer identity is automatically cryptographically signed.
              </li>
            </ul>
          </motion.div>

          <AnimatePresence>
            {success && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl flex items-start gap-4"
              >
                <div className="bg-emerald-500 p-2 rounded-xl text-white">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-emerald-900">Success</h4>
                  <p className="text-sm text-emerald-700 mt-1">{success}</p>
                </div>
              </motion.div>
            )}
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-red-50 border border-red-100 p-6 rounded-3xl flex items-start gap-4"
              >
                <div className="bg-red-500 p-2 rounded-xl text-white">
                  <AlertCircle size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-red-900">Transaction Replaced</h4>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ProductRegistration;
