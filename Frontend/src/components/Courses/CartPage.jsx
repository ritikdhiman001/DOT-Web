import { useCart } from "@/context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { IoTrashOutline, IoAdd, IoRemove, IoArrowBack } from "react-icons/io5";
import { toast } from "react-toastify";
import axios from "axios";
import { apiBaseUrl } from "@/utils/common";
import { useAuth } from "@/context/AuthContext";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const CartPage = () => {
  const { cart, addToCart, removeFromCart, decrementQuantity, clearCart } =
    useCart();

  const navigate = useNavigate();
  const { fetchOrders } = useAuth();

  const handleCheckout = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Please Login First");
        navigate("/login");
        return;
      }

      if (cart.length === 0) {
        toast.error("Cart is Empty");
        return;
      }

      const { data } = await axios.post(
        `${apiBaseUrl}/api/payment/create-order`,
        { courseId: cart[0].id },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (data.free) {
        await fetchOrders();
        clearCart();
        toast.success("Enrolled Successfully");
        navigate("/purchasescourse");
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY,
        amount: data.order.amount,
        currency: "INR",
        name: "Ritik Academy",
        description: "Course Purchase",
        order_id: data.order.id,

        handler: async function (response) {
          try {
            await axios.post(
              `${apiBaseUrl}/api/payment/verify`,
              {
                ...response,
                courseId: cart[0].id,
              },
              {
                headers: { Authorization: `Bearer ${token}` },
              },
            );

            await fetchOrders();
            clearCart();
            toast.success("Courses Purchased Successfully 🎉");
            navigate("/purchasescourse");
          } catch (error) {
            toast.error(
              error?.response?.data?.message || "Payment verification failed",
            );
          }
        },

        theme: {
          color: "#1e3a8a",
        },
      };

      if (!window.Razorpay) {
        toast.error("Payment SDK failed to load");
        return;
      }

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Payment failed");
    }
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const total = subtotal;

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 transition-colors duration-300">
        <div className="text-5xl md:text-6xl mb-4 animate-bounce">🛒</div>

        <h2 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white mb-2 text-center">
          Your cart is empty
        </h2>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-7 text-center max-w-xs">
          Looks like you haven't added anything to your cart yet.
        </p>

        <Button
          asChild
          className="bg-blue-900 hover:bg-blue-800 text-white rounded-full px-7 py-2.5 h-auto text-sm font-semibold shadow-md"
        >
          <Link to="/courses">Explore Courses</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950 py-6 md:py-9 px-4 md:px-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-7 md:mb-8">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="rounded-full bg-white dark:bg-gray-900 shadow-sm text-blue-900 dark:text-blue-300 hover:text-blue-900 dark:hover:text-blue-400"
          >
            <Link to="/courses" aria-label="Back to courses">
              <IoArrowBack size={19} />
            </Link>
          </Button>

          <h1 className="text-2xl md:text-[28px] font-bold text-gray-900 dark:text-white">
            Shopping Cart
          </h1>

          <span className="text-gray-400 dark:text-gray-500 font-medium text-xs md:text-sm">
            ({cart.length} items)
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <Card
                key={item.id}
                className="bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 rounded-xl p-4 md:p-5 shadow-sm hover:shadow-md dark:hover:shadow-black/20 transition-all gap-0 py-0"
              >
                <CardContent className="p-0 flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full sm:w-28 h-36 sm:h-24 object-cover rounded-lg bg-gray-100 dark:bg-gray-800"
                  />

                  <div className="flex-1 text-center sm:text-left w-full">
                    <h3 className="font-semibold text-base text-gray-800 dark:text-gray-100 line-clamp-2">
                      {item.title}
                    </h3>

                    <p className="text-blue-800 dark:text-blue-400 text-sm font-semibold mt-1">
                      ${item.price}
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 md:gap-7">
                    <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (item.quantity > 1) {
                            decrementQuantity(item.id);
                          } else {
                            removeFromCart(item.id);
                          }
                        }}
                        aria-label={
                          item.quantity === 1
                            ? "Remove item"
                            : "Decrease quantity"
                        }
                        className="h-7 w-7 p-0 text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400"
                      >
                        {item.quantity === 1 ? (
                          <IoTrashOutline size={16} />
                        ) : (
                          <IoRemove size={16} />
                        )}
                      </Button>

                      <span className="font-semibold text-sm w-5 text-center text-gray-900 dark:text-white">
                        {item.quantity}
                      </span>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => addToCart(item)}
                        aria-label="Increase quantity"
                        className="h-7 w-7 p-0 text-gray-600 dark:text-gray-300 hover:text-blue-900 dark:hover:text-blue-400"
                      >
                        <IoAdd size={16} />
                      </Button>
                    </div>

                    {/* Item Total */}
                    <div className="text-right sm:min-w-20">
                      <p className="hidden sm:block text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                        Total
                      </p>

                      <p className="font-semibold text-base text-gray-900 dark:text-white">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="bg-white dark:bg-gray-900 rounded-2xl p-5 md:p-6 shadow-md border border-gray-200 dark:border-gray-800 lg:sticky lg:top-28 transition-colors gap-0 py-0">
              <CardContent className="p-0">
                <h2 className="text-lg md:text-xl font-bold mb-5 text-gray-900 dark:text-white">
                  Order Summary
                </h2>

                <div className="space-y-4 mb-5">
                  <div className="flex justify-between text-gray-600 dark:text-gray-300 text-sm font-medium">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  <div className="h-px bg-gray-100 dark:bg-gray-800" />

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                      Total Amount
                    </span>

                    <span className="text-xl md:text-2xl font-bold text-blue-900 dark:text-blue-400">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <Button
                  onClick={handleCheckout}
                  className="w-full h-11 bg-blue-900 dark:bg-blue-700 text-white rounded-xl font-semibold text-sm hover:bg-blue-800 dark:hover:bg-blue-600 hover:scale-[1.01] active:scale-95 transition-all shadow-md shadow-blue-900/15"
                >
                  Proceed to Checkout
                </Button>

                <p className="text-center text-gray-400 dark:text-gray-500 text-xs mt-4">
                  Secure SSL Encryption & 30-Day Money Back Guarantee
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
