import React, { useState } from 'react';
import { X, Plus, Trash2, Edit2, Save, Barcode, HelpCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { Product } from '../types';
import { CATEGORIES } from '../data/presetProducts';
import { formatRupiah } from '../utils';
import { motion } from 'motion/react';

interface ProductManagementProps {
  products: Product[];
  onClose: () => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

export default function ProductManagement({
  products,
  onClose,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}: ProductManagementProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // New Product Form State
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1]); // Default to first real category
  const [priceRetail, setPriceRetail] = useState('');
  const [priceWholesale, setPriceWholesale] = useState('');
  const [minWholesaleQty, setMinWholesaleQty] = useState('');
  const [stock, setStock] = useState('');
  
  const [formError, setFormError] = useState('');

  // Handle Add Product Submit
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!sku || !name || !priceRetail || !priceWholesale || !minWholesaleQty || !stock) {
      setFormError('Semua kolom formulir harus diisi!');
      return;
    }

    const pRetail = parseFloat(priceRetail);
    const pWholesale = parseFloat(priceWholesale);
    const minQty = parseInt(minWholesaleQty);
    const pStock = parseInt(stock);

    if (isNaN(pRetail) || pRetail <= 0) {
      setFormError('Harga eceran harus berupa angka positif!');
      return;
    }
    if (isNaN(pWholesale) || pWholesale <= 0) {
      setFormError('Harga grosir harus berupa angka positif!');
      return;
    }
    if (pWholesale >= pRetail) {
      setFormError('Harga grosir harus lebih murah dari harga eceran!');
      return;
    }
    if (isNaN(minQty) || minQty <= 1) {
      setFormError('Minimal kuantitas grosir harus lebih dari 1!');
      return;
    }
    if (isNaN(pStock) || pStock < 0) {
      setFormError('Stok barang tidak boleh negatif!');
      return;
    }

    // Check if SKU already exists
    if (products.some((p) => p.sku.toLowerCase() === sku.toLowerCase())) {
      setFormError('SKU Barcode sudah terdaftar untuk produk lain!');
      return;
    }

    onAddProduct({
      sku,
      name,
      category,
      priceRetail: pRetail,
      priceWholesale: pWholesale,
      minWholesaleQty: minQty,
      stock: pStock,
    });

    // Reset Form
    setSku('');
    setName('');
    setCategory(CATEGORIES[1]);
    setPriceRetail('');
    setPriceWholesale('');
    setMinWholesaleQty('');
    setStock('');
  };

  // Handle Edit/Save Product
  const handleEditSave = (product: Product) => {
    setFormError('');
    if (!product.sku || !product.name) {
      setFormError('SKU dan nama produk tidak boleh kosong!');
      return;
    }
    if (product.priceWholesale >= product.priceRetail) {
      setFormError('Harga grosir harus lebih murah dari harga eceran!');
      return;
    }
    if (product.minWholesaleQty <= 1) {
      setFormError('Minimal kuantitas grosir harus lebih dari 1!');
      return;
    }
    if (product.stock < 0) {
      setFormError('Stok barang tidak boleh negatif!');
      return;
    }

    onUpdateProduct(product);
    setEditingProduct(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl shadow-xl border border-slate-100 max-w-5xl w-full flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Manajemen Stok & Harga</h3>
            <p className="text-xs text-slate-500">Kelola informasi produk, stok, harga eceran, dan harga grosir grosir</p>
          </div>
          <button
            id="btn-close-inventory"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content - Split View */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Form Tambah Produk (4 cols) */}
          <div className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-slate-100 bg-slate-50/50">
            <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-600" />
              Tambah Produk Baru
            </h4>

            {formError && (
              <div className="mb-4 bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-600 font-semibold leading-relaxed">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  SKU / Kode Barcode
                </label>
                <div className="relative">
                  <Barcode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="new-sku"
                    type="text"
                    required
                    placeholder="Contoh: 899100200..."
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Nama Produk
                </label>
                <input
                  id="new-name"
                  type="text"
                  required
                  placeholder="Contoh: Beras Premium SLYP 5kg"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Kategori
                </label>
                <select
                  id="new-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 cursor-pointer"
                >
                  {CATEGORIES.slice(1).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Harga Eceran (Rp)
                  </label>
                  <input
                    id="new-price-retail"
                    type="number"
                    required
                    placeholder="Contoh: 15000"
                    value={priceRetail}
                    onChange={(e) => setPriceRetail(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Harga Grosir (Rp)
                  </label>
                  <input
                    id="new-price-wholesale"
                    type="number"
                    required
                    placeholder="Contoh: 13500"
                    value={priceWholesale}
                    onChange={(e) => setPriceWholesale(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 font-bold text-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-0.5">
                    Min Grosir Qty
                    <span className="group relative">
                      <HelpCircle className="w-3 h-3 text-slate-400 cursor-help" />
                      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-slate-800 text-white text-[9px] rounded p-1.5 w-32 text-center normal-case leading-normal font-medium shadow-md">
                        Mulai dari jumlah pcs ini, harga akan otomatis beralih ke Harga Grosir
                      </span>
                    </span>
                  </label>
                  <input
                    id="new-min-wholesale"
                    type="number"
                    required
                    placeholder="Contoh: 12"
                    value={minWholesaleQty}
                    onChange={(e) => setMinWholesaleQty(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Stok Awal
                  </label>
                  <input
                    id="new-stock"
                    type="number"
                    required
                    placeholder="Contoh: 50"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                id="btn-add-product"
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors shadow-sm mt-2 cursor-pointer"
              >
                Simpan & Daftarkan Produk
              </button>
            </form>
          </div>

          {/* Right Column: List & Edit Table (7 cols) */}
          <div className="lg:col-span-7 p-6 flex flex-col overflow-hidden h-full">
            <h4 className="text-sm font-bold text-slate-700 mb-4">
              Daftar Produk Terdaftar ({products.length})
            </h4>

            {/* Scrollable table container */}
            <div className="flex-1 overflow-auto max-h-[50vh] border border-slate-100 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="p-3">Nama & SKU</th>
                    <th className="p-3">Harga Eceran / Grosir</th>
                    <th className="p-3">Stok</th>
                    <th className="p-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => {
                    const isEditing = editingProduct?.id === p.id;
                    const isLowStock = p.stock <= 5;

                    return (
                      <tr key={`manage-${p.id}`} className="hover:bg-slate-50/50">
                        {/* Name & SKU Cell */}
                        <td className="p-3">
                          {isEditing ? (
                            <div className="space-y-1.5">
                              <input
                                id={`edit-name-${p.id}`}
                                type="text"
                                value={editingProduct.name}
                                onChange={(e) =>
                                  setEditingProduct({ ...editingProduct, name: e.target.value })
                                }
                                className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs focus:outline-none font-bold"
                              />
                              <input
                                id={`edit-sku-${p.id}`}
                                type="text"
                                value={editingProduct.sku}
                                onChange={(e) =>
                                  setEditingProduct({ ...editingProduct, sku: e.target.value })
                                }
                                className="w-full px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono text-slate-500"
                              />
                            </div>
                          ) : (
                            <div>
                              <p className="font-bold text-slate-800">{p.name}</p>
                              <p className="text-[10px] font-mono text-slate-400 flex items-center gap-0.5">
                                <span className="bg-slate-100 text-slate-500 px-1 py-0.2 rounded text-[8px] font-bold uppercase tracking-wide mr-1">
                                  {p.category}
                                </span>
                                {p.sku}
                              </p>
                            </div>
                          )}
                        </td>

                        {/* Prices Cell */}
                        <td className="p-3">
                          {isEditing ? (
                            <div className="space-y-1.5 max-w-[150px]">
                              <div className="flex items-center gap-1">
                                <span className="text-[9px] text-slate-400 w-6">Ecr:</span>
                                <input
                                  id={`edit-price-r-${p.id}`}
                                  type="number"
                                  value={editingProduct.priceRetail}
                                  onChange={(e) =>
                                    setEditingProduct({
                                      ...editingProduct,
                                      priceRetail: parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="w-full px-2 py-0.5 bg-white border border-slate-200 rounded text-xs focus:outline-none font-semibold text-right"
                                />
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-[9px] text-emerald-600 w-6 font-bold">Grs:</span>
                                <input
                                  id={`edit-price-w-${p.id}`}
                                  type="number"
                                  value={editingProduct.priceWholesale}
                                  onChange={(e) =>
                                    setEditingProduct({
                                      ...editingProduct,
                                      priceWholesale: parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="w-full px-2 py-0.5 bg-white border border-slate-200 rounded text-xs focus:outline-none font-semibold text-right text-emerald-600"
                                />
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-[9px] text-slate-400 w-6">Min:</span>
                                <input
                                  id={`edit-min-w-${p.id}`}
                                  type="number"
                                  value={editingProduct.minWholesaleQty}
                                  onChange={(e) =>
                                    setEditingProduct({
                                      ...editingProduct,
                                      minWholesaleQty: parseInt(e.target.value) || 0,
                                    })
                                  }
                                  className="w-full px-2 py-0.5 bg-white border border-slate-200 rounded text-xs focus:outline-none text-right"
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-0.5 font-medium">
                              <p className="text-slate-700">
                                {formatRupiah(p.priceRetail)}{' '}
                                <span className="text-[9px] text-slate-400">(Ecer)</span>
                              </p>
                              <p className="text-emerald-600 font-semibold">
                                {formatRupiah(p.priceWholesale)}{' '}
                                <span className="text-[9px] text-slate-400 font-normal">
                                  (Grosir min. {p.minWholesaleQty} pcs)
                                </span>
                              </p>
                            </div>
                          )}
                        </td>

                        {/* Stock Cell */}
                        <td className="p-3">
                          {isEditing ? (
                            <input
                              id={`edit-stock-${p.id}`}
                              type="number"
                              value={editingProduct.stock}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  stock: parseInt(e.target.value) || 0,
                                })
                              }
                              className="w-16 px-2 py-1 bg-white border border-slate-200 rounded text-xs focus:outline-none font-semibold text-center"
                            />
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                p.stock === 0
                                  ? 'bg-rose-100 text-rose-700'
                                  : isLowStock
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {p.stock} pcs
                            </span>
                          )}
                        </td>

                        {/* Actions Cell */}
                        <td className="p-3 text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                id={`save-edit-${p.id}`}
                                onClick={() => handleEditSave(editingProduct)}
                                className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                                title="Simpan Perubahan"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                              <button
                                id={`cancel-edit-${p.id}`}
                                onClick={() => setEditingProduct(null)}
                                className="p-1 text-slate-400 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                                title="Batal"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                id={`edit-btn-${p.id}`}
                                onClick={() => setEditingProduct({ ...p })}
                                className="p-1 text-slate-500 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                                title="Edit Produk"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                id={`delete-btn-${p.id}`}
                                onClick={() => {
                                  if (window.confirm(`Hapus produk "${p.name}" dari sistem?`)) {
                                    onDeleteProduct(p.id);
                                  }
                                }}
                                className="p-1 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                                title="Hapus Produk"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
          <button
            id="btn-close-inventory-footer"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </motion.div>
    </div>
  );
}
