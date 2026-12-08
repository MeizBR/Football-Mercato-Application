import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="datatype-style">Latest News</Link>
      <Link to="/rumours" className="datatype-style">Rumours</Link>
      <Link to="/transfersHistory" className="datatype-style">Transfers History</Link>
      <Link to="/clubsList" className="datatype-style">Teams</Link>
      <Link to="/playersList" className="datatype-style">Players</Link>
      <Link to="/leaguesList" className="datatype-style">Leagues</Link>
      <Link to="/tuttomercato" className="datatype-style">Tuttomercato News</Link>
      <Link to="/agentRumours" className="datatype-style">Agent Rumours</Link>
    </nav>
  );
}

export default Navbar;
