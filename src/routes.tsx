import { createBrowserRouter } from "react-router";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MapView from "./pages/MapView";
import Profile from "./pages/Profile";
import ListingDetail from "./pages/ListingDetail";
import Messages from "./pages/Messages";
import Register from "./pages/Register";
import AddListing from "./pages/AddListing";
import Analytics from "./pages/Analytics";
import BookingConfirmation from "./pages/BookingConfirmation";
import MyListings from "./pages/MyListings";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Landing,
  },
  {
    path: "/listings",
    Component: Home,
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/map",
    Component: MapView,
  },
  {
    path: "/profile",
    Component: Profile,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
  {
    path: "/listing/:id",
    Component: ListingDetail,
  },
  {
    path: "/messages",
    Component: Messages,
  },
  {
    path: "/register",
    Component: Register,
  },
  {
    path: "/add-listing",
    Component: AddListing,
  },
  {
    path: "/analytics",
    Component: Analytics,
  },
  {
    path: "/booking-confirmation",
    Component: BookingConfirmation,
  },
  {
    path: "/my-listings",
    Component: MyListings,
  },
]);
