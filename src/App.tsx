/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { 
  Wallet, 
  Database, 
  RefreshCw, 
  ArrowUpCircle, 
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from './contract';

export default function App() {
  const [number, setNumber] = useState('');
  const [storedNumber, setStoredNumber] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const isConfigured = CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000";

  // Check if wallet is already connected
  useEffect(() => {
    checkAccount();
    if (isConfigured) {
      fetchNumber();
    }
  }, []);

  async function checkAccount() {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        }
      } catch (err) {
        console.error("Error checking account:", err);
      }
    }
  }

  async function requestAccount() {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Failed to connect wallet");
      }
    } else {
      setError("Please install MetaMask or another Ethereum wallet.");
    }
  }

  async function fetchNumber() {
    if (!isConfigured) return;
    if (typeof window.ethereum !== 'undefined') {
      setLoading(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
      try {
        const data = await contract.favoriteNumber();
        setStoredNumber(data.toString());
        setError(null);
      } catch (err: any) {
        console.error("Error fetching number:", err);
        setError("Failed to fetch data from contract. Is it deployed on this network?");
      } finally {
        setLoading(false);
      }
    }
  }

  async function setNumberOnChain() {
    if (!number) {
      setError("Please enter a valid number");
      return;
    }
    if (!isConfigured) {
      setError("Contract not configured. Please add your address to src/contract.ts");
      return;
    }

    if (typeof window.ethereum !== 'undefined') {
      setLoading(true);
      setError(null);
      setTxHash(null);
      
      try {
        await requestAccount();
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        const transaction = await contract.store(number);
        setTxHash(transaction.hash);
        
        await transaction.wait();
        await fetchNumber();
        setNumber('');
      } catch (err: any) {
        console.error("Error writing to chain:", err);
        setError(err.reason || err.message || "Transaction failed");
      } finally {
        setLoading(false);
      }
    } else {
      setError("Wallet not found");
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-blue-500/30">
      {/* Navbar */}
      <nav className="border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.3)]">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight">ChainStorage</h1>
              <span className="text-[10px] text-blue-400 font-mono uppercase tracking-widest">Web3 Simple Storage</span>
            </div>
          </div>

          <button
            onClick={requestAccount}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all text-sm ${
              account 
              ? 'bg-white/5 border border-white/10 text-white/70 hover:bg-white/10' 
              : 'bg-blue-600 hover:bg-blue-500 shadow-lg active:scale-95'
            }`}
          >
            <Wallet className="w-4 h-4" />
            {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Connect Wallet'}
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Info & Setup */}
          <div className="lg:col-span-5 space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.1]">
                Store Data <br/>
                <span className="text-blue-500">Permanently.</span>
              </h2>
              <p className="text-white/50 text-lg leading-relaxed">
                Connect your interface to the Ethereum blockchain. A simple demonstration of reading and writing state to a smart contract using ethers.js.
              </p>

              <div className="grid grid-cols-1 gap-4">
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">Secure Signers</h4>
                    <p className="text-xs text-white/40 mt-1">Transactions are signed locally in your wallet.</p>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">Instant Sync</h4>
                    <p className="text-xs text-white/40 mt-1">Real-time feedback as soon as blocks are mined.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {!isConfigured && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500"
              >
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <div>
                    <h5 className="font-bold text-sm">Action Required</h5>
                    <p className="text-xs mt-1 leading-relaxed opacity-80">
                      I have created a <code className="bg-amber-500/20 px-1 rounded text-amber-400">src/contract.ts</code> file. 
                      You must paste your <strong>Contract Address</strong> and <strong>ABI</strong> there after deploying in Remix to enable live interaction.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column: Interaction Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-7"
          >
            <div className="bg-[#0A0A0A] border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl relative">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-500" />
              
              <div className="p-8 lg:p-12 space-y-10">
                {/* Result Section */}
                <div className="text-center p-10 rounded-[2rem] bg-white/[0.03] border border-white/5 relative group">
                  <div className="absolute top-4 right-4">
                    <button 
                      onClick={fetchNumber}
                      disabled={loading || !isConfigured}
                      className="p-2 text-white/30 hover:text-blue-400 transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.2em] mb-4 block">On-Chain Value</span>
                  <div className="text-7xl font-bold tracking-tighter text-blue-500 drop-shadow-[0_0_20px_rgba(37,99,235,0.2)]">
                    {storedNumber ?? "???"}
                  </div>
                  {storedNumber === null && (
                    <p className="text-xs text-white/20 mt-4 italic">No data retrieved yet</p>
                  )}
                </div>

                {/* Action Section */}
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/60 ml-2">Update Storage</label>
                    <div className="relative group">
                      <input
                        type="number"
                        value={number}
                        onChange={(e) => setNumber(e.target.value)}
                        placeholder="Enter your favorite number"
                        className="w-full h-16 px-6 rounded-2xl bg-white/[0.04] border border-white/10 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-mono text-xl"
                      />
                    </div>
                  </div>

                  <button
                    onClick={setNumberOnChain}
                    disabled={loading}
                    className="w-full h-16 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 disabled:cursor-not-allowed transition-all font-bold text-lg flex items-center justify-center gap-3 shadow-xl"
                  >
                    {loading ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <ArrowUpCircle className="w-5 h-5" />
                        Update Number
                      </>
                    )}
                  </button>

                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex gap-2 text-red-500 text-sm bg-red-500/10 p-4 rounded-xl border border-red-500/20"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                      </motion.div>
                    )}

                    {txHash && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="flex items-center justify-between p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"
                      >
                        <div className="flex items-center gap-2">
                          <Info className="w-4 h-4 text-blue-500" />
                          <span className="text-xs font-mono text-blue-400">Tx: {txHash.slice(0, 10)}...{txHash.slice(-8)}</span>
                        </div>
                        <a 
                          href={`https://etherscan.io/tx/${txHash}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                        >
                          Details <ExternalLink className="w-3 h-3" />
                        </a>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 mt-12 bg-black/40">
        <div className="max-w-5xl mx-auto px-6 text-center text-white/20 text-xs font-mono tracking-widest uppercase">
          Build on the Open Web &bull; Handcrafted with Remix &ethers.js
        </div>
      </footer>
    </div>
  );
}
