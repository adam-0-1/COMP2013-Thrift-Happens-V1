import type { ClothingProduct } from "../types";
import AdjustQuantityCounter from "./AdjustQuantityCounter";

interface ItemCardProps extends ClothingProduct {
  remaining_quantity: number;

  handleAdjustQuantityCounter: (
    id: number,
    delta: number,
    quantity: number,
  ) => void;

  handleAddToCheckout: (id: number, user_quantity: number) => void;

  handleEditProduct: (id: number) => void;
  handleDeleteProduct: (id: number) => void;
}

export default function ItemCard({
  id,
  name,
  fit,
  category,
  color,
  description,
  size,
  price,
  image,
  item_quantity,
  remaining_quantity,
  handleAdjustQuantityCounter,
  handleAddToCheckout,
  handleEditProduct,
  handleDeleteProduct,
}: ItemCardProps) {
  return (
    <div className="ItemCard">
      <h3>{name}</h3>
      <img src={image} alt="" width="100px" />
      <p>Fit: {fit}</p>
      <p>Category: {category}</p>
      <p>Color: {color}</p>
      <p>{description}</p>
      <p>Size: {size}</p>
      <p>
        <b>Price:</b> {price.toFixed(2)}$
      </p>
      <p>
        <b>Quantity:</b> {remaining_quantity}
      </p>
      <br />
      <div>
        <AdjustQuantityCounter
          userQuantity={item_quantity}
          quantity={remaining_quantity}
          id={id}
          handleAdjustQuantityCounter={handleAdjustQuantityCounter}
        />
        <br />
        <button
          onClick={() => handleAddToCheckout(id, item_quantity)}
          disabled={remaining_quantity <= 0}
        >
          {remaining_quantity > 0 ? `Add to Checkout` : `Out of Stock`}
        </button>

        <div className="ItemCardManagement">
          <button onClick={() => handleEditProduct(id)}>Edit</button>
          <button onClick={() => handleDeleteProduct(id)}>Delete</button>
        </div>
      </div>
    </div>
  );
}
