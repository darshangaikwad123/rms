import { Navigate } from "react-router-dom";

/**
 * @description :- To authenticate only the logged in users can view private routes
 * like dashboard and other container components by checking whether token is present
 * in the localStorage or not.
 * @param {Component} param0 :- Component to which user will be redirected if the token
 * is present
 * @returns :- If authorized componIf authorized component will be shown else will be navigated to login page
 */
export const PrivateRoute = ({ children }) => {
  const user = localStorage.getItem("token");
  return user ? children : <Navigate to="/login" replace={true} />;
};

/**
 * @description :- To let the user access the public routes if its not authorized.
 * @param {Component} param0 :- public components which user can access without logging in.
 * @returns :- User able to access public routes else if authorize then dashboard will be
 * showcased.
 */
export const PublicRoute = ({ children }) => {
  const user = localStorage.getItem("token");
  return user ? <Navigate to="/" replace={true} /> : children;
};