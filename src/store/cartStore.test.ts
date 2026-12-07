import { describe, expect, it } from "vitest";
import { useCartStore } from "./cartStore";

describe("cart minimum order quantity", () => {
  it("enforces the product minimum when items are added or decremented", () => {
    const cart = useCartStore.getState();
    cart.clearCart();
    cart.addItem(
      {
        productId: "low-cost-product",
        name: "Low-cost product",
        image: "",
        price: 5,
        minOrderQty: 5,
      },
      1,
    );

    expect(useCartStore.getState().items[0]?.quantity).toBe(5);

    useCartStore.getState().updateQty("low-cost-product", 2);
    expect(useCartStore.getState().items[0]?.quantity).toBe(5);

    useCartStore.getState().decrementItem("low-cost-product");
    expect(useCartStore.getState().items[0]?.quantity).toBe(5);

    useCartStore.getState().clearCart();
  });
});
