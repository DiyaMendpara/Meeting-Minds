import { ThemeProvider } from "@/contexts/ThemeContext"
import AppRoutes from "@/routes/AppRoutes"
import { Toaster } from "react-hot-toast"

function App() {
  return (
    <ThemeProvider>
      <Toaster position="top-right" reverseOrder={false} />
      <AppRoutes />
    </ThemeProvider>
  )
}

export default App;

