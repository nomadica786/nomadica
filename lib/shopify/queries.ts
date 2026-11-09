// lib/shopify/queries.ts

/**
 * GraphQL Queries and Mutations for Shopify APIs
 */

// ============ STOREFRONT API QUERIES ============

export const STOREFRONT_QUERIES = {
  // Products
  GET_PRODUCTS: `
    query GetProducts($first: Int!, $after: String) {
      products(first: $first, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        edges {
          node {
            id
            title
            description
            handle
            createdAt
            productType
            productTypeConfig: metafield(namespace: "custom", key: "product_type_configuration") {
              id
              value
              reference {
                ... on Metaobject {
                  id
                  handle
                  type
                  fields {
                    key
                    value
                    reference {
                      ... on MediaImage {
                        image {
                          url
                        }
                      }
                      ... on GenericFile {
                        url
                      }
                    }
                  }
                }
              }
            }
            metafieldProductType: metafield(namespace: "custom", key: "product_type") {
              id
              value
              reference {
                ... on Metaobject {
                  id
                  handle
                  type
                  fields {
                    key
                    value
                    reference {
                      ... on MediaImage {
                        image {
                          url
                        }
                      }
                      ... on GenericFile {
                        url
                      }
                    }
                  }
                }
              }
            }
            tags
            options {
              name
              values
            }
            collections(first: 10) {
              edges {
                node {
                  title
                  handle
                }
              }
            }
            images(first: 5) {
              edges {
                node {
                  url
                  altText
                }
              }
            }
            variants(first: 10) {
              edges {
                node {
                  id
                  title
                  selectedOptions {
                    name
                    value
                  }
                  price {
                    amount
                    currencyCode
                  }
                  available: availableForSale
                }
              }
            }
          }
        }
      }
    }
  `,

  GET_PRODUCT_BY_HANDLE: `
    query GetProductByHandle($handle: String!) {
      # Aliased so callers keep reading data.productByHandle (productByHandle is deprecated).
      productByHandle: product(handle: $handle) {
        id
        title
        description
        handle
        productType
        productTypeConfig: metafield(namespace: "custom", key: "product_type_configuration") {
          id
          value
          reference {
            ... on Metaobject {
              id
              handle
              type
              fields {
                key
                value
                reference {
                  ... on MediaImage {
                    image {
                      url
                    }
                  }
                  ... on GenericFile {
                    url
                  }
                }
              }
            }
          }
        }
        metafieldProductType: metafield(namespace: "custom", key: "product_type") {
          id
          value
          reference {
            ... on Metaobject {
              id
              handle
              type
              fields {
                key
                value
                reference {
                  ... on MediaImage {
                    image {
                      url
                    }
                  }
                  ... on GenericFile {
                    url
                  }
                }
              }
            }
          }
        }
        images(first: 10) {
          edges {
            node {
              url
              altText
            }
          }
        }
        variants(first: 100) {
          edges {
            node {
              id
              title
              price {
                amount
                currencyCode
              }
              available: availableForSale
            }
          }
        }
      }
    }
  `,

  SEARCH_PRODUCTS: `
    query SearchProducts($query: String!, $first: Int!) {
      search(first: $first, query: $query, types: PRODUCT) {
        edges {
          node {
            ... on Product {
              id
              title
              handle
              productType
              productTypeConfig: metafield(namespace: "custom", key: "product_type_configuration") {
                id
                value
                reference {
                  ... on Metaobject {
                    id
                    handle
                    type
                    fields {
                      key
                      value
                      reference {
                        ... on MediaImage {
                          image {
                            url
                          }
                        }
                        ... on GenericFile {
                          url
                        }
                      }
                    }
                  }
                }
              }
              metafieldProductType: metafield(namespace: "custom", key: "product_type") {
                id
                value
                reference {
                  ... on Metaobject {
                    id
                    handle
                    type
                    fields {
                      key
                      value
                      reference {
                        ... on MediaImage {
                          image {
                            url
                          }
                        }
                        ... on GenericFile {
                          url
                        }
                      }
                    }
                  }
                }
              }
              images(first: 1) {
                edges {
                  node {
                    url
                  }
                }
              }
              variants(first: 1) {
                edges {
                  node {
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `,

  // Collections
  GET_COLLECTIONS: `
    query GetCollections($first: Int!) {
      collections(first: $first) {
        edges {
          node {
            id
            title
            handle
            description
            image {
              url
            }
            products(first: 50) {
              edges {
                node {
                  id
                  handle
                }
              }
            }
          }
        }
      }
    }
  `,

  GET_COLLECTION_BY_HANDLE: `
    query GetCollectionByHandle($handle: String!, $first: Int!) {
      # Aliased so callers keep reading data.collectionByHandle (collectionByHandle is deprecated).
      collectionByHandle: collection(handle: $handle) {
        id
        title
        description
        products(first: $first) {
          edges {
            node {
              id
              title
              description
              handle
              createdAt
              productType
              productTypeConfig: metafield(namespace: "custom", key: "product_type_configuration") {
                id
                value
                reference {
                  ... on Metaobject {
                    id
                    handle
                    type
                    fields {
                      key
                      value
                      reference {
                        ... on MediaImage {
                          image {
                            url
                          }
                        }
                        ... on GenericFile {
                          url
                        }
                      }
                    }
                  }
                }
              }
              metafieldProductType: metafield(namespace: "custom", key: "product_type") {
                id
                value
                reference {
                  ... on Metaobject {
                    id
                    handle
                    type
                    fields {
                      key
                      value
                      reference {
                        ... on MediaImage {
                          image {
                            url
                          }
                        }
                        ... on GenericFile {
                          url
                        }
                      }
                    }
                  }
                }
              }
              tags
              options {
                name
                values
              }
              collections(first: 10) {
                edges {
                  node {
                    title
                    handle
                  }
                }
              }
              images(first: 5) {
                edges {
                  node {
                    url
                    altText
                  }
                }
              }
              variants(first: 10) {
                edges {
                  node {
                    id
                    title
                    selectedOptions {
                      name
                      value
                    }
                    price {
                      amount
                      currencyCode
                    }
                    available: availableForSale
                  }
                }
              }
            }
          }
        }
      }
    }
  `,

  // Cart
  CREATE_CART: `
    mutation CreateCart($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          id
          checkoutUrl
          lines(first: 10) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    product {
                      id
                      title
                      images(first: 1) {
                        edges {
                          node {
                            url
                          }
                        }
                      }
                    }
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `,

  GET_CART: `
    query GetCart($id: ID!) {
      cart(id: $id) {
        id
        checkoutUrl
        discountCodes {
          code
          applicable
        }
        lines(first: 100) {
          edges {
            node {
              id
              quantity
              merchandise {
                ... on ProductVariant {
                  id
                  title
                  product {
                    id
                    title
                    images(first: 1) {
                      edges {
                        node {
                          url
                        }
                      }
                    }
                  }
                  price {
                    amount
                    currencyCode
                  }
                }
              }
            }
          }
        }
        cost {
          totalAmount {
            amount
            currencyCode
          }
          subtotalAmount {
            amount
            currencyCode
          }
        }
      }
    }
  `,

  UPDATE_CART_DISCOUNT_CODES: `
    mutation UpdateCartDiscountCodes($cartId: ID!, $discountCodes: [String!]!) {
      cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
        cart {
          id
          discountCodes {
            code
            applicable
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `,

  UPDATE_CART: `
    mutation UpdateCart($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart {
          id
          lines(first: 100) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    product {
                      id
                      title
                      images(first: 1) {
                        edges {
                          node {
                            url
                          }
                        }
                      }
                    }
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `,

  UPDATE_CART_QUANTITY: `
    mutation UpdateCartQuantity($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart {
          id
          lines(first: 100) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    product {
                      id
                      title
                      images(first: 1) {
                        edges {
                          node {
                            url
                          }
                        }
                      }
                    }
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `,

  REMOVE_CART_LINES: `
    mutation RemoveCartLines($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart {
          id
          lines(first: 100) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    product {
                      id
                      title
                      images(first: 1) {
                        edges {
                          node {
                            url
                          }
                        }
                      }
                    }
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `,

  GET_PRODUCT_TYPE_MOCKUPS: `
    query GetProductTypeConfigurations {
      metaobjects(type: "product_type_configuration", first: 50) {
        nodes {
          id
          handle
          fields {
            key
            value
            reference {
              ... on MediaImage {
                image {
                  url
                }
              }
              ... on GenericFile {
                url
              }
            }
          }
        }
      }
    }
  `,
};

// Admin API queries live next to the server code that uses them
// (lib/checkout/orders.ts, app/api/orders/track/route.ts), using lib/shopify/admin.ts.
