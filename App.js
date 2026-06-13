import React from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Toaster } from './components/ui/toaster';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloating from './components/WhatsAppFloating';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Profile from './pages/Profile';
import OrderHistory from './pages/OrderHistory';
import FAQ from './pages/FAQ';
import TopUp from './pages/TopUp';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminOrders from './pages/admin/AdminOrders';
import AdminTopups from './pages/admin/AdminTopups';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminSettings from './pages/admin/AdminSettings';
import AdminFinance from './pages/admin/AdminFinance';
import ForcePasswordChange from './pages/admin/ForcePasswordChange';
import AuthCallback from './pages/AuthCallback';

const Layout = ({ children, withFooter = true }) => (
  <div className="min-h-screen flex flex-col bg-background text-foreground">
    <Navbar />
    <main className="flex-1">{children}</main>
    {withFooter && <Footer />}
  </div>
);

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/products" element={<Layout><Products /></Layout>} />
          <Route path="/products/:id" element={<Layout><ProductDetail /></Layout>} />
          <Route path="/cart" element={<Layout><Cart /></Layout>} />
          <Route path="/login" element={<Layout withFooter={false}><Login /></Layout>} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/profile" element={<Layout><Profile /></Layout>} />
          <Route path="/orders" element={<Layout><OrderHistory /></Layout>} />
          <Route path="/topup" element={<Layout><TopUp /></Layout>} />
          <Route path="/faq" element={<Layout><FAQ /></Layout>} />

          {/* Admin */}
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />
          <Route path="/admin/change-password" element={<ForcePasswordChange />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/topups" element={<AdminTopups />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/finance" element={<AdminFinance />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Routes>
        <WhatsAppFloating />
        <Toaster />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
