import "./App.css";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Product from "./pages/Product";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import CreateProduct from "./admin/CreateProduct";
import ProductList from "./components/HomeUi/ProductList";
import AdminDashboard from "./admin/AdminDashboard";
import AdminProductManagement from "./admin/AdminProductManagement";
import MyOrders from "./admin/MyOrders";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { AuthProvider } from "./context/AuthContext";
import ShopProvider from "./context/ShopContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Coupons from "./admin/Coupons";
import AdminCollections from "./admin/AdminCollections";
import AdminLayout from "./layouts/AdminLayout";

function AdminRouteGroup() {
  return (
    <ProtectedRoute adminOnly>
      <AdminLayout />
    </ProtectedRoute>
  );
}

function AppRoutes() {
  const { pathname } = useLocation();
  const isAdminPage =
    pathname.startsWith("/admin") || pathname === "/create-product";

  return (
    <>
      {!isAdminPage && <Navigation />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<AdminRouteGroup />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/orders" element={<Navigate to="/admin" replace />} />
          <Route path="/admin/products" element={<AdminProductManagement />} />
          <Route path="/admin/products/list" element={<ProductList />} />
          <Route path="/admin/products/create" element={<CreateProduct />} />
          <Route
            path="/admin/product-list"
            element={<Navigate to="/admin/products/list" replace />}
          />
          <Route path="/admin/coupons" element={<Coupons />} />
          <Route path="/admin/collections" element={<AdminCollections />} />
          <Route
            path="/create-product"
            element={<Navigate to="/admin/products/create" replace />}
          />
        </Route>
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route path="/about" element={<About />} />
        <Route path="/collection" element={<ProductList />} />
        <Route path="/product/:productId" element={<Product />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
      {!isAdminPage && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ShopProvider>
          <AppRoutes />
        </ShopProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
