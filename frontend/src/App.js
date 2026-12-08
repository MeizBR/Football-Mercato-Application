import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AgentRumours from "./pages/AgentRumours";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AgentRumours />} />
        <Route path="/agentRumours" element={<AgentRumours />} />

        {/* Redirect any unknown route to the main page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
