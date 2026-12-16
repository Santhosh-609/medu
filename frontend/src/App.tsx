import { lazy, Suspense } from "react"
import { BrowserRouter, Route, Routes } from "react-router-dom"

import RouteFallback from "@/components/storefront/route-fallback"
import { RouterBridge, ScrollToTop } from "@/lib/router"
import CheckoutLayout from "./routes/checkout-layout"
import MainLayout from "./routes/main-layout"
import NotFound from "./routes/not-found"
import RouteErrorBoundary from "./routes/error-boundary"

const Home = lazy(() => import("./routes/home"))
const Shop = lazy(() => import("./routes/shop"))
const Product = lazy(() => import("./routes/product"))
const Search = lazy(() => import("./routes/search"))
const Categories = lazy(() => import("./routes/categories"))
const Collections = lazy(() => import("./routes/collections"))
const Wishlist = lazy(() => import("./routes/wishlist"))
const Cart = lazy(() => import("./routes/cart"))
const Learn = lazy(() => import("./routes/learn"))
const Gallery = lazy(() => import("./routes/gallery"))
const Checkout = lazy(() => import("./routes/checkout"))
const OrderConfirmed = lazy(() => import("./routes/order-confirmed"))
const OrderTransfer = lazy(() => import("./routes/order-transfer"))
const OrderTransferAccept = lazy(() => import("./routes/order-transfer-accept"))
const OrderTransferDecline = lazy(() => import("./routes/order-transfer-decline"))
const AccountLayout = lazy(() => import("./routes/account/layout"))
const AccountIndex = lazy(() => import("./routes/account/index"))
const AccountAddresses = lazy(() => import("./routes/account/addresses"))
const AccountOrders = lazy(() => import("./routes/account/orders"))
const AccountOrderDetails = lazy(() => import("./routes/account/order-details"))
const AccountProfile = lazy(() => import("./routes/account/profile"))
const About = lazy(() => import("./routes/about"))
const Contact = lazy(() => import("./routes/contact"))
const Privacy = lazy(() => import("./routes/privacy"))
const Terms = lazy(() => import("./routes/terms"))
const Shipping = lazy(() => import("./routes/shipping"))
const Returns = lazy(() => import("./routes/returns"))
const Store = lazy(() => import("./routes/store"))
const VerifyAccount = lazy(() => import("./routes/verify-account"))
const Markdown = lazy(() => import("./routes/markdown"))
const Llms = lazy(() => import("./routes/llms"))
const Sitemap = lazy(() => import("./routes/sitemap"))
const Robots = lazy(() => import("./routes/robots"))

export default function App() {
  return (
    <BrowserRouter>
      <RouterBridge />
      <ScrollToTop />
      <RouteErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/llms.txt" element={<Llms />} />
            <Route path="/sitemap.xml" element={<Sitemap />} />
            <Route path="/robots.txt" element={<Robots />} />

            <Route path="/checkout" element={<CheckoutLayout />}>
              <Route index element={<Checkout />} />
            </Route>

            <Route path="/" element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="shop" element={<Shop />} />
              <Route path="search" element={<Search />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="cart" element={<Cart />} />
              <Route path="learn" element={<Learn />} />
              <Route path="gallery" element={<Gallery />} />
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
              <Route
                path="order/:id/transfer/:token/accept"
                element={<OrderTransferAccept />}
              />
              <Route
                path="order/:id/transfer/:token/decline"
                element={<OrderTransferDecline />}
              />

              <Route path="account" element={<AccountLayout />}>
                <Route index element={<AccountIndex />} />
                <Route path="addresses" element={<AccountAddresses />} />
                <Route path="orders" element={<AccountOrders />} />
                <Route path="orders/details/:id" element={<AccountOrderDetails />} />
                <Route path="profile" element={<AccountProfile />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </BrowserRouter>
  )
}
