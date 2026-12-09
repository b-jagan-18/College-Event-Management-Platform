import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


export default function ProtectedRoute({
  allowedRoles,
}) {

  const {
    user,
    loading,
  } = useAuth();


  if (loading) {

    return (

      <div className="flex min-h-screen items-center justify-center bg-zinc-950">

        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-blue-500" />

      </div>

    );

  }


  if (!user) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );

  }


  const userRole = String(
    user.role || ""
  ).toUpperCase();


  if (
    allowedRoles &&
    !allowedRoles
      .map((role) =>
        String(role).toUpperCase()
      )
      .includes(userRole)
  ) {

    return (
      <Navigate
        to={
          userRole === "ADMIN"
            ? "/admin"
            : "/dashboard"
        }
        replace
      />
    );

  }


  return <Outlet />;

}