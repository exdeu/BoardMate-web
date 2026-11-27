import { createBrowserRouter } from "react-router"
import AdminRoute from "./components/AdminRoute"
import MemberRoute from "./components/MemberRoute"
import AdminCompliance from "./pages/AdminCompliance"
import Landing from "./pages/Landing"
import Dashboard from "./pages/Dashboard"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Profile from "./pages/Profile"
import ListingDetail from "./pages/ListingDetail"
import Messages from "./pages/Messages"
import Register from "./pages/Register"
import AddListing from "./pages/AddListing"
import Analytics from "./pages/Analytics"
import BookingConfirmation from "./pages/BookingConfirmation"
import MyListings from "./pages/MyListings"
import Notifications from "./pages/Notifications"
import BookingDetail from "./pages/BookingDetail"

export const router = createBrowserRouter([
  {
    Component: MemberRoute,
    children: [
      { path: "/", Component: Landing },
      { path: "/listings", Component: Home },
      { path: "/login", Component: Login },
      { path: "/profile", Component: Profile },
      { path: "/dashboard", Component: Dashboard },
      { path: "/listing/:id", Component: ListingDetail },
      { path: "/messages", Component: Messages },
      { path: "/register", Component: Register },
      { path: "/add-listing", Component: AddListing },
      { path: "/analytics", Component: Analytics },
      { path: "/booking-confirmation", Component: BookingConfirmation },
      { path: "/my-listings", Component: MyListings },
      { path: "/notifications", Component: Notifications },
      { path: "/booking/:id", Component: BookingDetail },
    ],
  },
  {
    path: "/admin",
    Component: () => (
      <AdminRoute>
        <AdminCompliance />
      </AdminRoute>
    ),
  },
])
