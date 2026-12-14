import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { getHomePath } from "./homePath";

export default function HomeRedirect() {
    const { permissions } = useAuth();
    return <Navigate to={getHomePath(permissions)} replace />;
}