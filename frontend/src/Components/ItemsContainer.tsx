import type { ClothingProduct } from "../types";
import type { ItemsContainerProps, ItemsQuantity } from "./ThriftHappensApp";
import ItemCard from "./ItemCard";

export default function ItemsContainer({
  products,
  item_quantity,
  handleAdjustQuantityCounter,
  handleAddToCheckout,
  handleEditProduct,
  handleDeleteProduct,
}: ItemsContainerProps) {
  return (
    <div className="ItemsContainer">
      {products.map((product: ClothingProduct) => {
        const itemQuantityObj: ItemsQuantity = item_quantity.find(
          (item) => item.id === product.id,
        ) || { id: -1, user_quantity: 0, remaining_quantity: 0 };
        return (
          <ItemCard
            key={product.id}
            {...product}
            item_quantity={itemQuantityObj.user_quantity}
            remaining_quantity={itemQuantityObj.remaining_quantity}
            handleAdjustQuantityCounter={handleAdjustQuantityCounter}
            handleAddToCheckout={handleAddToCheckout}
            handleEditProduct={handleEditProduct}
            handleDeleteProduct={handleDeleteProduct}
          />
        );
      })}
    </div>
  );
}
