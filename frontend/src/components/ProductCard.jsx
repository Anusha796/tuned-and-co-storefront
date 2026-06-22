import { useCart } from '../CartContext';

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  return (
    <article className="product-card">
      <div className="product-card__image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-card__tag">{formatPrice(product.price)}</span>
      </div>
      <div className="product-card__body">
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <button onClick={() => addItem(product)}>Add to case</button>
      </div>
    </article>
  );
}
