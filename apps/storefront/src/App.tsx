import {
  BrowserRouter,
  Route,
  Routes,
} from "react-router-dom"
import { RouterBridge } from "./vite-shims/navigation"
import RouteErrorBoundary from "./routes/error-boundary"
import CountryRedirect from "./routes/country-redirect"
import MainLayout from "./routes/main-layout"
import CheckoutLayout from "./routes/checkout-layout"
import NotFound from "./routes/not-found"

import Home from "./routes/home"
import Shop from "./routes/shop"
import Product from "./routes/product"
import Search from "./routes/search"
import Categories from "./routes/categories"
import Collections from "./routes/collections"
import Wishlist from "./routes/wishlist"
import Cart from "./routes/cart"
import Checkout from "./routes/checkout"
import OrderConfirmed from "./routes/order-confirmed"
import OrderTransfer from "./routes/order-transfer"
import OrderTransferAccept from "./routes/order-transfer-accept"
import OrderTransferDecline from "./routes/order-transfer-decline"
import AccountLayout from "./routes/account/layout"
import AccountIndex from "./routes/account/index"
import AccountAddresses from "./routes/account/addresses"
import AccountOrders from "./routes/account/orders"
import AccountOrderDetails from "./routes/account/order-details"
import AccountProfile from "./routes/account/profile"
import About from "./routes/about"
import Contact from "./routes/contact"
import Privacy from "./routes/privacy"
import Terms from "./routes/terms"
import Shipping from "./routes/shipping"
import Returns from "./routes/returns"
import Store from "./routes/store"
import VerifyAccount from "./routes/verify-account"
import Markdown from "./routes/markdown"
import Llms from "./routes/llms"
import Sitemap from "./routes/sitemap"
import Robots from "./routes/robots"

export default function App() {
  return (
    <BrowserRouter>
      <RouterBridge />
      <RouteErrorBoundary>
        <Routes>
          <Route path="/" element={<CountryRedirect />} />
          <Route path="/llms.txt" element={<Llms />} />
          <Route path="/sitemap.xml" element={<Sitemap />} />
          <Route path="/robots.txt" element={<Robots />} />

          <Route path="/:countryCode/checkout" element={<CheckoutLayout />}>
            <Route index element={<Checkout />} />
          </Route>

          <Route path="/:countryCode" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="search" element={<Search />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="cart" element={<Cart />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="shipping" element={<Shipping />} />
            <Route path="returns" element={<Returns />} />
            <Route path="store" element={<Store />} />
            <Route path="verify-account" element={<VerifyAccount />} />
            <Route path="categories/*" element={<Categories />} />
            <Route path="collections/:handle" element={<Collections />} />
            <Route path="products/:handle/markdown" element={<Markdown />} />
            <Route path="products/:handle" element={<Product />} />

            <Route path="order/:id/confirmed" element={<OrderConfirmed />} />
            <Route path="order/:id/transfer/:token" element={<OrderTransfer />} />
            <Route path="order/:id/transfer/:token/accept" element={<OrderTransferAccept />} />
            <Route path="order/:id/transfer/:token/decline" element={<OrderTransferDecline />} />

            <Route path="account" element={<AccountLayout />}>
              <Route index element={<AccountIndex />} />
              <Route path="addresses" element={<AccountAddresses />} />
              <Route path="orders" element={<AccountOrders />} />
              <Route path="orders/details/:id" element={<AccountOrderDetails />} />
              <Route path="profile" element={<AccountProfile />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Unknown paths without a country prefix get the middleware behaviour. */}
          <Route path="*" element={<CountryRedirect />} />
        </Routes>
      </RouteErrorBoundary>
    </BrowserRouter>
  )
}
