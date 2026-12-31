import { useState } from "react";
import App from "./App";
import Login from "./Login";

function AuthApp() {
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem("bugbridge_session");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogin = (data) => {
    localStorage.setItem("bugbridge_session", JSON.stringify(data));
    setSession(data);
  };

  const handleLogout = () => {
    localStorage.removeItem("bugbridge_session");
    setSession(null);
  };

  if (!session?.token) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <App
      token={session.token}
      user={session.user}
      onLogout={handleLogout}
    />
  );
}

export default AuthApp;
