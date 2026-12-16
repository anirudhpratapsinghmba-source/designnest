type RazorpayOptions = {
  key: string; amount: number; currency: string; name: string; description: string; order_id: string;
  theme?: { color: string };
  handler: (payment: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => void | Promise<void>;
  modal?: { ondismiss?: () => void };
};
interface Window {
  Razorpay?: new (options: RazorpayOptions) => { open: () => void };
}
