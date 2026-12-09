-- Orders closed off as an in-shop sale (final bill done on the shop's own till, no weights needed).
-- Set by "Shop sale — close order" (Settings → Payments → Checkout: deposit online, checkout in shop / either).
alter table public.order_orders add column if not exists closed_in_shop_at timestamptz;
comment on column public.order_orders.closed_in_shop_at is 'When staff closed the order as a shop sale (paid at the shop till). Null = not a shop sale.';
