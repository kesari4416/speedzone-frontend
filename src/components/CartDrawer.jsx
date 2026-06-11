import React from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/contexts/CartContext";
import { formatINR } from "@/lib/api";
import { resolveImg } from "@/components/ProductCard";

export default function CartDrawer() {
  const { items, open, setOpen, updateQty, remove, subtotal } = useCart();
  const navigate = useNavigate();

  const goCheckout = () => { setOpen(false); navigate("/checkout"); };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        data-testid="cart-drawer"
        side="right"
        className="w-full sm:max-w-md bg-white border-l border-gray-200 text-gray-900 p-0 flex flex-col"
      >
        <SheetHeader className="px-6 py-4 border-b border-gray-200">
          <SheetTitle className="font-display text-xl font-bold text-gray-900 flex items-center justify-between">
            <span className="flex items-center gap-2"><ShoppingBag className="w-5 h-5" /> Your Cart</span>
            <span className="text-xs font-medium text-gray-500">{items.length} item{items.length !== 1 ? "s" : ""}</span>
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div data-testid="cart-empty-state" className="text-center py-20">
              <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Your cart is empty</p>
            </div>
          ) : items.map((it) => (
            <div key={it.id} data-testid={`cart-item-${it.id}`} className="flex gap-3 border border-gray-100 rounded-md p-3">
              <img src={resolveImg(it.image_url)} alt={it.name} className="w-20 h-20 object-cover rounded bg-gray-50" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 line-clamp-2">{it.name}</div>
                <div className="text-sm text-[#E53935] font-bold mt-1">{formatINR(it.price)}</div>
                <div className="flex items-center gap-2 mt-2">
                  <button data-testid={`cart-dec-${it.id}`} onClick={() => updateQty(it.id, it.quantity - 1)} className="w-7 h-7 border border-gray-200 rounded flex items-center justify-center text-gray-600 hover:border-[#E53935]"><Minus className="w-3 h-3" /></button>
                  <span data-testid={`cart-qty-${it.id}`} className="text-sm font-semibold w-6 text-center">{it.quantity}</span>
                  <button data-testid={`cart-inc-${it.id}`} onClick={() => updateQty(it.id, it.quantity + 1)} className="w-7 h-7 border border-gray-200 rounded flex items-center justify-center text-gray-600 hover:border-[#E53935]"><Plus className="w-3 h-3" /></button>
                  <button data-testid={`cart-remove-${it.id}`} onClick={() => remove(it.id)} className="ml-auto p-1 text-gray-400 hover:text-[#E53935]"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-200 p-6 space-y-3 bg-gray-50">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-gray-600">Subtotal</span>
            <span data-testid="cart-subtotal" className="text-2xl font-bold text-gray-900">{formatINR(subtotal)}</span>
          </div>
          <div className="text-xs text-gray-500">Shipping & taxes calculated at checkout.</div>
          <button
            data-testid="cart-checkout-button"
            disabled={items.length === 0}
            onClick={goCheckout}
            className="w-full bg-[#E53935] text-white py-3 rounded-md font-semibold hover:bg-[#C62828] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Proceed to Checkout
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
