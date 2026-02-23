import React from 'react';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, CreditCard, ArrowRightLeft, History } from 'lucide-react';

export const WalletScreen: React.FC = () => {
  const { walletBalance, transactions, goBack } = useApp();

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="h-14 px-4 flex items-center justify-between bg-white border-b border-gray-100">
        <button onClick={goBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <span className="font-semibold">钱包</span>
        <button className="p-2 -mr-2 hover:bg-gray-100 rounded-full">
          <History size={20} />
        </button>
      </div>

      <div className="p-6">
        <div className="bg-gradient-to-br from-[#FA9D3B] to-[#F76B1C] rounded-2xl p-6 text-white shadow-lg shadow-orange-200">
          <div className="flex items-center gap-2 mb-8 opacity-90">
            <CreditCard size={20} />
            <span className="text-sm font-medium">我的零钱</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold">¥</span>
            <span className="text-4xl font-bold">{walletBalance.toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <button className="bg-white p-4 rounded-xl shadow-sm flex flex-col items-center gap-2 active:scale-95 transition-transform">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
              <ArrowRightLeft size={20} />
            </div>
            <span className="text-sm font-medium text-gray-700">充值</span>
          </button>
          <button className="bg-white p-4 rounded-xl shadow-sm flex flex-col items-center gap-2 active:scale-95 transition-transform">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
              <CreditCard size={20} />
            </div>
            <span className="text-sm font-medium text-gray-700">提现</span>
          </button>
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-medium text-gray-500 mb-4 px-1">近期交易</h3>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {transactions.length > 0 ? (
              transactions.map(t => (
                <div key={t.id} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${t.type === 'out' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                      <span className="text-xs font-bold">{t.type === 'out' ? '支' : '收'}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-800">{t.type === 'out' ? '转账支出' : '转账收入'}</span>
                      <span className="text-xs text-gray-400">{new Date(t.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span className={`font-medium ${t.type === 'out' ? 'text-gray-900' : 'text-green-600'}`}>
                    {t.type === 'out' ? '-' : '+'} {t.amount.toFixed(2)}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-400 text-sm">暂无交易记录</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
