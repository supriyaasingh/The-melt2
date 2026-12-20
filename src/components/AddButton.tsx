import { useRef, useState } from 'react';
import { addToBag } from '../lib/fly';
import { productImg, type Product } from '../content/products';

export function AddButton({ product, className = 'btn btn--sm', label = 'Add', meta }: { product: Product; className?: string; label?: string; meta?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [done, setDone] = useState(false);
  return (
    <button
      ref={ref}
      className={className}
      aria-label={`Add ${product.name} to bag`}
      onClick={() => {
        addToBag({ id: product.id, name: product.name, price: product.price, variant: product.variant, meta }, ref.current, productImg(product.variant, false, 600));
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
    >
      {done ? 'Added ✓' : <>{label} <span className="arrow">+</span></>}
    </button>
  );
}
