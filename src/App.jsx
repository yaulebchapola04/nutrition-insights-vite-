import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Simulations from './pages/Simulations';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function App() {
  return (
    <Router>
      <div className="min-vh-100 d-flex flex-column">
        <NavBar />
        <main className="flex-grow-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/simulations" element={<Simulations />} />
          </Routes>
        </main>
        <footer className="bg-secondary py-3 mt-5">
          <div className="container text-center">
            <small className="text-white">
              © 2025 Hackathon Challenge Track 3 - Inclusive Nutrition Policies
            </small>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;