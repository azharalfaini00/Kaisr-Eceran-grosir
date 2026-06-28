import React, { useState, useEffect } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, ChevronRight, AlertCircle, Percent, ReceiptText } from 'lucide-react';
import { CartItem } from '../types';
import { formatRupiah } from '../utils';
import { motion, AnimatePresence } from 'motion/react';

interface CartSectionProps {
  cart: CartItem[];
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCheckout: (discount: number, taxRate: number, amountPaid: number, change: number) => void;
}

export default function CartSection({
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
}: CartSectionProps) {
  const [discountInput, setDiscountInput] = useState<string>(''); // Can be fixed number or % e.g. "5%"
  const [applyTax, setApplyTax] = useState<boolean>(false);
  const [amountPaidInput, setAmountPaidInput] = useState<string>('');
  
  const taxRate = applyTax ? 0.11 : 0; // PPN 11%

  // Calculate prices
  const subtotal = cart.reduce((sum, item) => sum + item.priceUsed * item.quantity, 0);
  
  // Calculate discount value
  let discountValue = 0;
  if (discountInput) {
    if (discountInput.endsWith('%')) {
      const pct = parseFloat(discountInput.replace('%', ''));
      if (!isNaN(pct)) {
        discountValue = Math.round(subtotal * (pct / 100));
      }
    } else {
      const fixed = parseFloat(discountInput);
      if (!isNaN(fixed)) {
        discountValue = fixed;
      }
    }
  }

  const taxValue = Math.round((subtotal - discountValue) * taxRate);
  const grandTotal = Math.max(0, subtotal - discountValue + taxValue);

  const amountPaid = parseFloat(amountPaidInput) || 0;
  const change = amountPaid - grandTotal;
  const isPaymentValid = amountPaid >= grandTotal && cart.length > 0;

  // Generate dynamic quick-cash suggestions based on grand total
  const [quickCashOptions, setQuickCashOptions] = useState<number[]>([]);

  useEffect(() => {
    if (grandTotal <= 0) {
      setQuickCashOptions([]);
      return;
    }

    const options: number[] = [grandTotal]; // Exact change
    
    // Suggest rounding to next 5,000, 10,000, etc.
    const roundTo5k = Math.ceil(grandTotal / 5000) * 5000;
    if (roundTo5k > grandTotal) options.push(roundTo5k);

    const roundTo10k = Math.ceil(grandTotal / 10000) * 10000;
    if (roundTo10k > roundTo5k && roundTo10k > grandTotal) options.push(roundTo10k);

    // Standard high-denomination notes
    [10000, 20000, 50000, 100000].forEach((note) => {
      if (note > grandTotal && !options.includes(note)) {
        options.push(note);
      }
    });

    setQuickCashOptions(options.sort((a, b) => a - b).slice(0, 5));
  }, [grandTotal]);

  // Handle direct qty changes input safely
  const handleQtyChangeInput = (productId: string, valStr: string) => {
    const val = parseInt(valStr);
    if (!isNaN(val) && val > 0) {
      onUpdateQty(productId, val);
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPaymentValid) {
      onCheckout(discountValue, taxRate, amountPaid, change);
    }
  };

  const clearAllPaymentInputs = () => {
    setAmountPaidInput('');
    setDiscountInput('');
    setApplyTax(false);
  };

  // Clear inputs when cart becomes empty
  useEffect(() => {
    if (cart.length === 0) {
      clearAllPaymentInputs();
    }
  }, [cart]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-col h-full min-h-[500px]">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-800">Keranjang Kasir</h2>
        </div>
        {cart.length > 0 && (
          <button
            id="btn-clear-cart"
            onClick={onClearCart}
            className="text-xs text-rose-500 hover:text-rose-700 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Kosongkan
          </button>
        )}
      </div>

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto max-h-[300px] mb-4 pr-1 scrollbar-thin">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-400">
            <ShoppingCart className="w-8 h-8 mb-2 stroke-1" />
            <p className="text-xs font-semibold">Keranjang kosong</p>
            <p className="text-[10px] text-center mt-0.5">Tambahkan barang dari daftar produk</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {cart.map((item) => {
                const isWholesale = item.isWholesaleApplied;
                const progressToWholesale = item.quantity / item.product.minWholesaleQty;
                const showNudge = !isWholesale && progressToWholesale >= 0.5;
                const itemsNeeded = item.product.minWholesaleQty - item.quantity;

                return (
                  <motion.div
                    key={`cart-${item.product.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="border-b border-slate-100 pb-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-1">
                          {item.product.name}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-[9px] font-mono text-slate-400">
                            {item.product.sku}
                          </span>
                          {isWholesale ? (
                            <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                              ⚡ Grosir
                            </span>
                          ) : (
                            <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full font-medium">
                              Eceran
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {/* Trash action */}
                      <button
                        id={`remove-cart-${item.product.id}`}
                        onClick={() => onRemoveItem(item.product.id)}
                        className="text-slate-300 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Quantity Selector & Prices Row */}
                    <div className="flex items-center justify-between mt-2.5">
                      {/* Pricing block */}
                      <div>
                        {isWholesale && (
                          <span className="text-[10px] text-slate-400 line-through mr-1.5">
                            {formatRupiah(item.product.priceRetail)}
                          </span>
                        )}
                        <span className="text-xs font-bold text-slate-700">
                          {formatRupiah(item.priceUsed)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {' '}x {item.quantity}
                        </span>
                      </div>

                      {/* Controls */}
                      <div className="flex items-center space-x-1 border border-slate-200 rounded-lg p-0.5 bg-slate-50">
                        <button
                          id={`dec-${item.product.id}`}
                          onClick={() => onUpdateQty(item.product.id, item.quantity - 1)}
                          className="w-5 h-5 flex items-center justify-center text-slate-500 hover:bg-slate-200 rounded text-xs font-bold cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          id={`qty-input-${item.product.id}`}
                          type="text"
                          value={item.quantity}
                          onChange={(e) => handleQtyChangeInput(item.product.id, e.target.value)}
                          className="w-10 text-center text-xs font-bold text-slate-800 bg-transparent focus:outline-none"
                        />
                        <button
                          id={`inc-${item.product.id}`}
                          onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                          className="w-5 h-5 flex items-center justify-center text-slate-500 hover:bg-slate-200 rounded text-xs font-bold cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-extrabold text-slate-800 min-w-[70px] text-right">
                        {formatRupiah(item.priceUsed * item.quantity)}
                      </span>
                    </div>

                    {/* Upselling Upsell Nudge banner */}
                    {showNudge && (
                      <div className="mt-2 bg-emerald-50 border border-emerald-100 rounded-lg p-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="text-[9px] text-emerald-800 font-medium leading-tight">
                          Tambah <strong className="font-bold">{itemsNeeded} pcs</strong> lagi untuk harga Grosir ({formatRupiah(item.product.priceWholesale)})!
                        </span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Cart Summary Form & Check-out calculations */}
      <div className="border-t border-slate-100 pt-3 mt-auto space-y-2">
        {/* Discount & Tax Row */}
        <div className="grid grid-cols-2 gap-2">
          {/* Discount Input */}
          <div className="relative">
            <Percent className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              id="discount-input"
              type="text"
              disabled={cart.length === 0}
              value={discountInput}
              onChange={(e) => setDiscountInput(e.target.value)}
              placeholder="Diskon (e.g. 5% atau 10000)"
              className="w-full pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
            />
          </div>

          {/* Tax Checkbox */}
          <label className={`flex items-center justify-center gap-1.5 border rounded-xl py-1 px-2.5 text-xs font-semibold cursor-pointer select-none transition-all ${
            applyTax
              ? 'bg-blue-50 border-blue-200 text-blue-700'
              : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
          } ${cart.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <input
              id="tax-toggle"
              type="checkbox"
              disabled={cart.length === 0}
              checked={applyTax}
              onChange={(e) => setApplyTax(e.target.checked)}
              className="sr-only"
            />
            <span className="text-[10px]">Pajak PPN 11%</span>
          </label>
        </div>

        {/* Pricing Summary Breakdown */}
        <div className="bg-slate-50 rounded-xl p-3 space-y-1.5">
          <div className="flex justify-between items-center text-xs text-slate-500">
            <span>Subtotal</span>
            <span className="font-medium text-slate-700">{formatRupiah(subtotal)}</span>
          </div>

          {discountValue > 0 && (
            <div className="flex justify-between items-center text-xs text-rose-600 font-medium">
              <span>Diskon</span>
              <span>-{formatRupiah(discountValue)}</span>
            </div>
          )}

          {applyTax && (
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span>PPN (11%)</span>
              <span className="font-medium text-slate-700">+{formatRupiah(taxValue)}</span>
            </div>
          )}

          <div className="flex justify-between items-center pt-1.5 border-t border-slate-200/60">
            <span className="text-xs font-bold text-slate-700">Total Tagihan</span>
            <span className="text-base font-extrabold text-emerald-600">{formatRupiah(grandTotal)}</span>
          </div>
        </div>

        {/* Payment Processor Block */}
        <form onSubmit={handleCheckoutSubmit} className="space-y-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Jumlah Uang Diterima (Tunai)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                Rp
              </span>
              <input
                id="amount-paid-input"
                type="number"
                required
                disabled={cart.length === 0}
                placeholder="0"
                value={amountPaidInput}
                onChange={(e) => setAmountPaidInput(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
              />
            </div>
          </div>

          {/* Quick Cash Buttons */}
          {quickCashOptions.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {quickCashOptions.map((opt) => (
                <button
                  key={`cash-${opt}`}
                  type="button"
                  onClick={() => setAmountPaidInput(String(opt))}
                  className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 hover:border-emerald-200 rounded-lg text-[10px] font-bold text-slate-600 transition-colors cursor-pointer"
                >
                  {opt === grandTotal ? 'Pas' : formatRupiah(opt)}
                </button>
              ))}
            </div>
          )}

          {/* Dynamic Change indicator / Kembalian */}
          {cart.length > 0 && amountPaidInput && (
            <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
              change >= 0
                ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                : 'bg-rose-50 border-rose-100 text-rose-800'
            }`}>
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {change >= 0 ? 'Kembalian' : 'Kekurangan Uang'}
              </span>
              <span className="text-sm font-extrabold">
                {change >= 0 ? formatRupiah(change) : formatRupiah(Math.abs(change))}
              </span>
            </div>
          )}

          {/* Main Checkout Submit Button */}
          <button
            id="btn-process-checkout"
            type="submit"
            disabled={!isPaymentValid}
            className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer ${
              isPaymentValid
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <ReceiptText className="w-4 h-4" />
            BAYAR & CETAK STRUK
          </button>
        </form>
      </div>
    </div>
  );
}
