
import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
    const navigate = useNavigate();

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem('user'));
    } catch {
        user = null;
    }

    const role = user?.role;

    const dashboard =
        role === 'admin'
            ? '/admin-dashboard'
            : role === 'worker'
                ? '/worker-dashboard'
                : '/customer-dashboard';

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <nav className="site-nav">

            <Link className="brand" to="/">
                <img
                    src="/gigconnect-logo.png"
                    alt="GigConnect Logo"
                    className="brand-logo"
                />

                <span className="brand-name">
                    Gig<span>Connect</span>
                </span>
            </Link>

            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/browse-workers">Find Workers</Link>

                {user ? (
                    <>
                        <Link to={dashboard}>Dashboard</Link>
                        <button onClick={logout}>Log out</button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link className="nav-cta" to="/register">
                            Get started
                        </Link>
                    </>
                )}
            </div>

        </nav>
    );
}

export default Navbar;
