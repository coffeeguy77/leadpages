'use strict';

/**
 * How orders are finished off (Settings → Payments → "Checkout").
 *   platform  every order is finished in the platform: weigh each item, final bill, then collected / completed (default)
 *   shop      deposit online, checkout in the shop: the shop's till does the final bill; "Shop sale" closes the order
 *             and no weights are needed
 *   both      either, per order: "Shop sale" skips the weights, "Mark collected / completed" still needs them
 */
const MODES = ['platform', 'shop', 'both'];

function checkoutMode(system) {
  const m = system && system.settings && system.settings.checkout_mode;
  return MODES.indexOf(m) >= 0 ? m : 'platform';
}

/** Do collected / completed need every weighed item's weight first? */
function weightsRequiredToClose(system, shopSale) {
  const m = checkoutMode(system);
  if (m === 'shop') return false;
  if (m === 'both' && shopSale) return false;
  return true;
}

function shopSaleAllowed(system) {
  return checkoutMode(system) !== 'platform';
}

module.exports = { MODES, checkoutMode, weightsRequiredToClose, shopSaleAllowed };
