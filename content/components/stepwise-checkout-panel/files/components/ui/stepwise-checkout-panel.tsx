"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Check, CreditCard, Lock, MapPin, Minus, PackageCheck, Plus, Truck, Wallet } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export interface CheckoutProduct {
  id: string;
  name: string;
  /** Unit price in the main currency unit, e.g. 129.5 */
  price: number;
  image: string;
  /** Short variant text, e.g. "Sand / Large". */
  variant?: string;
  quantity?: number;
}

export interface ShippingOption {
  id: string;
  label: string;
  eta: string;
  price: number;
}

export interface CheckoutAddress {
  name: string;
  email: string;
  street: string;
  city: string;
  postcode: string;
  country: string;
}

export interface CheckoutOrder {
  items: (CheckoutProduct & { quantity: number })[];
  address: CheckoutAddress;
  shipping: ShippingOption;
  payment: "card" | "wallet";
  subtotal: number;
  tax: number;
  total: number;
}

export interface StepwiseCheckoutPanelProps {
  products?: CheckoutProduct[];
  shippingOptions?: ShippingOption[];
  currency?: string;
  locale?: string;
  /** Tax rate applied to subtotal + shipping, e.g. 0.08 */
  taxRate?: number;
  onQuantityChange?: (id: string, quantity: number) => void;
  onPlaceOrder?: (order: CheckoutOrder) => void;
  className?: string;
}

const DEFAULT_PRODUCTS: CheckoutProduct[] = [
  {
    id: "p1",
    name: "Halden Wool Overshirt",
    price: 148,
    image: "https://picsum.photos/seed/overshirt/160/160",
    variant: "Oat / M",
    quantity: 1,
  },
  {
    id: "p2",
    name: "Field Canvas Tote",
    price: 64,
    image: "https://picsum.photos/seed/tote/160/160",
    variant: "Olive",
    quantity: 2,
  },
];

const DEFAULT_SHIPPING: ShippingOption[] = [
  { id: "std", label: "Standard", eta: "4 to 6 business days", price: 0 },
  { id: "exp", label: "Express", eta: "1 to 2 business days", price: 14 },
];

const STEPS = [
  { key: "shipping", label: "Shipping", icon: MapPin },
  { key: "payment", label: "Payment", icon: CreditCard },
  { key: "review", label: "Review", icon: PackageCheck },
] as const;

const EMPTY: CheckoutAddress = { name: "", email: "", street: "", city: "", postcode: "", country: "United States" };

const inputCls =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-xs outline-none transition placeholder:text-muted-foreground focus-visible:border-foreground/30 focus-visible:ring-4 focus-visible:ring-ring/15 aria-[invalid=true]:border-destructive";

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-muted-foreground">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** A three-step checkout (shipping, payment, review) with a live order summary, quantity controls and formatted prices. */
export default function StepwiseCheckoutPanel({
  products = DEFAULT_PRODUCTS,
  shippingOptions = DEFAULT_SHIPPING,
  currency = "USD",
  locale = "en-US",
  taxRate = 0.08,
  onQuantityChange,
  onPlaceOrder,
  className,
}: StepwiseCheckoutPanelProps) {
  const uid = useId();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(products.map((p) => [p.id, p.quantity ?? 1])));
  const [address, setAddress] = useState<CheckoutAddress>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutAddress, string>>>({});
  const [shipId, setShipId] = useState(shippingOptions[0]?.id ?? "");
  const [payment, setPayment] = useState<"card" | "wallet">("card");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
  const [cardError, setCardError] = useState<string | null>(null);
  const [placed, setPlaced] = useState(false);

  const fmt = useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const shipping = shippingOptions.find((s) => s.id === shipId) ?? shippingOptions[0];
  const items = products.map((p) => ({ ...p, quantity: qty[p.id] ?? p.quantity ?? 1 })).filter((p) => p.quantity > 0);
  const subtotal = items.reduce((s, p) => s + p.price * p.quantity, 0);
  const tax = Math.round((subtotal + (shipping?.price ?? 0)) * taxRate * 100) / 100;
  const total = subtotal + (shipping?.price ?? 0) + tax;
  const count = items.reduce((s, p) => s + p.quantity, 0);

  const changeQty = (id: string, next: number) => {
    const q = Math.max(0, Math.min(9, next));
    setQty((cur) => ({ ...cur, [id]: q }));
    onQuantityChange?.(id, q);
  };

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
  };

  const validateAddress = () => {
    const e: Partial<Record<keyof CheckoutAddress, string>> = {};
    if (!address.name.trim()) e.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(address.email)) e.email = "Enter a valid email";
    if (!address.street.trim()) e.street = "Enter a street address";
    if (!address.city.trim()) e.city = "Enter a city";
    if (!address.postcode.trim()) e.postcode = "Enter a postcode";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = () => {
    if (payment === "wallet") return true;
    const digits = card.number.replace(/\D/g, "");
    if (digits.length < 15 || !/^\d{2}\s?\/\s?\d{2}$/.test(card.expiry) || !/^\d{3,4}$/.test(card.cvc)) {
      setCardError("Check the card number, expiry (MM/YY) and security code.");
      return false;
    }
    setCardError(null);
    return true;
  };

  const next = () => {
    if (step === 0 && !validateAddress()) return;
    if (step === 1 && !validatePayment()) return;
    if (step < 2) return go(step + 1);
    if (!shipping) return;
    setPlaced(true);
    onPlaceOrder?.({ items, address, shipping, payment, subtotal, tax, total });
  };

  const set = (k: keyof CheckoutAddress) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setAddress((a) => ({ ...a, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const fid = (k: string) => `${uid}-${k}`;
  const inv = (k: keyof CheckoutAddress) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${fid(k)}-err` : undefined,
  });

  const slide = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, x: dir * 24 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: dir * -24 },
      };

  return (
    <section className={cn("mx-auto w-full max-w-5xl px-4 py-10 text-foreground sm:px-6", className)}>
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Steps */}
        <div className="min-w-0 rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-7">
          {placed ? (
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex min-h-[420px] flex-col items-center justify-center text-center"
              role="status"
            >
              <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
                <Check className="size-8" aria-hidden />
              </span>
              <h2 className="mt-6 text-2xl font-semibold tracking-tight">Order placed</h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Thanks{address.name ? `, ${address.name.split(" ")[0]}` : ""}. A receipt for {fmt.format(total)} is on its way to{" "}
                {address.email || "your inbox"}. Estimated delivery: {shipping?.eta.toLowerCase()}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPlaced(false);
                  go(0);
                }}
                className="mt-6 h-10 rounded-xl border border-border px-4 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                Start a new order
              </button>
            </motion.div>
          ) : (
            <>
              <nav aria-label="Checkout progress">
                <ol className="flex items-center gap-2">
                  {STEPS.map((s, i) => {
                    const done = i < step;
                    const current = i === step;
                    return (
                      <li key={s.key} className="flex min-w-0 flex-1 items-center gap-2">
                        <button
                          type="button"
                          disabled={i > step}
                          onClick={() => go(i)}
                          aria-current={current ? "step" : undefined}
                          className="flex min-w-0 items-center gap-2 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
                        >
                          <span
                            className={cn(
                              "grid size-8 shrink-0 place-items-center rounded-full border text-xs font-semibold transition-colors",
                              done && "border-primary bg-primary text-primary-foreground",
                              current && "border-primary text-primary",
                              !done && !current && "border-border text-muted-foreground",
                            )}
                          >
                            {done ? <Check className="size-4" aria-hidden /> : i + 1}
                          </span>
                          <span className={cn("hidden truncate text-sm font-medium sm:block", !current && !done && "text-muted-foreground")}>
                            {s.label}
                          </span>
                        </button>
                        {i < STEPS.length - 1 && (
                          <span className="relative h-px flex-1 bg-border" aria-hidden>
                            <span
                              className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-500"
                              style={{ width: done ? "100%" : "0%" }}
                            />
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>

              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  next();
                }}
                className="mt-7"
              >
                <div className="relative min-h-[360px] overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={step} {...slide} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
                      {step === 0 && (
                        <fieldset className="space-y-5">
                          <legend className="text-lg font-semibold">Where should we send it?</legend>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Field id={fid("name")} label="Full name" error={errors.name}>
                              <input id={fid("name")} autoComplete="name" value={address.name} onChange={set("name")} className={inputCls} placeholder="Maya Lindqvist" {...inv("name")} />
                            </Field>
                            <Field id={fid("email")} label="Email" error={errors.email}>
                              <input id={fid("email")} type="email" autoComplete="email" value={address.email} onChange={set("email")} className={inputCls} placeholder="maya@example.com" {...inv("email")} />
                            </Field>
                            <Field id={fid("street")} label="Street address" error={errors.street} className="sm:col-span-2">
                              <input id={fid("street")} autoComplete="street-address" value={address.street} onChange={set("street")} className={inputCls} placeholder="418 Larkin Street, Apt 3" {...inv("street")} />
                            </Field>
                            <Field id={fid("city")} label="City" error={errors.city}>
                              <input id={fid("city")} autoComplete="address-level2" value={address.city} onChange={set("city")} className={inputCls} placeholder="San Francisco" {...inv("city")} />
                            </Field>
                            <div className="grid grid-cols-2 gap-4">
                              <Field id={fid("postcode")} label="Postcode" error={errors.postcode}>
                                <input id={fid("postcode")} autoComplete="postal-code" value={address.postcode} onChange={set("postcode")} className={inputCls} placeholder="94102" {...inv("postcode")} />
                              </Field>
                              <Field id={fid("country")} label="Country">
                                <select id={fid("country")} autoComplete="country-name" value={address.country} onChange={set("country")} className={cn(inputCls, "px-2")}>
                                  <option>United States</option>
                                  <option>Canada</option>
                                  <option>United Kingdom</option>
                                  <option>Germany</option>
                                  <option>Australia</option>
                                </select>
                              </Field>
                            </div>
                          </div>
                          <div role="radiogroup" aria-label="Delivery speed" className="grid gap-3 sm:grid-cols-2">
                            {shippingOptions.map((o) => {
                              const on = o.id === shipId;
                              return (
                                <label
                                  key={o.id}
                                  className={cn(
                                    "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                                    on ? "border-primary bg-primary/5" : "border-border hover:bg-muted/60",
                                  )}
                                >
                                  <input type="radio" name={`${uid}-ship`} value={o.id} checked={on} onChange={() => setShipId(o.id)} className="sr-only" />
                                  <Truck className={cn("size-5 shrink-0", on ? "text-primary" : "text-muted-foreground")} aria-hidden />
                                  <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-medium">{o.label}</span>
                                    <span className="block text-xs text-muted-foreground">{o.eta}</span>
                                  </span>
                                  <span className="text-sm font-medium tabular-nums">{o.price === 0 ? "Free" : fmt.format(o.price)}</span>
                                </label>
                              );
                            })}
                          </div>
                        </fieldset>
                      )}

                      {step === 1 && (
                        <fieldset className="space-y-5">
                          <legend className="text-lg font-semibold">How would you like to pay?</legend>
                          <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-2 gap-3">
                            {(
                              [
                                { id: "card", label: "Card", icon: CreditCard },
                                { id: "wallet", label: "Wallet", icon: Wallet },
                              ] as const
                            ).map((m) => {
                              const on = payment === m.id;
                              return (
                                <label
                                  key={m.id}
                                  className={cn(
                                    "flex cursor-pointer items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                                    on ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground hover:bg-muted/60",
                                  )}
                                >
                                  <input type="radio" name={`${uid}-pay`} value={m.id} checked={on} onChange={() => setPayment(m.id)} className="sr-only" />
                                  <m.icon className="size-4" aria-hidden />
                                  {m.label}
                                </label>
                              );
                            })}
                          </div>
                          {payment === "card" ? (
                            <div className="grid grid-cols-2 gap-4">
                              <Field id={fid("cc")} label="Card number" className="col-span-2">
                                <input
                                  id={fid("cc")}
                                  inputMode="numeric"
                                  autoComplete="cc-number"
                                  value={card.number}
                                  onChange={(e) => {
                                    const d = e.target.value.replace(/\D/g, "").slice(0, 16);
                                    setCard((c) => ({ ...c, number: d.replace(/(\d{4})(?=\d)/g, "$1 ") }));
                                  }}
                                  className={cn(inputCls, "font-mono tracking-wide")}
                                  placeholder="1234 1234 1234 1234"
                                  aria-invalid={cardError ? true : undefined}
                                />
                              </Field>
                              <Field id={fid("exp")} label="Expiry">
                                <input
                                  id={fid("exp")}
                                  inputMode="numeric"
                                  autoComplete="cc-exp"
                                  value={card.expiry}
                                  onChange={(e) => {
                                    const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                                    setCard((c) => ({ ...c, expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }));
                                  }}
                                  className={cn(inputCls, "font-mono")}
                                  placeholder="MM/YY"
                                  aria-invalid={cardError ? true : undefined}
                                />
                              </Field>
                              <Field id={fid("cvc")} label="Security code">
                                <input
                                  id={fid("cvc")}
                                  inputMode="numeric"
                                  autoComplete="cc-csc"
                                  value={card.cvc}
                                  onChange={(e) => setCard((c) => ({ ...c, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                                  className={cn(inputCls, "font-mono")}
                                  placeholder="CVC"
                                  aria-invalid={cardError ? true : undefined}
                                />
                              </Field>
                              {cardError && (
                                <p role="alert" className="col-span-2 text-xs text-destructive">
                                  {cardError}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="rounded-xl border border-dashed border-border bg-muted/40 p-5 text-sm text-muted-foreground">
                              You will confirm the payment in your wallet app after placing the order. Nothing is charged until then.
                            </div>
                          )}
                          <p className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Lock className="size-3.5" aria-hidden />
                            Payments are encrypted end to end. We never store full card numbers.
                          </p>
                        </fieldset>
                      )}

                      {step === 2 && (
                        <div className="space-y-5">
                          <h3 className="text-lg font-semibold">Check everything once more</h3>
                          <dl className="divide-y divide-border rounded-xl border border-border">
                            {[
                              {
                                label: "Ship to",
                                value: `${address.name}, ${address.street}, ${address.city} ${address.postcode}, ${address.country}`,
                                to: 0,
                              },
                              { label: "Delivery", value: `${shipping?.label}, ${shipping?.eta}`, to: 0 },
                              {
                                label: "Payment",
                                value: payment === "card" ? `Card ending ${card.number.replace(/\D/g, "").slice(-4)}` : "Digital wallet",
                                to: 1,
                              },
                            ].map((r) => (
                              <div key={r.label} className="flex items-start gap-4 p-4">
                                <dt className="w-20 shrink-0 text-xs font-medium text-muted-foreground">{r.label}</dt>
                                <dd className="min-w-0 flex-1 text-sm break-words">{r.value}</dd>
                                <button
                                  type="button"
                                  onClick={() => go(r.to)}
                                  className="rounded-md text-xs font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  Edit
                                </button>
                              </div>
                            ))}
                          </dl>
                          <p className="text-xs text-muted-foreground">
                            By placing the order you agree to the terms of sale. You can return unworn items within 30 days.
                          </p>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-5">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => go(step - 1)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ArrowLeft className="size-4" aria-hidden />
                      Back
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    disabled={items.length === 0}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-50"
                  >
                    {step === 0 ? "Continue to payment" : step === 1 ? "Review order" : `Place order · ${fmt.format(total)}`}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        {/* Summary */}
        <aside aria-label="Order summary" className="h-fit rounded-3xl border border-border bg-muted/40 p-5 sm:p-6 lg:sticky lg:top-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-semibold">Order summary</h2>
            <span className="text-xs text-muted-foreground">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
          <ul className="mt-5 space-y-4">
            {items.length === 0 && <li className="text-sm text-muted-foreground">Your bag is empty.</li>}
            {items.map((p) => (
              <li key={p.id} className="flex gap-3">
                <img src={p.image} alt={p.name} width={64} height={64} loading="lazy" className="size-16 shrink-0 rounded-xl border border-border object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-sm font-medium tabular-nums">{fmt.format(p.price * p.quantity)}</p>
                  </div>
                  {p.variant && <p className="text-xs text-muted-foreground">{p.variant}</p>}
                  <div className="mt-2 inline-flex items-center rounded-lg border border-border bg-background" role="group" aria-label={`Quantity of ${p.name}`}>
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${p.name}`}
                      disabled={placed}
                      onClick={() => changeQty(p.id, p.quantity - 1)}
                      className="grid size-7 place-items-center rounded-l-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
                    >
                      <Minus className="size-3" aria-hidden />
                    </button>
                    <span className="w-6 text-center text-xs font-medium tabular-nums" aria-live="polite">
                      {p.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${p.name}`}
                      disabled={placed || p.quantity >= 9}
                      onClick={() => changeQty(p.id, p.quantity + 1)}
                      className="grid size-7 place-items-center rounded-r-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
                    >
                      <Plus className="size-3" aria-hidden />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">{fmt.format(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="tabular-nums">{!shipping || shipping.price === 0 ? "Free" : fmt.format(shipping.price)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tax ({Math.round(taxRate * 1000) / 10}%)</dt>
              <dd className="tabular-nums">{fmt.format(tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{fmt.format(total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
