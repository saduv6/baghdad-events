import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TrpcProvider } from '@/lib/trpc-provider';
import { HomePage } from '@/pages/HomePage';
import { AdminPage } from '@/pages/AdminPage';

function App() {
  return (
    <TrpcProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </BrowserRouter>
    </TrpcProvider>
  );
}

export default App;
