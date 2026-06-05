import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

/**
 * roles: array de roles permitidos, ej. ["administrador"]
 * moduleId: clave del módulo, para verificar acceso de coordinador
 */
export default function ProtectedRoute({ children, roles, moduleId }) {
  const { isAuth, user } = useAuth();

  if (!isAuth) return <Navigate to="/login" replace />;

  const rol = user?.rol;

  if (roles && !roles.includes(rol)) {
    return <Navigate to="/" replace />;
  }

  if (moduleId && rol === "coordinador" && user?.modulo_asignado !== moduleId) {
    return <Navigate to="/" replace />;
  }

  return children;
}
