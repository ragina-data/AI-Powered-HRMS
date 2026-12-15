import { useDispatch, useSelector } from "react-redux";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { logout } from "./features/auth/authSlice";

function App() {
  const dispatch = useDispatch();

  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div>
      <Dashboard />


    </div>
  );
}

export default App;