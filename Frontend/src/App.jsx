import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import { AuthProvider } from "./context/AuthProvider";
import { ToastProvider } from "./context/ToastProvider";

function Placeholder({ title }) {
  return <h1 className="font-display text-3xl font-medium">{title}</h1>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="login" element={<Placeholder title="Log in" />} />
              <Route path="register" element={<Placeholder title="Register" />} />

              <Route element={<ProtectedRoute />}>
                <Route index element={<Placeholder title="Upcoming events" />} />
                <Route path="bookings" element={<Placeholder title="My bookings" />} />
              </Route>

              <Route element={<ProtectedRoute adminOnly />}>
                <Route path="admin" element={<Placeholder title="Admin" />} />
              </Route>

              <Route path="*" element={<Placeholder title="Page not found" />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}