'use client';

import Link from 'next/link';
import { ShoppingBag, Star } from 'lucide-react';
import { useStore } from './StoreContext';
import { getProductDisplayName } from '@/lib/seo';
import { optimizeImageUrl } from '@/lib/helpers';
import { HOME_PRODUCT_IMAGES } from '@/lib/homeProductImages';

export function formatPKR(n) {
  return 'Rs. ' + Number(n || 0).toLocaleString('en-US');
}

export function ProductCard({ product }) {
  const { addToBag } = useStore();
  const displayName = getProductDisplayName(product);
  const disc = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const out = product.stock <= 0;
  const hasVariants = Array.isArray(product.variations) && product.variations.length > 0;
  const homeImg = HOME_PRODUCT_IMAGES[product.slug];
  const img0 = homeImg || (product.images && product.images[0]) || 'https://picsum.photos/600/600';
  const img1 = homeImg || (product.images && product.images[1]) || img0;

  return (
    <article className="p-card">
      <div className="p-media">
        {out ? (
          <span className="p-out-badge">Out of stock</span>
        ) : null}

        <Link href={`/product/${product.slug}`} aria-label={displayName} style={{ display: 'block', width: '100%', height: '100%' }}>
          <img className="main" src={optimizeImageUrl(img0, 600)} alt={displayName} loading="lazy" />
          <img className="alt" src={optimizeImageUrl(img1, 600)} alt={`${displayName} alternate view`} loading="lazy" />
        </Link>
      </div>

      <div className="p-body">
        <div className="kv-p-toprow">
          <div className="kv-p-main" style={{ minWidth: 0, flex: 1 }}>
            <span className="p-cat">{product.categoryName || product.category}</span>
            <h3 className="p-name">
              <Link href={`/product/${product.slug}`}>{displayName}</Link>
            </h3>
          </div>
          <div className="kv-p-price" style={{ textAlign: 'right', flexShrink: 0 }}>
            <span className="price-now">{formatPKR(product.price)}</span>
            {product.oldPrice ? <s className="price-old">{formatPKR(product.oldPrice)}</s> : null}
          </div>
        </div>

        <div className="kv-p-foot">
          <div className="p-rate">
            <Star style={{ width: 12, height: 12, fill: '#d4922a', color: '#d4922a' }} />
            <b>{Number(product.rating || 5).toFixed(1)}</b>
            <span>({product.reviewCount || 0})</span>
          </div>

          {out ? (
            <span className="kv-card-cta disabled">Sold Out</span>
          ) : hasVariants ? (
            <Link href={`/product/${product.slug}`} className="kv-card-cta">
              <ShoppingBag style={{ width: 12, height: 12 }} />
              <span>Select Option</span>
            </Link>
          ) : (
            <button
              type="button"
              className="kv-card-cta"
              onClick={(e) => addToBag(product, 1, null, e.currentTarget)}
            >
              <ShoppingBag style={{ width: 12, height: 12 }} />
              <span>Add to Bag</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

