import CheckoutCard from "./CheckoutCard";
import type { CheckoutItem, CheckoutContainerProps } from "./ThriftHappensApp";

export default function CheckoutContainer({
  checkout_items,
  checkout_total,
  handleRemoveFromCheckout,
  handleEmptyCheckout,
}: CheckoutContainerProps) {
  return (
    <div>
      <div className="CheckoutContainer">
        <h2>{checkout_items.length === 0 ? "Cart Empty" : "Cart"}</h2>
        {checkout_items.map((item: CheckoutItem) => (
          <CheckoutCard
            key={item.id}
            {...item}
            handleRemoveFromCheckout={handleRemoveFromCheckout}
          />
        ))}
        {checkout_items.length > 0 && (
          <div>
            <button onClick={() => handleEmptyCheckout()}>
              Empty Checkout
            </button>
            <h2>Total: {checkout_total.toFixed(2)}$</h2>
          </div>
        )}
      </div>
    </div>
  );
}
