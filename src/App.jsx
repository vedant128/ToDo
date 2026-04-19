
import { useEffect } from "react";
import { LoginForm } from "./components/login-form"
import { SignupForm } from "./components/signup-form"
import { Routes, Route, useNavigate } from "react-router-dom"
import Home from "./Home";
import { Toaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { ModeToggle } from "@/components/mode-toggle"

function App() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  useEffect(() => {
    if (!token && window.location.pathname === '/') {
      navigate("/login");
    }
  }, [token, navigate]);

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/signup" element={<SignupForm />} />
      </Routes>
      <Toaster position="top-center" richColors />
      <ModeToggle />
    </ThemeProvider>
  )
}

export default App
