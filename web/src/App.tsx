import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { ProductFormPage } from './pages/ProductFormPage';
import { StoreFormPage } from './pages/StoreFormPage';
import { StoreDetailPage } from './pages/StoreDetailPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />

        {/* Products */}
        <Route path="/products/new" element={<ProductFormPage />} />
        <Route path="/products/:id/edit" element={<ProductFormPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />

        {/* Stores */}
        <Route path="/stores/new" element={<StoreFormPage />} />
        <Route path="/stores/:id/edit" element={<StoreFormPage />} />
        <Route path="/stores/:id" element={<StoreDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
