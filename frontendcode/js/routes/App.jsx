import { Route, Routes, Navigate, HashRouter } from "react-router-dom";
import { obj } from "../services/Service";
import { ErrorBoundary } from "react-error-boundary";
import Dashboard from "../views/Dashboard";
import "../scss/App.scss";
import React from "react";
import { ToastContainer } from "react-toastify";
import Login from "../views/Login";
import { PublicRoute,PrivateRoute } from "../utility/publicPrivate";
import Header from "../views/Common/header";
import { userInfo } from "../utility/onKeyDown";
import AccessRequest from "../views/AccessRequest";
import ApproveRequest from "../components/RequestApproval";
import MyRequest from "../components/MyRequest";
import UserManage from "../components/UserManage";
import Log from "../views/Common/log";

function ErrorFallBack({ error, resetErrorBoundary }) {
  return (
    <div style={{ marginLeft: "20px" }}>
      <h2>Something went wrong...</h2>
      <pre>{error.message}</pre>
      <button onClick={resetErrorBoundary}>Try again!</button>
    </div>
  );
}

const resetAppState = (error) => {
  obj.removeStorage();
  //return;
  return <Navigate to={<Login />} />;
};

const sendError = (error) => {
  console.log(error.message);
  // let data = {
  //   level: "ERROR",
  //   error: error.message,
  // };
  // new Service().lockUser("log_errors", data);
};

//console.log('userInfoOnLogin',userInfo);
console.log('userInfo',userInfo);
function App() {
  return (
    <div className="App">
      {(userInfo.user_id !== undefined) ? <Header /> : ''}
      <ErrorBoundary
        FallbackComponent={ErrorFallBack}
        onReset={resetAppState}
        onError={sendError}
      >
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          theme="light"
        />
        <HashRouter>
          <Routes>
            <Route
              exact
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            ></Route>
            <Route
              exact
              path="/user-manage"
              element={
                <PrivateRoute>
                  <UserManage />
                </PrivateRoute>
              }
            />
            <Route
              exact
              path="/"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              exact
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              exact
              path="/access-request"
              element={
                <PrivateRoute>
                  <AccessRequest />
                </PrivateRoute>
              }
            />
            <Route
              exact
              path="/my-request"
              element={
                <PrivateRoute>
                  <MyRequest />
                </PrivateRoute>
              }
            />
            <Route
              exact
              path="/approve-request"
              element={
                <PrivateRoute>
                  <ApproveRequest />
                </PrivateRoute>
              }
            />
            <Route
              exact
              path="/app-logs"
              element={
                <PrivateRoute>
                  <Log />
                </PrivateRoute>
              }
            />
          </Routes>
        </HashRouter>
      </ErrorBoundary>
    </div>
  );
}
export default App;
