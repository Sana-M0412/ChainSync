import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ArrowRight, UserCircle2, Settings2, ShoppingBag, Mail, Lock, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../utils/cn';

const Login: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'MANUFACTURER' | 'DISTRIBUTOR' | 'RETAILER' | 'ADMIN'>('MANUFACTURER');

  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      if (isRegister) {
        await register(role, email, password, username);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: 'MANUFACTURER', label: 'Manufacturer', icon: Settings2 },
    { id: 'DISTRIBUTOR', label: 'Distributor', icon: ArrowRight },
    { id: 'RETAILER', label: 'Retailer', icon: ShoppingBag },
    { id: 'ADMIN', label: 'Network Admin', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl w-full grid md:grid-cols-2 bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-200"
      >
        {/* Left Side - Brand & Info */}
        <div className="bg-slate-900 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="mb-12">
              <img src="/logo-full.svg" alt="ChainSync Logo" className="h-14 w-auto" />
            </div>
            <h2 className="text-5xl font-light mb-6 leading-[1.1] tracking-tight">
              Secure <span className="font-black italic">Supply Chain</span> Ledger.
            </h2>
            <p className="text-slate-400 text-lg font-light leading-relaxed max-w-sm">
              Integrated Hyperledger Fabric verification for end-to-end asset transparency and immutable auditing.
            </p>
          </div>
          
          <div className="relative z-10 space-y-4">
             <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-300">Network Status: Operational</p>
             </div>
             <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">v2.4.0 Production Build</p>
          </div>

          {/* Decorative background element */}
          <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px]"></div>
        </div>

        {/* Right Side - Auth Form */}
        <div className="p-12 lg:p-16 flex flex-col justify-center">
          <div className="mb-10">
            <h3 className="text-3xl font-black text-slate-900 mb-2 truncate">
              {isRegister ? 'Create Account' : 'Network Access'}
            </h3>
            <p className="text-slate-500 font-medium tracking-tight">
              {isRegister ? 'Join the decentralized network infrastructure.' : 'Sign in to access the supply chain portal.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-bold"
              >
                {error}
              </motion.div>
            )}
            <div className="space-y-4">
              {isRegister && (
                <div className="relative group">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block ml-1">Full Name / Display Name</label>
                  <div className="relative">
                    <UserCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={18} />
                    <input 
                      type="text" 
                      required={isRegister}
                      placeholder="Organization Representative Name"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-slate-900 outline-none transition-all font-medium text-slate-900"
                    />
                  </div>
                </div>
              )}

              <div className="relative group">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={18} />
                  <input 
                    type="email" 
                    required
                    placeholder="name@organization.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-slate-900 outline-none transition-all font-medium text-slate-900"
                  />
                </div>
              </div>

              <div className="relative group">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block ml-1">Secure Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={18} />
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-slate-900 outline-none transition-all font-medium text-slate-900"
                  />
                </div>
              </div>

              {isRegister && (
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block ml-1">Organization Role</label>
                  <div className="grid grid-cols-2 gap-3">
                    {roles.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id as any)}
                        className={cn(
                          "flex items-center gap-2 p-3 rounded-xl border text-left transition-all",
                          role === r.id 
                            ? "bg-slate-900 border-slate-900 text-white shadow-lg" 
                            : "bg-white border-slate-100 text-slate-500 hover:border-slate-300"
                        )}
                      >
                        <r.icon size={16} />
                        <span className="text-xs font-bold truncate">{r.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  {isRegister ? 'Initialize Access' : 'Authenticate'}
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors"
            >
              {isRegister ? 'Already verified? Sign In' : 'New to ChainSync? Register'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
