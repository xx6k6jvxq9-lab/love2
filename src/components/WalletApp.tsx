import React, { useState } from 'react';
import { Transaction } from '../types';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react';

interface WalletAppProps {
  balance: number;
  transactions: Transaction[];
  onTransfer: (amount: number, targetId: string) => void;
}

export default function WalletApp({ balance, transactions, onTransfer }: WalletAppProps) {
  const [showTransfer, setShowTransfer] = useState(false);
  const [amount, setAmount] = useState('');

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-4 py-4 bg-white border-b border-gray-100 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-center text-gray-800">钱包</h1>
      </div>

      <div className="p-4">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-pink-400 to-orange-400 rounded-3xl p-6 text-white shadow-lg shadow-pink-200 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2 opacity-90">
              <WalletIcon className="w-5 h-5" />
              <span className="text-sm font-medium">总资产 (元)</span>
            </div>
            <div className="text-4xl font-bold tracking-tight">
              ¥ {balance.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button 
            onClick={() => setShowTransfer(true)}
            className="bg-white p-4 rounded-2xl shadow-sm flex flex-col items-center justify-center gap-2 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-pink-100 text-pink-500 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium">转账</span>
          </button>
          <button className="bg-white p-4 rounded-2xl shadow-sm flex flex-col items-center justify-center gap-2 text-gray-700 hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center">
              <Plus className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium">充值</span>
          </button>
        </div>

        {/* Transactions */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-4 px-1">账单记录</h3>
          <div className="space-y-3">
            {transactions.map(tx => (
              <div key={tx.id} className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'in' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                    {tx.type === 'in' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">
                      {tx.type === 'in' ? '收到转账' : '转账给角色'}
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(tx.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className={`font-bold ${tx.type === 'in' ? 'text-green-500' : 'text-gray-900'}`}>
                  {tx.type === 'in' ? '+' : '-'} {tx.amount.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transfer Modal */}
      {showTransfer && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-6 pb-10 animate-in slide-in-from-bottom-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">转账</h3>
              <button onClick={() => setShowTransfer(false)} className="text-gray-400 hover:text-gray-600">关闭</button>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">金额</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-900">¥</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-2xl font-bold text-gray-900 focus:ring-2 focus:ring-pink-400 outline-none"
                  placeholder="0.00"
                />
              </div>
            </div>
            <button 
              onClick={() => {
                if (Number(amount) > 0) {
                  onTransfer(Number(amount), 'char_1'); // Default to char_1 for now
                  setShowTransfer(false);
                  setAmount('');
                }
              }}
              className="w-full bg-pink-500 text-white font-bold py-4 rounded-2xl hover:bg-pink-600 transition-colors"
            >
              确认转账
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
