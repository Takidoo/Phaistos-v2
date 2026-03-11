import { createBrowserRouter } from "react-router";
import { Home } from "./pages/Home";
import { Scan } from "./pages/Scan";
import { Missions } from "./pages/Missions";
import { Enigma } from "./pages/Enigma";
import { Scribes } from "./pages/Scribes";
import { Admin } from "./pages/Admin";
import { AdminLogin } from "./pages/AdminLogin";
import { CreatePlayer } from "./pages/CreatePlayer";
import { UnlockQuest } from "./pages/UnlockQuest";
import { Layout } from "./components/Layout";

export const router = createBrowserRouter([
  {
    path: "/create-player",
    Component: CreatePlayer,
  },
  {
    path: "/admin-login",
    Component: AdminLogin,
  },
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "scan", Component: Scan },
      { path: "missions", Component: Missions },
      { path: "enigma/:id", Component: Enigma },
      { path: "scribes", Component: Scribes },
      { path: "admin", Component: Admin },
      { path: "unlock-quest", Component: UnlockQuest },
    ],
  },
]);