import React, { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Signup from "./Components/authantication/Singin/Singin.jsx";
import Login from "./Components/authantication/Login/Login.jsx";
import ProtectedRoute from "./Components/authantication/ProtectedRoute/ProtectedRoute.jsx";
import UpdateProfile from "./Components/authantication/UpdateProfile/UpdateProfile.jsx";
import JoinGroup from "./Components/Groups/JoinGroup.jsx";
import HomeSkeleton from "./Components/Skeleton/HomeSkeleton.jsx";
import { applySeo } from "./Utilities/seo.js";
import { SEO_ROUTES } from "./seo/config.js";

const Home = lazy(() => import("./Components/Pages/Home.jsx"));

function App() {
  const location = useLocation();

  useEffect(() => {
    const route =
      SEO_ROUTES.find((item) => item.match(location.pathname)) ||
      SEO_ROUTES[SEO_ROUTES.length - 1];

    applySeo({
      title: route.title,
      description: route.description,
      path: location.pathname,
    });
  }, [location.pathname]);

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
