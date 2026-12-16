import React, { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Signup from "./Components/authantication/Singin/Singin.jsx";
import Login from "./Components/authantication/Login/Login.jsx";
import ProtectedRoute from "./Components/authantication/ProtectedRoute/ProtectedRoute.jsx";
import UpdateProfile from "./Components/authantication/UpdateProfile/UpdateProfile.jsx";
import JoinGroup from "./Components/Groups/JoinGroup.jsx";
import HomeSkeleton from "./Components/Skeleton/HomeSkeleton.jsx";

const Home = lazy(() => import("./Components/Pages/Home.jsx"));

function App() {
  return (
    <div className="App">
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={
              <Suspense fallback={<HomeSkeleton />}>
                <Home />
              </Suspense>
            }
          />
          <Route path="/join/:code" element={<JoinGroup />} />
          <Route path="/update-profile" element={<UpdateProfile />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
