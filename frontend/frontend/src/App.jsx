
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/login.jsx';
import Register from './pages/Register.jsx';
import WorkerProfile from './pages/workerprofile.jsx';
import WorkerDashboard from './pages/WorkerDashboard.jsx';
import EditWorkerProfile from './pages/editworkerprofile.jsx';
import WorkerBookings from './pages/WorkerBookings.jsx';
import CustomerDashboard from './pages/CustomerDashboard.jsx';
import BrowseWorkers from './pages/BrowseWorkers.jsx';
import WorkerDetails from './pages/WorkerDetails.jsx';
import CreateBooking from './pages/CreateBooking.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminWorkers from './pages/AdminWorkers.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminBookings from './pages/AdminBookings.jsx';
import AdminReviews from './pages/AdminReviews.jsx';
import AdminCategories from './pages/AdminCategories.jsx';
import WorkerVerification from './pages/WorkerVerification.jsx';

import './worker-search.css';

function App() {
    return (
        <>
            <Navbar />

            <Routes>

                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route path="/browse-workers" element={<BrowseWorkers />} />
                <Route path="/workers/:id" element={<WorkerDetails />} />

                {/* Customer Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
                    <Route
                        path="/customer-dashboard"
                        element={<CustomerDashboard />}
                    />
                    <Route
                        path="/create-booking"
                        element={<CreateBooking />}
                    />
                </Route>

                {/* Worker Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={['worker']} />}>
                    <Route
                        path="/worker-profile"
                        element={<WorkerProfile />}
                    />
                    <Route
                        path="/worker-dashboard"
                        element={<WorkerDashboard />}
                    />
                    <Route
                        path="/edit-worker-profile"
                        element={<EditWorkerProfile />}
                    />
                    <Route
                        path="/worker-verification"
                        element={<WorkerVerification />}
                    />
                    <Route
                        path="/worker-bookings"
                        element={<WorkerBookings />}
                    />
                </Route>

                {/* Admin Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                    <Route
                        path="/admin-dashboard"
                        element={<AdminDashboard />}
                    />
                    <Route
                        path="/admin-workers"
                        element={<AdminWorkers />}
                    />
                    <Route
                        path="/admin-users"
                        element={<AdminUsers />}
                    />
                    <Route
                        path="/admin-bookings"
                        element={<AdminBookings />}
                    />
                    <Route
                        path="/admin-reviews"
                        element={<AdminReviews />}
                    />
                    <Route
                        path="/admin-categories"
                        element={<AdminCategories />}
                    />
                </Route>

            </Routes>

            <Footer />
        </>
    );
}

export default App;
