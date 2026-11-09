// lib/shopify/customerOrders.ts
import { ShopifyStorefrontClient } from '@/lib/shopify/client';
import { canCustomerCancel } from '@/lib/orders/cancellation';

interface Money {
  amount?: string;
  currencyCode?: string;
}

/** One order as the Storefront API returns it (GetCustomerOrders query). */
interface StorefrontOrder {
  id: string;
  orderNumber: number;
  processedAt: string;
  canceledAt?: string | null;
  financialStatus?: string;
  fulfillmentStatus?: string;
  totalPrice?: Money;
  lineItems?: {
    edges?: Array<{
      node: {
        title: string;
        quantity: number;
        variant?: { id?: string; title?: string; image?: { url: string }; price?: Money };
      };
    }>;
  };
}

/** One order in the shape the account pages use. */
export interface CustomerOrderEdge {
  node: {
    id: string;
    orderNumber: string;
    createdAt: string;
    email: string;
    totalPrice: { amount: string; currencyCode: string };
    financialStatus?: string;
    fulfillmentStatus?: string;
    /** Set once the order is cancelled. */
    cancelledAt?: string | null;
    /** Whether the customer can still cancel it themselves (nothing packed or shipped). */
    canCancel: boolean;
    /** Paid online, so cancelling refunds the payment. */
    isPrepaid: boolean;
    lineItems: {
      edges: Array<{
        node: {
          id: string;
          title: string;
          quantity: number;
          variant: {
            id: string;
            title: string;
            image?: { url: string };
            price: { amount: string; currencyCode: string };
          };
        };
      }>;
    };
  };
}

/**
 * Fetches the signed-in customer's own orders with their Storefront customer token.
 * Never use the admin token for customer-facing order data: it can read every order.
 */
export async function fetchCustomerOrders(customerAccessToken: string): Promise<CustomerOrderEdge[]> {
  const shopUrl = process.env.SHOPIFY_APP_URL;
  const storefrontToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  if (!shopUrl || !storefrontToken) throw new Error('Store is not configured');

  const client = new ShopifyStorefrontClient(shopUrl, storefrontToken);
  const data = await client.request(
    `query GetCustomerOrders($customerAccessToken: String!) {
      customer(customerAccessToken: $customerAccessToken) {
        orders(first: 20, sortKey: PROCESSED_AT, reverse: true) {
          edges {
            node {
              id
              orderNumber
              processedAt
              canceledAt
              financialStatus
              fulfillmentStatus
              totalPrice { amount currencyCode }
              lineItems(first: 20) {
                edges {
                  node {
                    title
                    quantity
                    variant {
                      id
                      title
                      image { url }
                      price { amount currencyCode }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }`,
    { customerAccessToken }
  );

  if (!data?.customer) throw new CustomerAuthError();

  const edges: Array<{ node: StorefrontOrder }> = data.customer.orders?.edges || [];
  return edges.map((edge): CustomerOrderEdge => {
    const node = edge.node;
    return {
      node: {
        id: node.id,
        orderNumber: `#${node.orderNumber}`,
        createdAt: node.processedAt,
        email: '',
        totalPrice: {
          amount: node.totalPrice?.amount || '0',
          currencyCode: node.totalPrice?.currencyCode || 'INR',
        },
        financialStatus: node.financialStatus,
        fulfillmentStatus: node.fulfillmentStatus,
        cancelledAt: node.canceledAt ?? null,
        canCancel: canCustomerCancel({ cancelledAt: node.canceledAt, fulfillmentStatus: node.fulfillmentStatus }),
        isPrepaid: ['PAID', 'PARTIALLY_PAID', 'PARTIALLY_REFUNDED'].includes(String(node.financialStatus)),
        lineItems: {
          edges: (node.lineItems?.edges || []).map((itemEdge) => {
            const item = itemEdge.node;
            return {
              node: {
                id: item.variant?.id || '',
                title: item.title,
                quantity: item.quantity,
                variant: {
                  id: item.variant?.id || '',
                  title: item.variant?.title || '',
                  image: item.variant?.image ? { url: item.variant.image.url } : undefined,
                  price: {
                    amount: item.variant?.price?.amount || '0',
                    currencyCode: item.variant?.price?.currencyCode || 'INR',
                  },
                },
              },
            };
          }),
        },
      },
    };
  });
}

/** The customer token is missing, expired or invalid. */
export class CustomerAuthError extends Error {
  constructor() {
    super('Not authenticated');
  }
}
