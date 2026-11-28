interface CheckoutCardProps {
  id: number;
  name: string;
  quantity: number;
  price: number;
  image: string;
  user_quantity: number;
  handleRemoveFromCheckout: (id: number) => void;
}
export default function CheckoutCard({
  id,
  name,
  price,
  user_quantity,
  image,
  handleRemoveFromCheckout,
}: CheckoutCardProps) {
  return (
    <div className="CheckoutCard">
      <div className="CheckoutCardTitle">
        <h4>{name}</h4>
        <img src={image} alt="" width="40px" />
      </div>
      <div className="CheckoutCardBody">
        <p>Price: {price.toFixed(2)}$</p>
        <p>Quantity: {user_quantity}</p>
        <p>Total: {(user_quantity * price).toFixed(2)}$</p>
        <button onClick={() => handleRemoveFromCheckout(id)}>Remove</button>
      </div>
    </div>
  );
}
