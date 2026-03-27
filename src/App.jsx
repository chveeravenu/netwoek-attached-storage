import { useState } from "react";
import AuthWrapper from "./components/Auth/AuthWrapper";
import FileManager from "./components/FileManager/FileManager";

function App() {
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("loggedIn")
  );

  const handleLoginSuccess = () => {
    setLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.clear();
    setLoggedIn(false);
  };

  return loggedIn ? (
    <FileManager onLogout={handleLogout} />
  ) : (
    <AuthWrapper onLoginSuccess={handleLoginSuccess} />
  );
}

export default App;
