import React from 'react';
import { Receipt, Printer, XCircle, RefreshCw, Calendar, Check, AlertCircle, ShoppingBag, ArrowLeft } from 'lucide-react';
import { Transaction, Product } from '../types';
import { formatRupiah } from '../utils';
import { motion, AnimatePresence } from 'motion/react';

interface RecentTransactionsProps {
  transactions: Transaction[];
  onVoidTransaction: (transactionId: string) => void;
  onReprintReceipt: (transaction: Transaction) => void;
}

export default function RecentTransactions({
  transactions,
  onVoidTransaction,
  onReprintReceipt,
}: RecentTransactionsProps) {
  
  // Format DateTime to Indonesian Locale
  const formatDateTime = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 mt-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <Receipt className="w-4 h-4 text-emerald-600" />
            Riwayat Transaksi Hari Ini
          </h2>
          <p className="text-[10px] text-slate-400">Daftar struk transaksi, re-print, dan pembatalan (void)</p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-slate-400">
          <Receipt className="w-8 h-8 mb-2 stroke-1 text-slate-300" />
          <p className="text-xs font-semibold">Belum ada transaksi hari ini</p>
          <p className="text-[10px] mt-0.5">Selesaikan transaksi di kasir untuk merekam riwayat</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="max-h-72 overflow-y-auto pr-1 scrollbar-thin">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-2.5">No. Invoice</th>
                  <th className="p-2.5">Waktu</th>
                  <th className="p-2.5">Item Belanja</th>
                  <th className="p-2.5 text-right">Total Tagihan</th>
                  <th className="p-2.5 text-center">Status</th>
                  <th className="p-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const isVoid = tx.isVoided;
                  return (
                    <tr
                      key={tx.id}
                      className={`hover:bg-slate-50/50 transition-colors ${
                        isVoid ? 'bg-slate-50/50 text-slate-400 line-through' : ''
                      }`}
                    >
                      {/* Invoice Info */}
                      <td className="p-2.5 font-mono text-[11px] font-bold text-slate-700">
                        {tx.invoiceNumber}
                      </td>

                      {/* Timestamp */}
                      <td className="p-2.5 text-slate-500 whitespace-nowrap">
                        {formatDateTime(tx.timestamp)}
                      </td>

                      {/* Items Preview */}
                      <td className="p-2.5">
                        <div className="max-w-[180px] truncate" title={tx.items.map((i) => i.name).join(', ')}>
                          {tx.items.map((i, idx) => (
                            <span key={`${tx.id}-${i.productId}-${idx}`} className="text-[10px] font-medium mr-1.5">
                              {i.name} ({i.quantity})
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Total Billing */}
                      <td className={`p-2.5 text-right font-extrabold ${isVoid ? 'text-slate-400' : 'text-slate-800'}`}>
                        {formatRupiah(tx.total)}
                      </td>

                      {/* Status */}
                      <td className="p-2.5 text-center whitespace-nowrap">
                        {isVoid ? (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-50 text-rose-600 border border-rose-100">
                            VOID / BATAL
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                            SUCCESS
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-2.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            id={`reprint-${tx.id}`}
                            onClick={() => onReprintReceipt(tx)}
                            className="p-1 rounded text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Cetak Ulang Struk"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          
                          {!isVoid && (
                            <button
                              id={`void-${tx.id}`}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Apakah Anda yakin ingin membatalkan transaksi ini?\nStok barang akan dikembalikan ke gudang.`
                                  )
                                ) {
                                  onVoidTransaction(tx.id);
                                }
                              }}
                              className="p-1 rounded text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Void / Batalkan Transaksi"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ======================== RECEIPT MODAL COMPONENT ========================
interface ReceiptModalProps {
  transaction: Transaction;
  onClose: () => void;
}

export function ReceiptModal({ transaction, onClose }: ReceiptModalProps) {
  
  const handlePrint = () => {
    // Elegant thermal print simulation or browser print trigger
    window.print();
  };

  const formatTxDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 print:p-0 print:bg-white print:relative print:inset-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl shadow-2xl p-5 border border-slate-100 max-w-sm w-full print:border-none print:shadow-none print:p-0 print:max-w-full"
      >
        {/* Header - Hidden in Print */}
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2.5 print:hidden">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
            <Check className="w-4 h-4 text-emerald-600 bg-emerald-50 rounded-full p-0.5" />
            Pembayaran Berhasil!
          </span>
          <button
            id="btn-close-receipt"
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-slate-600 font-bold px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Selesai
          </button>
        </div>

        {/* The Thermal Receipt Design */}
        <div className="bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-4 font-mono text-[11px] text-slate-800 print:bg-white print:border-none print:p-0 print:text-black">
          {/* Shop Header */}
          <div className="text-center space-y-1 pb-4 border-b border-dashed border-slate-300">
            <h2 className="text-sm font-bold tracking-tight uppercase text-slate-800 print:text-black">
              TOKO SEMBAKO & GROSIR MADURA
            </h2>
            <p className="text-[10px] text-slate-500 print:text-slate-700">
              Jl. Raya Perjuangan No. 45, Jakarta Selatan
            </p>
            <p className="text-[10px] text-slate-500 print:text-slate-700">
              Telp: 0812-3456-7890
            </p>
          </div>

          {/* Meta Info */}
          <div className="py-3 space-y-1 border-b border-dashed border-slate-300 text-slate-600 print:text-slate-700">
            <div className="flex justify-between">
              <span>Tanggal:</span>
              <span>{formatTxDate(transaction.timestamp)}</span>
            </div>
            <div className="flex justify-between">
              <span>Invoice:</span>
              <span className="font-bold">{transaction.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>Kasir:</span>
              <span>Administrator</span>
            </div>
            <div className="flex justify-between">
              <span>Tipe Harga:</span>
              <span className="font-bold">Eceran & Grosir</span>
            </div>
          </div>

          {/* Items breakdown list */}
          <div className="py-3 border-b border-dashed border-slate-300">
            <div className="grid grid-cols-12 font-bold mb-1.5 text-slate-800 print:text-black">
              <span className="col-span-5 text-left">Produk</span>
              <span className="col-span-3 text-center">Harga</span>
              <span className="col-span-1 text-center">Qty</span>
              <span className="col-span-3 text-right">Subtotal</span>
            </div>
            <div className="space-y-1.5">
              {transaction.items.map((item, idx) => (
                <div key={`receipt-item-${item.productId}-${idx}`} className="grid grid-cols-12 leading-relaxed">
                  <div className="col-span-5 flex flex-col">
                    <span className="font-semibold text-slate-800 print:text-black break-all">
                      {item.name}
                    </span>
                    {item.isWholesale && (
                      <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1 py-0.1 rounded w-max print:bg-transparent print:p-0">
                        *Grosir
                      </span>
                    )}
                  </div>
                  <span className="col-span-3 text-center whitespace-nowrap">
                    {formatRupiah(item.price).replace('Rp', '')}
                  </span>
                  <span className="col-span-1 text-center">
                    {item.quantity}
                  </span>
                  <span className="col-span-3 text-right whitespace-nowrap">
                    {formatRupiah(item.subtotal).replace('Rp', '')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Breakdown */}
          <div className="py-3 space-y-1 border-b border-dashed border-slate-300 text-slate-700 print:text-black">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatRupiah(transaction.subtotal)}</span>
            </div>
            
            {transaction.discount > 0 && (
              <div className="flex justify-between text-rose-600 print:text-slate-800 font-semibold">
                <span>Diskon:</span>
                <span>-{formatRupiah(transaction.discount)}</span>
              </div>
            )}
            
            {transaction.tax > 0 && (
              <div className="flex justify-between">
                <span>PPN (11%):</span>
                <span>+{formatRupiah(Math.round((transaction.subtotal - transaction.discount) * 0.11))}</span>
              </div>
            )}

            <div className="flex justify-between text-sm font-extrabold text-slate-900 border-t border-dotted border-slate-300 pt-1.5 print:text-black mt-1">
              <span>TOTAL:</span>
              <span>{formatRupiah(transaction.total)}</span>
            </div>
          </div>

          {/* Payments & Change */}
          <div className="py-3 space-y-1 border-b border-dashed border-slate-300 text-slate-600 print:text-black">
            <div className="flex justify-between font-bold">
              <span>Tunai / Bayar:</span>
              <span>{formatRupiah(transaction.amountPaid)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-800 print:text-black">
              <span>Kembalian:</span>
              <span>{formatRupiah(transaction.change)}</span>
            </div>
          </div>

          {/* Thank you note */}
          <div className="text-center pt-4 space-y-1 text-slate-500 print:text-slate-700">
            <p className="font-bold uppercase">Terima Kasih</p>
            <p className="text-[10px]">Barang yang sudah dibeli</p>
            <p className="text-[10px]">tidak dapat ditukar / dikembalikan</p>
            <p className="text-[9px] mt-2 text-slate-400 font-mono">
              Powered by POS Kasir Madura
            </p>
          </div>
        </div>

        {/* Action Buttons - Hidden in Print */}
        <div className="mt-4 grid grid-cols-2 gap-2 print:hidden">
          <button
            id="btn-print-receipt-act"
            onClick={handlePrint}
            className="py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Struk
          </button>
          <button
            id="btn-new-trx"
            onClick={onClose}
            className="py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            Selesai / Baru
          </button>
        </div>
      </motion.div>
    </div>
  );
}
