/**
 * Local commerce domain types.
 *
 * These replace Medusa's HttpTypes in the UI layer. They are intentionally
 * structural: the storefront renders backend data but does not own its schema.
 * Fields are accessed through an open index signature so migrated components
 * stay unchanged while the backend remains the source of truth.
 */

export interface DomainEntity {
  [key: string]: any
}

export type DomainFindParams = Record<string, any>
export type DomainStoreProductListParams = Record<string, any>
export type DomainStoreUpdateCart = Record<string, any>
export type DomainStoreUpdateCustomer = Record<string, any>
export type DomainStoreUpdateCustomerAddress = Record<string, any>
export type DomainStoreInitializePaymentSession = Record<string, any>

export interface DomainStoreProductImage extends DomainEntity {}
export interface DomainStoreProductOption extends DomainEntity {}
export interface DomainStorePrice extends DomainEntity {}
export interface DomainStoreProductVariant extends DomainEntity {}
export interface DomainStoreProduct extends DomainEntity {}
export interface DomainStoreProductCategory extends DomainEntity {}
export interface DomainStoreCollection extends DomainEntity {}
export interface DomainStoreRegion extends DomainEntity {}
export interface DomainStoreCartAddress extends DomainEntity {}
export interface DomainStoreCartLineItem extends DomainEntity {}
export interface DomainStoreCartShippingOption extends DomainEntity {}
export interface DomainStorePaymentSession extends DomainEntity {}
export interface DomainStoreCart extends DomainEntity {}
export interface DomainStoreCustomerAddress extends DomainEntity {}
export interface DomainStoreCustomer extends DomainEntity {}
export type DomainStoreOrderLineItem = DomainEntity
export interface DomainStoreOrder extends DomainEntity {}
export interface DomainStoreCartResponse extends DomainEntity {}
export interface DomainStoreOrderResponse extends DomainEntity {}
export interface DomainStoreOrderListResponse extends DomainEntity {}
export interface DomainStoreCollectionListResponse extends DomainEntity {}
export interface DomainStoreProductCategoryListResponse extends DomainEntity {}
export interface DomainStorePaymentProviderListResponse extends DomainEntity {}
export interface DomainStoreShippingOptionListResponse extends DomainEntity {}

// Public aliases used by migrated components that import names directly.
export type FindParams = DomainFindParams
export type StoreProductListParams = DomainStoreProductListParams
export type StoreUpdateCart = DomainStoreUpdateCart
export type StoreUpdateCustomer = DomainStoreUpdateCustomer
export type StoreUpdateCustomerAddress = DomainStoreUpdateCustomerAddress
export type StoreInitializePaymentSession = DomainStoreInitializePaymentSession
export type StorePrice = DomainStorePrice
export type StoreProductImage = DomainStoreProductImage
export type StoreProductOption = DomainStoreProductOption
export type StoreProductVariant = DomainStoreProductVariant
export type StoreProduct = DomainStoreProduct
export type StoreProductCategory = DomainStoreProductCategory
export type StoreProductCategoryListResponse = DomainStoreProductCategoryListResponse
export type StoreCollection = DomainStoreCollection
export type StoreCollectionListResponse = DomainStoreCollectionListResponse
export type StoreRegion = DomainStoreRegion
export type StoreCartAddress = DomainStoreCartAddress
export type StoreCartLineItem = DomainStoreCartLineItem
export type StoreCartShippingOption = DomainStoreCartShippingOption
export type StorePaymentSession = DomainStorePaymentSession
export type StoreCart = DomainStoreCart
export type StoreCartResponse = DomainStoreCartResponse
export type StoreCustomerAddress = DomainStoreCustomerAddress
export type StoreCustomer = DomainStoreCustomer
export type StoreOrderLineItem = DomainStoreOrderLineItem
export type StoreOrder = DomainStoreOrder
export type StoreOrderResponse = DomainStoreOrderResponse
export type StoreOrderListResponse = DomainStoreOrderListResponse
export type StorePaymentProviderListResponse = DomainStorePaymentProviderListResponse
export type StoreShippingOptionListResponse = DomainStoreShippingOptionListResponse

/** Namespace alias so migrated files can keep using `HttpTypes.X`. */
export declare namespace HttpTypes {
  export type FindParams = DomainFindParams
  export type StoreCart = DomainStoreCart
  export type StoreCartAddress = DomainStoreCartAddress
  export type StoreCartLineItem = DomainStoreCartLineItem
  export type StoreCartResponse = DomainStoreCartResponse
  export type StoreCartShippingOption = DomainStoreCartShippingOption
  export type StoreCollection = DomainStoreCollection
  export type StoreCollectionListResponse = DomainStoreCollectionListResponse
  export type StoreCustomer = DomainStoreCustomer
  export type StoreCustomerAddress = DomainStoreCustomerAddress
  export type StoreInitializePaymentSession = DomainStoreInitializePaymentSession
  export type StoreOrder = DomainStoreOrder
  export type StoreOrderLineItem = DomainStoreOrderLineItem
  export type StoreOrderListResponse = DomainStoreOrderListResponse
  export type StoreOrderResponse = DomainStoreOrderResponse
  export type StorePaymentProviderListResponse = DomainStorePaymentProviderListResponse
  export type StorePaymentSession = DomainStorePaymentSession
  export type StorePrice = DomainStorePrice
  export type StoreProduct = DomainStoreProduct
  export type StoreProductCategory = DomainStoreProductCategory
  export type StoreProductCategoryListResponse = DomainStoreProductCategoryListResponse
  export type StoreProductImage = DomainStoreProductImage
  export type StoreProductListParams = DomainStoreProductListParams
  export type StoreProductOption = DomainStoreProductOption
  export type StoreProductVariant = DomainStoreProductVariant
  export type StoreRegion = DomainStoreRegion
  export type StoreShippingOptionListResponse = DomainStoreShippingOptionListResponse
  export type StoreUpdateCart = DomainStoreUpdateCart
  export type StoreUpdateCustomer = DomainStoreUpdateCustomer
  export type StoreUpdateCustomerAddress = DomainStoreUpdateCustomerAddress
}
