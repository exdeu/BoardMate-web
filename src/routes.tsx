import { createBrowserRouter } from "react-router"
import AdminRoute from "./components/AdminRoute"
import MemberRoute from "./components/MemberRoute"
import OwnerRoute from "./components/OwnerRoute"
import AdminCompliance from "./pages/AdminCompliance"
import Landing from "./pages/Landing"
import DashboardHome from "./pages/DashboardHome"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Profile from "./pages/Profile"
import PublicProfile from "./pages/PublicProfile"
import ListingDetail from "./pages/ListingDetail"
import Messages from "./pages/Messages"
import Register from "./pages/Register"
import AddListing from "./pages/AddListing"
import Analytics from "./pages/Analytics"
import BookingConfirmation from "./pages/BookingConfirmation"
import MyListings from "./pages/MyListings"
import Notifications from "./pages/Notifications"
import BookingDetail from "./pages/BookingDetail"
import Bookings from "./pages/Bookings"
import Settings from "./pages/Settings"
import Assistant from "./pages/Assistant"

export const router = createBrowserRouter([
  {
    Component: MemberRoute,
    children: [
      { path: "/", Component: Landing },
      { path: "/listings", Component: Home },
      { path: "/login", Component: Login },
      { path: "/profile", Component: Profile },
      { path: "/profile/:userId", Component: PublicProfile },
      { path: "/settings", Component: Settings },
      { path: "/assistant", Component: Assistant },
      { path: "/dashboard", Component: DashboardHome },
      { path: "/listing/:id", Component: ListingDetail },
      { path: "/messages", Component: Messages },
      { path: "/register", Component: Register },
      { path: "/add-listing", Component: () => <OwnerRoute><AddListing /></OwnerRoute> },
      { path: "/analytics", Component: () => <OwnerRoute><Analytics /></OwnerRoute> },
      { path: "/booking-confirmation", Component: () => <OwnerRoute><BookingConfirmation /></OwnerRoute> },
      { path: "/my-listings", Component: () => <OwnerRoute><MyListings /></OwnerRoute> },
      { path: "/notifications", Component: Notifications },
      { path: "/bookings", Component: Bookings },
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
