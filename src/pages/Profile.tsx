import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Tab, Tabs, Button, Modal, Form, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { itineraryAPI, favoritesAPI, authAPI } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';
import type { TripItinerary, Destination } from '../types';

const Profile = () => {
  const { isAuthenticated, user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('itineraries');
  const [userItineraries, setUserItineraries] = useState<TripItinerary[]>([]);
  const [savedDestinations, setSavedDestinations] = useState<Destination[]>([]);

  const [loading, setLoading] = useState(true);

  // Modal states
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  // Form states
  const [profileData, setProfileData] = useState({
    name: '',
    email: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [alerts, setAlerts] = useState<{type: 'success' | 'danger', message: string} | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!isAuthenticated || !user) return;

      try {
        setLoading(true);

        // Fetch user's itineraries
        const itinerariesResponse = await itineraryAPI.getAll();
        setUserItineraries(itinerariesResponse.data);

        // Fetch saved destinations using favorites API
        const favoritesResponse = await favoritesAPI.getAll();
        const savedDestinations = favoritesResponse.favorites
          .filter((fav: any) => fav.type === 'destination-guide')
          .map((fav: any) => fav.data);
        setSavedDestinations(savedDestinations);


      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [isAuthenticated, user]);

  // Initialize profile data when user is loaded
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name,
        email: user.email
      });
    }
  }, [user]);

  // Handle Edit Profile
  const handleEditProfile = () => {
    setShowEditProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await authAPI.updateProfile(profileData);
      setAlerts({ type: 'success', message: 'Profile updated successfully!' });
      setShowEditProfile(false);
      // Refresh user data
      await refreshUser();
    } catch (error: any) {
      setAlerts({ 
        type: 'danger', 
        message: error.response?.data?.error || 'Failed to update profile' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle Change Password
  const handleChangePassword = () => {
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setShowChangePassword(true);
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setAlerts({ type: 'danger', message: 'New passwords do not match' });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setAlerts({ type: 'danger', message: 'Password must be at least 6 characters long' });
      return;
    }

    try {
      setLoading(true);
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      setAlerts({ type: 'success', message: 'Password changed successfully!' });
      setShowChangePassword(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error: any) {
      setAlerts({ 
        type: 'danger', 
        message: error.response?.data?.error || 'Failed to change password' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSavedDestination = async (destinationId: string) => {
    try {
      await favoritesAPI.remove(destinationId);
      // Refresh the saved destinations list
      const favoritesResponse = await favoritesAPI.getAll();
      const savedDestinations = favoritesResponse.favorites
        .filter((fav: any) => fav.type === 'destination-guide')
        .map((fav: any) => fav.data);
      setSavedDestinations(savedDestinations);
    } catch (error: any) {
      console.error('Error removing saved destination:', error);
      alert(error.response?.data?.error || 'Failed to remove saved destination');
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <Container className="py-5">
        <Card className="border-0 shadow-sm text-center p-5">
          <h3 className="mb-3">Please Login</h3>
          <p className="text-muted mb-4">You need to be logged in to view your profile</p>
          <Button variant="danger" onClick={() => navigate('/login')}>
            Go to Login
          </Button>
        </Card>
      </Container>
    );
  }

  return (
    <div className="profile-page">
      <section className="page-header py-5 bg-light">
        <Container>
          <Row className="align-items-center">
            <Col md={8}>
              <h1 className="fw-bold mb-2">My Profile</h1>
              <p className="text-muted mb-0">Manage your trips and saved destinations</p>
            </Col>
            <Col md={4} className="text-md-end">
              <div className="bg-danger text-white rounded-circle d-inline-flex align-items-center justify-content-center"
                style={{ width: '80px', height: '80px', fontSize: '2rem' }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <Container className="py-5">
        <Row>
          <Col md={4} className="mb-4">
            <Card className="border-0 shadow-sm">
              <Card.Body>
                <h5 className="fw-bold mb-3">Account Information</h5>
                <div className="mb-3">
                  <small className="text-muted d-block">Name</small>
                  <strong>{user.name}</strong>
                </div>
                <div className="mb-3">
                  <small className="text-muted d-block">Email</small>
                  <strong>{user.email}</strong>
                </div>
                <div className="mb-3">
                  <small className="text-muted d-block">Account Type</small>
                  <strong className="text-capitalize">{user.role}</strong>
                </div>
                <hr />
                <div className="d-grid gap-2">
                  <Button variant="outline-danger" onClick={handleEditProfile}>Edit Profile</Button>
                  <Button variant="outline-secondary" onClick={handleChangePassword}>Change Password</Button>
                </div>
              </Card.Body>
            </Card>

            <Card className="border-0 shadow-sm mt-4">
              <Card.Body>
                <h6 className="fw-bold mb-3">Statistics</h6>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Saved Destinations</span>
                  <strong>{savedDestinations.length}</strong>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Trip Itineraries</span>
                  <strong>{userItineraries.length}</strong>
                </div>

                <div className="d-flex justify-content-between">
                  <span className="text-muted">Travel Groups</span>
                  <strong>{user.groups.length}</strong>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={8}>
            <Card className="border-0 shadow-sm">
              <Card.Body>
                <Tabs
                  activeKey={activeTab}
                  onSelect={(k) => setActiveTab(k || 'itineraries')}
                  className="mb-4"
                >
                  <Tab eventKey="itineraries" title="My Itineraries">
                    <div className="py-3">
                      {loading ? (
                        <div className="text-center py-5">
                          <div className="spinner-border text-danger" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                          <p className="mt-3">Loading itineraries...</p>
                        </div>
                      ) : userItineraries.length > 0 ? (
                        userItineraries.map(itinerary => (
                          <Card key={itinerary._id} className="mb-3 border">
                            <Card.Body>
                              <div className="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                  <h5 className="fw-bold mb-1">{itinerary.title}</h5>
                                  <p className="text-muted mb-0">
                                    📍 {itinerary.destination}
                                  </p>
                                </div>
                                <Button 
                                  variant="outline-danger" 
                                  size="sm"
                                  onClick={() => navigate(`/trip-builder/${itinerary._id}`)}
                                >
                                  View Details
                                </Button>
                              </div>
                              <div className="d-flex gap-3 text-muted small">
                                <span>📅 {new Date(itinerary.startDate).toLocaleDateString()} - {new Date(itinerary.endDate).toLocaleDateString()}</span>
                                <span>🎯 {itinerary.activities?.length || 0} activities</span>
                              </div>
                              {itinerary.notes && (
                                <p className="mt-2 mb-0 small">{itinerary.notes}</p>
                              )}
                            </Card.Body>
                          </Card>
                        ))
                      ) : (
                        <div className="text-center py-5">
                          <div className="mb-3 text-muted" style={{ fontSize: '3rem' }}>
                            🗺️
                          </div>
                          <h5 className="mb-3">No Trip Itineraries Yet</h5>
                          <p className="text-muted mb-4">
                            Start planning your next adventure
                          </p>
                          <Button
                            variant="danger"
                            onClick={() => navigate('/trip-builder')}
                          >
                            Create Itinerary
                          </Button>
                        </div>
                      )}
                    </div>
                  </Tab>

                  <Tab eventKey="saved" title="Saved Destinations">
                    <div className="py-3">
                      {loading ? (
                        <div className="text-center py-5">
                          <div className="spinner-border text-danger" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                          <p className="mt-3">Loading saved destinations...</p>
                        </div>
                      ) : savedDestinations.length > 0 ? (
                        <Row>
                          {savedDestinations.map(destination => (
                            <Col md={6} key={destination._id} className="mb-3">
                              <Card className="h-100 border">
                                <div style={{ height: '150px', overflow: 'hidden' }}>
                                  <Card.Img
                                    variant="top"
                                    src={getImageUrl(destination.image)}
                                    alt={destination.name}
                                    style={{ height: '100%', objectFit: 'cover' }}
                                  />
                                </div>
                                <Card.Body>
                                  <h6 className="fw-bold mb-1">{destination.name}</h6>
                                  <p className="text-muted small mb-2">{destination.country}</p>
                                  <div className="d-flex justify-content-between align-items-center">
                                    <span className="text-warning small">
                                      ★ {destination.rating}
                                    </span>
                                    <div className="d-flex gap-2">
                                      <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={() => navigate(`/destination/${destination._id}`)}
                                      >
                                        View
                                      </Button>
                                      <Button
                                        variant="outline-secondary"
                                        size="sm"
                                        onClick={() => handleRemoveSavedDestination(destination._id)}
                                      >
                                        Remove
                                      </Button>
                                    </div>
                                  </div>
                                </Card.Body>
                              </Card>
                            </Col>
                          ))}
                        </Row>
                      ) : (
                        <div className="text-center py-5">
                          <div className="mb-3 text-muted" style={{ fontSize: '3rem' }}>
                            ❤️
                          </div>
                          <h5 className="mb-3">No Saved Destinations</h5>
                          <p className="text-muted mb-4">
                            Explore destinations and save your favorites
                          </p>
                          <Button
                            variant="danger"
                            onClick={() => navigate('/destinations')}
                          >
                            Browse Destinations
                          </Button>
                        </div>
                      )}
                    </div>
                  </Tab>
                </Tabs>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Alert Display */}
        {alerts && (
          <Alert 
            variant={alerts.type} 
            className="mt-4"
            onClose={() => setAlerts(null)}
            dismissible
          >
            {alerts.message}
          </Alert>
        )}
      </Container>

      {/* Edit Profile Modal */}
      <Modal show={showEditProfile} onHide={() => setShowEditProfile(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Profile</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveProfile}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditProfile(false)}>
              Cancel
            </Button>
            <Button variant="danger" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Change Password Modal */}
      <Modal show={showChangePassword} onHide={() => setShowChangePassword(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Change Password</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSavePassword}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Current Password</Form.Label>
              <Form.Control
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                minLength={6}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Confirm New Password</Form.Label>
              <Form.Control
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                minLength={6}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowChangePassword(false)}>
              Cancel
            </Button>
            <Button variant="danger" type="submit" disabled={loading}>
              {loading ? 'Changing...' : 'Change Password'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Profile;
