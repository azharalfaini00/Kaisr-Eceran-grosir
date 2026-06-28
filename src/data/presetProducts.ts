import { Product } from '../types';

export const PRESET_PRODUCTS: Product[] = [
  {
    id: 'prod-beras-5k',
    sku: '899100100201',
    name: 'Beras Pandan Wangi 5kg',
    category: 'Sembako',
    priceRetail: 76000,
    priceWholesale: 71500,
    minWholesaleQty: 5,
    stock: 25
  },
  {
    id: 'prod-bimoli-2l',
    sku: '899100100202',
    name: 'Minyak Goreng Bimoli 2 Liter',
    category: 'Sembako',
    priceRetail: 38500,
    priceWholesale: 36000,
    minWholesaleQty: 6,
    stock: 30
  },
  {
    id: 'prod-gulaku-1k',
    sku: '899100100203',
    name: 'Gula Pasir Gulaku Premium 1kg',
    category: 'Sembako',
    priceRetail: 18000,
    priceWholesale: 16800,
    minWholesaleQty: 10,
    stock: 50
  },
  {
    id: 'prod-indomie-g',
    sku: '899100100204',
    name: 'Indomie Goreng Spesial',
    category: 'Makanan Ringan',
    priceRetail: 3500,
    priceWholesale: 3100,
    minWholesaleQty: 40, // 1 Dus
    stock: 120
  },
  {
    id: 'prod-aqua-600',
    sku: '899100100205',
    name: 'Air Mineral Aqua 600ml',
    category: 'Minuman',
    priceRetail: 4000,
    priceWholesale: 3300,
    minWholesaleQty: 24, // 1 Dus
    stock: 72
  },
  {
    id: 'prod-teh-sosro',
    sku: '899100100206',
    name: 'Teh Botol Sosro Sosro Kotak 250ml',
    category: 'Minuman',
    priceRetail: 3500,
    priceWholesale: 2900,
    minWholesaleQty: 24, // 1 Dus
    stock: 48
  },
  {
    id: 'prod-kapal-api',
    sku: '899100100207',
    name: 'Kopi Kapal Api Mix (Sachet)',
    category: 'Minuman',
    priceRetail: 2000,
    priceWholesale: 1750,
    minWholesaleQty: 20, // 1 Renceng
    stock: 100
  },
  {
    id: 'prod-rinso-cair',
    sku: '899100100208',
    name: 'Rinso Cair Deterjen 750ml',
    category: 'Kebutuhan Rumah Tangga',
    priceRetail: 24000,
    priceWholesale: 21500,
    minWholesaleQty: 4,
    stock: 15
  },
  {
    id: 'prod-lifebuoy',
    sku: '899100100209',
    name: 'Sabun Mandi Lifebuoy 85g',
    category: 'Kebutuhan Rumah Tangga',
    priceRetail: 4500,
    priceWholesale: 3950,
    minWholesaleQty: 12, // 1 Lusin
    stock: 60
  },
  {
    id: 'prod-sidu-38',
    sku: '899100100210',
    name: 'Buku Tulis Sinar Dunia 38 Lembar',
    category: 'Alat Tulis',
    priceRetail: 4000,
    priceWholesale: 3400,
    minWholesaleQty: 10, // 1 Pak
    stock: 40
  }
];

export const CATEGORIES = [
  'Semua Kategori',
  'Sembako',
  'Minuman',
  'Makanan Ringan',
  'Kebutuhan Rumah Tangga',
  'Alat Tulis'
];
