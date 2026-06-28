import React, { useState } from 'react';
import { Search, Plus, Filter, Tag, Info, AlertCircle, Barcode, Laptop } from 'lucide-react';
import { Product } from '../types';
import { CATEGORIES } from '../data/presetProducts';
import { formatRupiah } from '../utils';
import { motion, AnimatePresence } from 'motion/react';

interface ProductCatalogProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onOpenInventory: () => void;
  onSimulateBarcodeScan: (sku: string) => void;
}

export default function ProductCatalog({
  products,
  onAddToCart,
  onOpenInventory,
  onSimulateBarcodeScan,
}: ProductCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua Kategori');
  const [showScannerSimulator, setShowScannerSimulator] = useState(false);

  // Filter products based on search and selected category
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory =
      selectedCategory === 'Semua Kategori' ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-col h-full min-h-[500px]">
      {/* Catalog Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Daftar Produk</h2>
          <p className="text-xs text-slate-400">Pilih atau cari produk untuk transaksi eceran & grosir</p>
        </div>
        <div className="flex gap-2">
          <button
            id="btn-scan-sim"
            onClick={() => setShowScannerSimulator(!showScannerSimulator)}
            className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${
              showScannerSimulator
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Barcode className="w-4 h-4" />
            Simulasi Scan
          </button>
          <button
            id="btn-manage-inv"
            onClick={onOpenInventory}
            className="px-3 py-1.5 rounded-xl bg-slate-800 text-white hover:bg-slate-700 transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Laptop className="w-4 h-4" />
            Kelola Stok
          </button>
        </div>
      </div>

      {/* Barcode Simulator Row */}
      <AnimatePresence>
        {showScannerSimulator && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden mb-4"
          >
            <div className="bg-amber-50/50 border border-amber-200/60 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <Barcode className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-bold text-amber-800">Simulator Scanner Barcode</span>
                <span className="text-[10px] text-amber-600 font-medium bg-amber-100 px-1.5 py-0.5 rounded ml-auto">
                  Klik untuk simulasi tembakan scanner
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {products.map((p) => (
                  <button
                    key={`sim-${p.id}`}
                    onClick={() => onSimulateBarcodeScan(p.sku)}
                    className="px-2 py-1 bg-white hover:bg-amber-100 border border-amber-200 text-[10px] rounded-lg text-slate-700 font-medium transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span className="font-mono text-slate-400">[{p.sku.slice(-4)}]</span>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search & Filter Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4">
        <div className="relative md:col-span-8">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="search-product"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama produk atau SKU barcode..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 font-semibold"
            >
              Hapus
            </button>
          )}
        </div>
        <div className="relative md:col-span-4">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-500">
            <Filter className="w-3.5 h-3.5 mr-2" />
            <select
              id="select-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-transparent focus:outline-none text-xs font-medium text-slate-700 cursor-pointer"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Category Fast-Click Chips */}
      <div className="flex flex-wrap gap-1.5 mb-4 pb-2 border-b border-slate-100 overflow-x-auto scrollbar-hide">
        {CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={`chip-${category}`}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Products Grid */}
      <div className="flex-1 overflow-y-auto pr-1 max-h-[550px] scrollbar-thin">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <AlertCircle className="w-10 h-10 mb-2 stroke-1" />
            <p className="text-sm font-semibold">Produk tidak ditemukan</p>
            <p className="text-xs mt-1">Coba kata kunci lain atau pilih semua kategori</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredProducts.map((product) => {
              const isLowStock = product.stock <= 5 && product.stock > 0;
              const isOutOfStock = product.stock === 0;

              return (
                <motion.div
                  layout
                  key={product.id}
                  className={`border rounded-xl p-3 flex flex-col justify-between transition-all ${
                    isOutOfStock
                      ? 'bg-slate-50 border-slate-200 opacity-60'
                      : isLowStock
                      ? 'bg-rose-50/20 border-rose-100 hover:border-rose-200 shadow-sm'
                      : 'bg-white border-slate-100 hover:border-emerald-200 hover:shadow-sm'
                  }`}
                >
                  <div>
                    {/* Header: Category & Stock info */}
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {product.category}
                      </span>
                      {isOutOfStock ? (
                        <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold">
                          Habis
                        </span>
                      ) : isLowStock ? (
                        <span className="text-[10px] bg-rose-50 text-rose-600 border border-rose-100 px-1.5 py-0.5 rounded font-bold">
                          Stok Sisa {product.stock}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-medium">
                          Stok: {product.stock}
                        </span>
                      )}
                    </div>

                    {/* Product Name & SKU */}
                    <h4 className="text-sm font-bold text-slate-800 leading-snug line-clamp-1">
                      {product.name}
                    </h4>
                    <p className="text-[10px] font-mono text-slate-400 mb-2 flex items-center gap-1">
                      <Barcode className="w-3 h-3 text-slate-300" />
                      {product.sku}
                    </p>

                    {/* Prices */}
                    <div className="space-y-1 bg-slate-50 rounded-lg p-2 mb-3">
                      {/* Retail Price */}
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 flex items-center gap-1">
                          <Tag className="w-3 h-3 text-slate-400" /> Eceran
                        </span>
                        <span className="font-bold text-slate-700">
                          {formatRupiah(product.priceRetail)}
                        </span>
                      </div>
                      {/* Wholesale Price */}
                      <div className="flex justify-between items-center text-xs border-t border-slate-200/50 pt-1">
                        <span className="text-emerald-600 font-medium flex items-center gap-1">
                          <Tag className="w-3 h-3" /> Grosir
                        </span>
                        <div className="text-right">
                          <span className="font-bold text-emerald-600 block">
                            {formatRupiah(product.priceWholesale)}
                          </span>
                          <span className="text-[9px] text-slate-400 block -mt-0.5">
                            Min. {product.minWholesaleQty} pcs
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Add to Cart button */}
                  <button
                    id={`add-btn-${product.id}`}
                    disabled={isOutOfStock}
                    onClick={() => onAddToCart(product)}
                    className={`w-full py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      isOutOfStock
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
