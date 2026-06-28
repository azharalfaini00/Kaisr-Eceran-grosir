import React from 'react';
import { DollarSign, ShoppingBag, Receipt, AlertTriangle } from 'lucide-react';
import { formatRupiah } from '../utils';

interface DashboardStatsProps {
  totalRevenue: number;
  totalTransactions: number;
  totalItemsSold: number;
  lowStockCount: number;
}

export default function DashboardStats({
  totalRevenue,
  totalTransactions,
  totalItemsSold,
  lowStockCount,
}: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Revenue Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center space-x-4 transition-all hover:shadow-md">
        <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
          <DollarSign className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Total Omzet</p>
          <h3 className="text-lg font-bold text-slate-800">{formatRupiah(totalRevenue)}</h3>
        </div>
      </div>

      {/* Transactions Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center space-x-4 transition-all hover:shadow-md">
        <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
          <Receipt className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Total Transaksi</p>
          <h3 className="text-lg font-bold text-slate-800">{totalTransactions} <span className="text-xs font-normal text-slate-400">Struk</span></h3>
        </div>
      </div>

      {/* Items Sold Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center space-x-4 transition-all hover:shadow-md">
        <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Barang Terjual</p>
          <h3 className="text-lg font-bold text-slate-800">{totalItemsSold} <span className="text-xs font-normal text-slate-400">Item</span></h3>
        </div>
      </div>

      {/* Low Stock Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center space-x-4 transition-all hover:shadow-md">
        <div className={`p-3 rounded-xl ${lowStockCount > 0 ? 'bg-rose-50 text-rose-600 animate-pulse' : 'bg-slate-50 text-slate-400'}`}>
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400">Stok Menipis</p>
          <h3 className={`text-lg font-bold ${lowStockCount > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
            {lowStockCount} <span className="text-xs font-normal text-slate-400">Produk</span>
          </h3>
        </div>
      </div>
    </div>
  );
}
