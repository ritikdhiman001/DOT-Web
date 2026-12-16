import "./App.css";
import Navigation from "./components/Navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ScrollToTop from "./components/ScrollToTop";
import { useTheme } from "./context/ThemeContext";

function App() {
  const { theme } = useTheme();

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} theme={theme} />
      <ScrollToTop />
      <Navigation />
    </>
  );
}

export default App;
