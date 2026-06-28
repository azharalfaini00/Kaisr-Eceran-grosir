import React, { useState, useEffect } from 'react';
import { Store, Calendar, Clock, RotateCcw, CheckCircle, Volume2, VolumeX } from 'lucide-react';
import { Product, CartItem, Transaction, TransactionItem } from './types';
import { PRESET_PRODUCTS } from './data/presetProducts';
import DashboardStats from './components/DashboardStats';
import ProductCatalog from './components/ProductCatalog';
import CartSection from './components/CartSection';
import ProductManagement from './components/ProductManagement';
import RecentTransactions, { ReceiptModal } from './components/RecentTransactions';
import { generateInvoiceNumber } from './utils';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // --- States ---
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  // Modals & Overlays
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);
  
  // Real-time Clock
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  
  // User feedback toasts
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sound effects toggle
  const [soundEnabled, setSoundEnabled] = useState(true);

  // --- Initialize App Data ---
  useEffect(() => {
    // Load products from localStorage or fallback to defaults
    const savedProducts = localStorage.getItem('kasir_products');
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch {
        setProducts(PRESET_PRODUCTS);
      }
    } else {
      setProducts(PRESET_PRODUCTS);
      localStorage.setItem('kasir_products', JSON.stringify(PRESET_PRODUCTS));
    }

    // Load transactions from localStorage
    const savedTransactions = localStorage.getItem('kasir_transactions');
    if (savedTransactions) {
      try {
        setTransactions(JSON.parse(savedTransactions));
      } catch {
        setTransactions([]);
      }
    }
  }, []);

  // --- Clock update ---
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Helper to show status notification toast ---
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    if (soundEnabled) {
      try {
        // Safe standard synthesized audio beep for barcodes/actions
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(880, ctx.currentTime); // High pitch beep
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } catch (e) {
        // AudioContext ignored or not supported
      }
    }
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // --- State Syncer for LocalStorage ---
  const saveProductsToStorage = (updatedProducts: Product[]) => {
    setProducts(updatedProducts);
    localStorage.setItem('kasir_products', JSON.stringify(updatedProducts));
  };

  const saveTransactionsToStorage = (updatedTransactions: Transaction[]) => {
    setTransactions(updatedTransactions);
    localStorage.setItem('kasir_transactions', JSON.stringify(updatedTransactions));
  };

  // --- Cart handlers ---
  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      triggerToast(`Stok "${product.name}" habis!`);
      return;
    }

    const existingCartItem = cart.find((item) => item.product.id === product.id);
    let updatedCart: CartItem[] = [];

    if (existingCartItem) {
      // Check if target quantity is available in stock
      if (existingCartItem.quantity >= product.stock) {
        triggerToast(`Maksimal pembelian untuk "${product.name}" adalah sisa stok (${product.stock} pcs)!`);
        return;
      }

      updatedCart = cart.map((item) => {
        if (item.product.id === product.id) {
          const nextQty = item.quantity + 1;
          const useWholesale = nextQty >= product.minWholesaleQty;
          return {
            ...item,
            quantity: nextQty,
            priceUsed: useWholesale ? product.priceWholesale : product.priceRetail,
            isWholesaleApplied: useWholesale,
          };
        }
        return item;
      });
    } else {
      updatedCart = [
        ...cart,
        {
          product,
          quantity: 1,
          priceUsed: product.priceRetail,
          isWholesaleApplied: false,
        },
      ];
    }

    setCart(updatedCart);
    triggerToast(`Ditambahkan: ${product.name}`);
  };

  const handleUpdateQty = (productId: string, quantity: number) => {
    const item = cart.find((c) => c.product.id === productId);
    if (!item) return;

    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }

    // Limit to stock
    const maxStock = item.product.stock;
    if (quantity > maxStock) {
      triggerToast(`Pembelian melebihi sisa stok (${maxStock} pcs)!`);
      quantity = maxStock;
    }

    const updatedCart = cart.map((c) => {
      if (c.product.id === productId) {
        const useWholesale = quantity >= c.product.minWholesaleQty;
        return {
          ...c,
          quantity,
          priceUsed: useWholesale ? c.product.priceWholesale : c.product.priceRetail,
          isWholesaleApplied: useWholesale,
        };
      }
      return c;
    });

    setCart(updatedCart);
  };

  const handleRemoveItem = (productId: string) => {
    const item = cart.find((c) => c.product.id === productId);
    setCart(cart.filter((c) => c.product.id !== productId));
    if (item) {
      triggerToast(`Dihapus dari keranjang: ${item.product.name}`);
    }
  };

  const handleClearCart = () => {
    setCart([]);
    triggerToast('Keranjang kasir dikosongkan.');
  };

  // --- Checkout Handler ---
  const handleCheckout = (discount: number, taxRate: number, amountPaid: number, change: number) => {
    // 1. Deduct inventory stocks in state
    const updatedProducts = products.map((prod) => {
      const cartItem = cart.find((c) => c.product.id === prod.id);
      if (cartItem) {
        return {
          ...prod,
          stock: Math.max(0, prod.stock - cartItem.quantity),
        };
      }
      return prod;
    });

    // 2. Map items to transaction items
    const txItems: TransactionItem[] = cart.map((item) => ({
      productId: item.product.id,
      sku: item.product.sku,
      name: item.product.name,
      quantity: item.quantity,
      price: item.priceUsed,
      isWholesale: item.isWholesaleApplied,
      subtotal: item.priceUsed * item.quantity,
    }));

    const subtotal = cart.reduce((sum, item) => sum + item.priceUsed * item.quantity, 0);
    const tax = Math.round((subtotal - discount) * taxRate);
    const total = subtotal - discount + tax;

    // 3. Create the Transaction object
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      invoiceNumber: generateInvoiceNumber(),
      timestamp: new Date().toISOString(),
      items: txItems,
      subtotal,
      tax,
      discount,
      total,
      amountPaid,
      change,
    };

    // 4. Save to localStorage
    const updatedTransactions = [newTx, ...transactions];
    saveProductsToStorage(updatedProducts);
    saveTransactionsToStorage(updatedTransactions);

    // 5. Clear cart & open receipt modal
    setCart([]);
    setActiveReceipt(newTx);
    triggerToast('Transaksi berhasil diproses!');
  };

  // --- Void / Batal Transaksi Handler ---
  const handleVoidTransaction = (transactionId: string) => {
    const txToVoid = transactions.find((t) => t.id === transactionId);
    if (!txToVoid || txToVoid.isVoided) return;

    // 1. Mark transaction as voided
    const updatedTransactions = transactions.map((t) => {
      if (t.id === transactionId) {
        return { ...t, isVoided: true };
      }
      return t;
    });

    // 2. Restore stocks
    const updatedProducts = products.map((prod) => {
      const voidedItem = txToVoid.items.find((item) => item.productId === prod.id);
      if (voidedItem) {
        return {
          ...prod,
          stock: prod.stock + voidedItem.quantity,
        };
      }
      return prod;
    });

    saveTransactionsToStorage(updatedTransactions);
    saveProductsToStorage(updatedProducts);
    triggerToast(`Invoice ${txToVoid.invoiceNumber} dibatalkan! Stok dikembalikan.`);
  };

  // --- Reprint / Review Struk Receipt ---
  const handleReprintReceipt = (transaction: Transaction) => {
    setActiveReceipt(transaction);
  };

  // --- Inventory Management handlers ---
  const handleAddProduct = (newProductData: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...newProductData,
      id: `prod-${Date.now()}`,
    };
    const updated = [...products, newProduct];
    saveProductsToStorage(updated);
    triggerToast(`Produk Baru Terdaftar: ${newProduct.name}`);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    const updated = products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
    saveProductsToStorage(updated);
    
    // Also update instances in cart if relevant
    const updatedCart = cart.map((item) => {
      if (item.product.id === updatedProduct.id) {
        const useWholesale = item.quantity >= updatedProduct.minWholesaleQty;
        return {
          ...item,
          product: updatedProduct,
          priceUsed: useWholesale ? updatedProduct.priceWholesale : updatedProduct.priceRetail,
          isWholesaleApplied: useWholesale,
        };
      }
      return item;
    });
    setCart(updatedCart);
    triggerToast(`Produk Diperbarui: ${updatedProduct.name}`);
  };

  const handleDeleteProduct = (productId: string) => {
    const updated = products.filter((p) => p.id !== productId);
    saveProductsToStorage(updated);
    setCart(cart.filter((item) => item.product.id !== productId));
    triggerToast('Produk dihapus dari database.');
  };

  // --- Barcode Scanner Simulator Handler ---
  const handleSimulateBarcodeScan = (sku: string) => {
    const match = products.find((p) => p.sku === sku);
    if (match) {
      handleAddToCart(match);
    } else {
      triggerToast(`SKU Barcode [${sku}] tidak dikenali!`);
    }
  };

  // --- Reset Database to Preset defaults ---
  const handleResetDatabase = () => {
    if (
      window.confirm(
        'Apakah Anda yakin ingin menyetel ulang database barang dan mengosongkan riwayat penjualan ke kondisi semula?'
      )
    ) {
      setProducts(PRESET_PRODUCTS);
      localStorage.setItem('kasir_products', JSON.stringify(PRESET_PRODUCTS));
      setTransactions([]);
      localStorage.removeItem('kasir_transactions');
      setCart([]);
      triggerToast('Database disetel ulang ke default!');
    }
  };

  // --- Calculate Dashboard Stats Metrics ---
  const activeTransactions = transactions.filter((t) => !t.isVoided);
  const totalRevenue = activeTransactions.reduce((sum, t) => sum + t.total, 0);
  const totalTransactionsCount = activeTransactions.length;
  const totalItemsSold = activeTransactions.reduce(
    (sum, t) => sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-12 font-sans antialiased selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Dynamic Toast Feedback Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 border border-slate-800 text-xs font-bold font-sans"
          >
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Top App Bar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm/50 backdrop-blur-md px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Shop branding & design badge */}
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-emerald-600 rounded-2xl text-white shadow-md shadow-emerald-600/10">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-slate-950 uppercase tracking-tight">
                  Toko Madura Grosir
                </h1>
                <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Eceran & Grosir
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold">Sistem Kasir Pintar (POS) Terintegrasi</p>
            </div>
          </div>

          {/* Real-time Meta indicators & clock */}
          <div className="flex items-center flex-wrap gap-3.5 text-xs text-slate-600">
            <div className="bg-slate-100 px-3.5 py-1.5 rounded-xl flex items-center gap-2 text-slate-700 font-semibold">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {currentTime.toLocaleDateString('id-ID', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>

            <div className="bg-slate-100 px-3.5 py-1.5 rounded-xl flex items-center gap-2 font-mono text-slate-700 font-bold">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {currentTime.toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </div>

            {/* Sound Feedback toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
                  : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
              }`}
              title={soundEnabled ? 'Matikan Suara Beep' : 'Aktifkan Suara Beep'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Fast factory reset button */}
            <button
              id="btn-reset-db"
              onClick={handleResetDatabase}
              className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 rounded-xl transition-colors font-semibold text-xs flex items-center gap-1 cursor-pointer"
              title="Setel ulang database produk dan riwayat"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset DB
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Workspace Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
        
        {/* Real-time stats cards bar */}
        <DashboardStats
          totalRevenue={totalRevenue}
          totalTransactions={totalTransactionsCount}
          totalItemsSold={totalItemsSold}
          lowStockCount={lowStockCount}
        />

        {/* Catalog & Checkout split grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Grid Content: Catalog of products */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col h-full">
            <ProductCatalog
              products={products}
              onAddToCart={handleAddToCart}
              onOpenInventory={() => setIsInventoryOpen(true)}
              onSimulateBarcodeScan={handleSimulateBarcodeScan}
            />
          </div>

          {/* Right Grid Content: The Cashier check-out Cart */}
          <div className="lg:col-span-5 xl:col-span-4 sticky top-[88px]">
            <CartSection
              cart={cart}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onCheckout={handleCheckout}
            />
          </div>

        </div>

        {/* Dashboard Bottom Log: Riwayat penjualan dan Void */}
        <RecentTransactions
          transactions={transactions}
          onVoidTransaction={handleVoidTransaction}
          onReprintReceipt={handleReprintReceipt}
        />

      </main>

      {/* --- Overlay Modals & Drawers Render Block --- */}

      {/* 1. Modal Dialog: Inventory stock management drawer */}
      <AnimatePresence>
        {isInventoryOpen && (
          <ProductManagement
            products={products}
            onClose={() => setIsInventoryOpen(false)}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        )}
      </AnimatePresence>

      {/* 2. Modal Dialog: Printable Thermal Receipt checkout successful */}
      <AnimatePresence>
        {activeReceipt && (
          <ReceiptModal
            transaction={activeReceipt}
            onClose={() => setActiveReceipt(null)}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
