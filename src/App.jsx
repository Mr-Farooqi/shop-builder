import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import LiveShopPage from './pages/LiveShopPage';
import DemoTemplatePage from './pages/DemoTemplatePage';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import OverviewPage from './pages/dashboard/OverviewPage';
import TemplatesPage from './pages/dashboard/TemplatesPage';
import CategoriesPage from './pages/dashboard/CategoriesPage';
import ProductsPage from './pages/dashboard/ProductsPage';
import SharePage from './pages/dashboard/SharePage';
import SettingsPage from './pages/dashboard/SettingsPage';

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/demo/:templateId" element={<DemoTemplatePage />} />
      <Route path="/shop/:slug" element={<LiveShopPage />} />

      {/* Seller Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OverviewPage />} />
        <Route path="templates" element={<TemplatesPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="share" element={<SharePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
