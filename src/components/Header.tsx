import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Navbar bg="white" expand="lg" className="shadow-sm py-3 sticky-top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold fs-4 text-danger">
          Traveltrove
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link as={Link} to="/" className="mx-2">
              Home
            </Nav.Link>
            <Nav.Link as={Link} to="/destinations" className="mx-2">
              Destinations
            </Nav.Link>
            <Nav.Link as={Link} to="/trip-builder" className="mx-2">
              Plan Your Trip
            </Nav.Link>
            <Nav.Link as={Link} to="/travel-groups" className="mx-2">
              Travel Groups
            </Nav.Link>
            {isAuthenticated ? (
              <>
                <Nav.Link as={Link} to="/profile" className="mx-2">
                  Profile
                </Nav.Link>
                {user?.role === 'admin' && (
                  <Nav.Link as={Link} to="/admin" className="mx-2">
                    Admin
                  </Nav.Link>
                )}
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={handleLogout}
                  className="ms-2"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="mx-2">
                  Login
                </Nav.Link>
                <Link to="/register" className="ms-2">
                  <Button
                    variant="danger"
                    size="sm"
                  >
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
