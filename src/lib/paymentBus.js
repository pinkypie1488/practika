const EVENT = "sp:open-payment";

export function openPayment(detail = {}) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail }));
}

export function onOpenPayment(handler) {
  const listener = (event) => handler(event.detail || {});
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
