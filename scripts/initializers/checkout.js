import { initializers } from '@dropins/tools/initializer.js';
import { initialize, setEndpoint } from '@dropins/storefront-checkout/api.js';
import * as cartApi from '@dropins/storefront-cart/api.js';
import { initializeDropin } from './index.js';
import { CORE_FETCH_GRAPHQL, fetchPlaceholders } from '../commerce.js';

const FREE_SHIPPING_THRESHOLD = 50;

function hasFreeShippingThreshold(cartData) {
  const subtotal = cartData?.subtotal?.excludingTax;
  return subtotal?.currency === 'USD' && subtotal.value >= FREE_SHIPPING_THRESHOLD;
}

function selectShippingMethod(methods) {
  const freeMethod = hasFreeShippingThreshold(cartApi.getCartDataFromCache())
    ? methods.find((method) => Number(method.amount.value) === 0)
    : null;

  return freeMethod || methods[0] || null;
}

await initializeDropin(async () => {
  // Set Fetch GraphQL (Core)
  setEndpoint(CORE_FETCH_GRAPHQL);

  // Fetch placeholders
  const labels = await fetchPlaceholders('placeholders/checkout.json');
  const langDefinitions = {
    default: {
      ...labels,
    },
  };
  let hasLoggedMissingFreeRate = false;

  // Initialize checkout
  return initializers.mountImmediately(initialize, {
    langDefinitions,
    defaults: {
      selectedShippingMethod: selectShippingMethod,
    },
    shipping: {
      filterOptions: (methods) => {
        if (!hasFreeShippingThreshold(cartApi.getCartDataFromCache())) {
          hasLoggedMissingFreeRate = false;
          return methods;
        }

        const freeMethods = methods.filter((method) => Number(method.amount.value) === 0);
        if (methods.length && !freeMethods.length && !hasLoggedMissingFreeRate) {
          console.error(
            'Free shipping threshold reached, but Commerce did not return a free shipping method. Configure a free shipping rate for orders of $50 or more.',
          );
          hasLoggedMissingFreeRate = true;
        } else if (freeMethods.length) {
          hasLoggedMissingFreeRate = false;
        }

        return freeMethods;
      },
    },
  });
})();
