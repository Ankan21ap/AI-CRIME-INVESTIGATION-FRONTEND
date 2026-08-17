import { BrowserRouter as Router } from "react-router-dom";
import "./App.css";
import "./styles/layout.css";
import Navbar from "./components/navbar";
import Footer from "./components/footer";
import AppRoutes from "./routes/approutes";

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <AppRoutes />
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
