export const PRODUCT_QUERY = /* GraphQL */ `
  query ProductPage($entityId: Int!) {
    site {
      product(entityId: $entityId) {
        entityId
        name
        productOptions(first: 10) {
          edges {
            node {
              entityId
              displayName
              ... on MultipleChoiceOption {
                values(first: 50) {
                  edges { node { entityId label } }
                }
              }
            }
          }
        }
        variants(first: 100) {
          edges {
            node {
              entityId
              sku
              inventory { isInStock }
              prices {
                price { value currencyCode }
                salePrice { value currencyCode }
              }
              options(first: 10) {
                edges {
                  node {
                    entityId
                    values(first: 1) { edges { node { entityId } } }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;
