import { useCallback, useEffect, useState, useMemo } from "react";
import type { ClothingFormData, ClothingProduct } from "../types";
import ItemsContainer from "./ItemsContainer";
import NavBar from "./NavBar";
import CheckoutContainer from "./CheckoutContainer";
import axios from "axios";
import FormComponent from "./FormComponent";

const API_URL = `${import.meta.env.VITE_API_URL ?? "http://localhost:3000"}/data`;

export interface ItemsContainerProps {
  products: ClothingProduct[];
  item_quantity: ItemsQuantity[];
  handleAdjustQuantityCounter: (
    id: number,
    delta: number,
    quantity: number,
  ) => void;
  handleAddToCheckout: (id: number, user_quantity: number) => void;

  handleEditProduct: (id: number) => void;
  handleDeleteProduct: (id: number) => void;
}

export interface ItemsQuantity {
  id: number;
  user_quantity: number;
  remaining_quantity: number;
}

export interface CheckoutItem {
  id: number;
  name: string;
  price: number;
  user_quantity: number;
  quantity: number;
  image: string;
}

export interface CheckoutContainerProps {
  checkout_items: CheckoutItem[];
  checkout_total: number;
  handleRemoveFromCheckout: (id: number) => void;
  handleEmptyCheckout: () => void;
}

interface CartLine {
  id: number;
  user_quantity: number;
}

interface Notice {
  type: "success" | "error";
  text: string;
}

function errorToText(error: unknown, fallback_text: string): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) { return "Cannot reach the server"; }

    return (error.response.data?.message ?? fallback_text);
  }
  return fallback_text;
}

export default function ThriftHappensApp() {
  const [products, setProducts] = useState<ClothingProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [load_error, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [editing_product, setEditingProduct] = useState<ClothingProduct | null>(null);

  const [cart, setCart] = useState<CartLine[]>([]);
  const [drafts, setDrafts] = useState<Record<number, number>>({});

  const [refresh_key, setRefreshKey] = useState(0);
  const refreshProducts = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let ignore = false;

    axios
      .get<ClothingProduct[]>(API_URL)
      .then((response) => {
        if (ignore) { return; }
        setProducts(response.data);
        setLoadError(null);
      })
      .catch((error) => {
        if (ignore) { return; }
        setLoadError(errorToText(error, "Failed while loading products"))
      })
      .finally(() => {
        if (!ignore) { setLoading(false) }
      });

    return () => {
      ignore = true;
    };
  }, [refresh_key]);






  const checkout_items: CheckoutItem[] = useMemo(() =>
    cart.flatMap((line) => {
      const product = products.find((prod) => prod.id === line.id);
      if (!product) { return []; }

      const user_quantity = Math.min(line.user_quantity, product.quantity);
      if (user_quantity <= 0) { return []; }

      return [
        {
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity: product.quantity,
          user_quantity
        }
      ];
    }),
    [cart, products],
  );

  const items_quantity: ItemsQuantity[] = useMemo(() =>
    products.map((product) => {
      const in_cart = checkout_items.find(
        (cart_item) => cart_item.id === product.id)?.user_quantity ?? 0;

      const remaining_quantity = Math.max(product.quantity - in_cart, 0);

      return {
        id: product.id,
        remaining_quantity,
        user_quantity: Math.min(drafts[product.id] ?? 0, remaining_quantity)
      };
    }),
    [products, checkout_items, drafts],
  );

  const checkout_total = checkout_items.reduce((sum, item) => sum + item.price * item.user_quantity, 0);



  // const [itemsQuantity, setItemsQuantity] = useState<ItemsQuantity[]>(
  //   products.map((prod) => ({
  //     id: prod.id,
  //     user_quantity: 0,
  //     remainQuantity: prod.quantity,
  //   })),
  // );

  // const [checkout_items, setCheckoutItems] = useState<CheckoutItem[]>([]);

  function handleAdjustQuantityCounter(id: number, delta: number, remaining_quantity: number) {
    setDrafts((prev) => ({
      ...prev,
      [id]: Math.min(Math.max((prev[id] ?? 0) + delta, 0), remaining_quantity),
    }));
  }

  function handleAddToCheckout(id: number, user_quantity: number) {
    if (user_quantity <= 0) { return; }

    setCart((prev) =>
      prev.some((line) => line.id === id)
        ? prev.map((line) => (line.id === id ? { ...line, user_quantity: line.user_quantity + user_quantity } : line))
        : [...prev, { id, user_quantity }],
    );
    setDrafts((prev) => ({ ...prev, [id]: 0 }));
  }

  function handleRemoveFromCheckout(id: number) {
    setCart((prev) => prev.filter((line) => line.id !== id));
  }

  function handleEmptyCheckout() {
    setCart([]);
    setDrafts({});
  }


  async function handleSubmitProduct(data: ClothingFormData): Promise<boolean> {
    try {
      // If true, a product is being edited
      if (editing_product) {
        await axios.patch(`${API_URL}/${editing_product.id}`, data);
        setNotice({ type: "success", text: `Updated "${data.name}"` });
        setEditingProduct(null); // Finished editing
      } else { //If editing_producting is null, then it's a new item
        await axios.post(API_URL, data);
        setNotice({ type: "success", text: `Added "${data.name}"` });
      }

      await refreshProducts(); // Updates product data for ItemCards
      return true;
    } catch (error) {
      setNotice({ type: "error", text: errorToText(error, "Unable to save listing") });

      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setEditingProduct(null);
        await refreshProducts();
      }
      return false;
    }
  }

  async function handleDeleteProduct(id: number) {
    const target = products.find((product) => product.id === id);

    try {
      await axios.delete(`${API_URL}/${id}`);
      setNotice({ type: "success", text: `Successfully deleted "${target?.name ?? id}"` });
      setCart((prev) => prev.filter((line) => line.id !== id));

      if (editing_product?.id === id) { setEditingProduct(null) }
    } catch (error) {
      setNotice({ type: "error", text: errorToText(error, "Unable to delete product") });
    }
    await refreshProducts();
  }

  function handleEditProduct(id: number) {
    const product = products.find((prod) => prod.id === id);
    if (product) {
      setEditingProduct(product);
    }
  }

  return (
    <div>
      <NavBar />
      {notice && <p>{notice.text}</p>}
      <FormComponent
        products={products}
        editing_product={editing_product}
        onSubmit={handleSubmitProduct}
        onCancel={() => setEditingProduct(null)}
      />
      <div className="MainAppBody">
        {loading ? (
          <p>Loading clothing products...</p>
        ) : load_error ? (
          <div>
            <p>{load_error}</p>
            <button onClick={refreshProducts}>Retry</button>
          </div>
        ) : products.length === 0 ? (
          <p>There are no clothing items at the moment.</p>
        ) : (

          <ItemsContainer
            products={products}
            item_quantity={items_quantity}
            handleAdjustQuantityCounter={handleAdjustQuantityCounter}
            handleAddToCheckout={handleAddToCheckout}
            handleEditProduct={handleEditProduct}
            handleDeleteProduct={handleDeleteProduct}
          />
        )}
        <CheckoutContainer
          checkout_items={checkout_items}
          checkout_total={checkout_total}
          handleRemoveFromCheckout={handleRemoveFromCheckout}
          handleEmptyCheckout={handleEmptyCheckout}
        />
      </div>
    </div >
  );
}
