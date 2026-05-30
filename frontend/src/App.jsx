import { Routes, Route } from "react-router-dom"; 
import Home from "./pages/Home";
import NavBar from "./components/NavBar";
import Analysis from "./pages/Analysis";       
import Reports from "./pages/Reports";
import About from "./pages/About";

function App() {
  return (
    <div>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/analysis" element={<Analysis />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </div>
  );
}

export default App;