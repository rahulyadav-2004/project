import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { destinationAPI, itineraryAPI } from '../services/api';
import type { Activity, Destination } from '../types';

const TripBuilder = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();

  const [tripData, setTripData] = useState({
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    lodging: '',
    dining: '',
    notes: ''
  });

  const [activities, setActivities] = useState<Activity[]>([]);
  const [currentActivity, setCurrentActivity] = useState({
    name: '',
    description: '',
    date: '',
    time: '',
    location: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch destinations from API
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const response = await destinationAPI.getAll();
        setDestinations(response.data);
      } catch (error) {
        console.error('Error fetching destinations:', error);
      }
    };

    fetchDestinations();
  }, []);

  // Load existing itinerary if editing
  useEffect(() => {
    const loadItinerary = async () => {
      if (id) {
        try {
          setLoading(true);
          const itinerary = await itineraryAPI.getById(id);
          setTripData({
            title: itinerary.title,
            destination: itinerary.destination,
            startDate: itinerary.startDate.split('T')[0], // Format date for input
            endDate: itinerary.endDate.split('T')[0], // Format date for input
            lodging: Array.isArray(itinerary.lodging) ? itinerary.lodging.join('\n') : itinerary.lodging || '',
            dining: Array.isArray(itinerary.dining) ? itinerary.dining.join('\n') : itinerary.dining || '',
            notes: itinerary.notes || ''
          });
          setActivities(itinerary.activities || []);
        } catch (error) {
          console.error('Error loading itinerary:', error);
          setErrors({ general: 'Failed to load itinerary' });
        } finally {
          setLoading(false);
        }
      }
    };

    loadItinerary();
  }, [id]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!tripData.title.trim()) {
      newErrors.title = 'Trip title is required';
    }

    if (!tripData.destination) {
      newErrors.destination = 'Please select a destination';
    }

    if (!tripData.startDate) {
      newErrors.startDate = 'Start date is required';
    } else {
      const startDate = new Date(tripData.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (startDate < today) {
        newErrors.startDate = 'Start date cannot be in the past';
      }
    }

    if (!tripData.endDate) {
      newErrors.endDate = 'End date is required';
    } else if (tripData.startDate && tripData.endDate) {
      if (new Date(tripData.endDate) < new Date(tripData.startDate)) {
        newErrors.endDate = 'End date must be after start date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    setTripData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleAddActivity = () => {
    if (!currentActivity.name.trim()) {
      alert('Please enter activity name');
      return;
    }

    if (!currentActivity.date) {
      alert('Please select activity date');
      return;
    }

    const newActivity: Activity = {
      id: Date.now().toString(),
      ...currentActivity
    };

    setActivities([...activities, newActivity]);
    setCurrentActivity({
      name: '',
      description: '',
      date: '',
      time: '',
      location: ''
    });
  };

  const handleRemoveActivity = (id: string) => {
    setActivities(activities.filter(a => a.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      alert('Please login to create a trip itinerary');
      navigate('/login');
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Prepare data for API
      const itineraryData = {
        title: tripData.title,
        destination: tripData.destination,
        startDate: tripData.startDate,
        endDate: tripData.endDate,
        lodging: tripData.lodging ? [tripData.lodging] : [],
        dining: tripData.dining ? [tripData.dining] : [],
        activities: activities.map((activity, index) => ({
          id: activity.id || `activity-${index}`,
          name: activity.name,
          description: activity.description,
          date: activity.date,
          time: activity.time,
          location: activity.location
        })),
        notes: tripData.notes
      };

      if (id) {
        // Update existing itinerary
        await itineraryAPI.update(id, itineraryData);
      } else {
        // Create new itinerary
        await itineraryAPI.create(itineraryData);
      }

      setShowSuccess(true);

      // Reset form
      setTripData({
        title: '',
        destination: '',
        startDate: '',
        endDate: '',
        lodging: '',
        dining: '',
        notes: ''
      });
      setActivities([]);

      setTimeout(() => {
        setShowSuccess(false);
        navigate('/profile');
      }, 2000);
    } catch (error: any) {
      console.error('Error creating itinerary:', error);
      alert(error.response?.data?.error || 'Failed to create itinerary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="trip-builder-page">
      <section className="page-header py-5 bg-light">
        <Container>
          <h1 className="fw-bold mb-3">
            {id ? 'Edit Your Trip Itinerary' : 'Create Your Trip Itinerary'}
          </h1>
          <p className="lead text-muted">
            {id ? 'Update your adventure details and activities' : 'Plan your perfect adventure with our customizable trip builder'}
          </p>
        </Container>
      </section>

      <Container className="py-5">
        {showSuccess && (
          <Alert variant="success" className="mb-4">
            Trip itinerary {id ? 'updated' : 'created'} successfully! Redirecting to your profile...
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Row>
            <Col lg={8}>
              {/* Basic Information */}
              <Card className="mb-4 border-0 shadow-sm">
                <Card.Body>
                  <h4 className="fw-bold mb-4">Trip Details</h4>

                  <Form.Group className="mb-3">
                    <Form.Label>Trip Title <span className="text-danger">*</span></Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="e.g., Summer Vacation in Bali"
                      value={tripData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      isInvalid={!!errors.title}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.title}
                    </Form.Control.Feedback>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Destination <span className="text-danger">*</span></Form.Label>
                    <Form.Select
                      value={tripData.destination}
                      onChange={(e) => handleInputChange('destination', e.target.value)}
                      isInvalid={!!errors.destination}
                    >
                      <option value="">Select a destination</option>
                      {destinations.map(dest => (
                        <option key={dest._id} value={dest.name}>
                          {dest.name}, {dest.country}
                        </option>
                      ))}
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">
                      {errors.destination}
                    </Form.Control.Feedback>
                  </Form.Group>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Start Date <span className="text-danger">*</span></Form.Label>
                        <Form.Control
                          type="date"
                          value={tripData.startDate}
                          onChange={(e) => handleInputChange('startDate', e.target.value)}
                          isInvalid={!!errors.startDate}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.startDate}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>End Date <span className="text-danger">*</span></Form.Label>
                        <Form.Control
                          type="date"
                          value={tripData.endDate}
                          onChange={(e) => handleInputChange('endDate', e.target.value)}
                          isInvalid={!!errors.endDate}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.endDate}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Lodging Preferences</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      placeholder="e.g., Beach resort, budget hotel, etc."
                      value={tripData.lodging}
                      onChange={(e) => handleInputChange('lodging', e.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Dining Preferences</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      placeholder="e.g., Local cuisine, vegetarian options, etc."
                      value={tripData.dining}
                      onChange={(e) => handleInputChange('dining', e.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Additional Notes</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      placeholder="Any special requirements or notes for your trip"
                      value={tripData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                    />
                  </Form.Group>
                </Card.Body>
              </Card>

              {/* Activities */}
              <Card className="mb-4 border-0 shadow-sm">
                <Card.Body>
                  <h4 className="fw-bold mb-4">Plan Activities</h4>

                  <div className="mb-4 p-3 bg-light rounded">
                    <h6 className="fw-bold mb-3">Add Activity</h6>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Activity Name</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="e.g., Beach surfing"
                            value={currentActivity.name}
                            onChange={(e) =>
                              setCurrentActivity({ ...currentActivity, name: e.target.value })
                            }
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Location</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="e.g., Kuta Beach"
                            value={currentActivity.location}
                            onChange={(e) =>
                              setCurrentActivity({ ...currentActivity, location: e.target.value })
                            }
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Label>Description</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        placeholder="Describe the activity"
                        value={currentActivity.description}
                        onChange={(e) =>
                          setCurrentActivity({ ...currentActivity, description: e.target.value })
                        }
                      />
                    </Form.Group>

                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Date</Form.Label>
                          <Form.Control
                            type="date"
                            value={currentActivity.date}
                            onChange={(e) =>
                              setCurrentActivity({ ...currentActivity, date: e.target.value })
                            }
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Time</Form.Label>
                          <Form.Control
                            type="time"
                            value={currentActivity.time}
                            onChange={(e) =>
                              setCurrentActivity({ ...currentActivity, time: e.target.value })
                            }
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Button variant="outline-danger" onClick={handleAddActivity}>
                      Add Activity
                    </Button>
                  </div>

                  {/* Activity List */}
                  {activities.length > 0 && (
                    <div>
                      <h6 className="fw-bold mb-3">Planned Activities ({activities.length})</h6>
                      {activities.map((activity) => (
                        <Card key={activity.id} className="mb-2 border">
                          <Card.Body className="p-3">
                            <div className="d-flex justify-content-between align-items-start">
                              <div className="flex-grow-1">
                                <h6 className="fw-bold mb-1">{activity.name}</h6>
                                <p className="text-muted small mb-1">{activity.description}</p>
                                <div className="small">
                                  <span className="me-3">📅 {activity.date}</span>
                                  {activity.time && <span className="me-3">🕐 {activity.time}</span>}
                                  {activity.location && <span>📍 {activity.location}</span>}
                                </div>
                              </div>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleRemoveActivity(activity.id)}
                              >
                                Remove
                              </Button>
                            </div>
                          </Card.Body>
                        </Card>
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>

              <div className="d-grid">
                <Button type="submit" variant="danger" size="lg" disabled={loading}>
                  {loading ? 'Creating Itinerary...' : 'Create Itinerary'}
                </Button>
              </div>
            </Col>

            {/* Sidebar */}
            <Col lg={4}>
              <Card className="border-0 shadow-sm sticky-top" style={{ top: '100px' }}>
                <Card.Body>
                  <h5 className="fw-bold mb-3">Trip Planning Tips</h5>

                  <div className="mb-3">
                    <h6 className="fw-bold">✓ Research First</h6>
                    <p className="small text-muted">
                      Check destination guides before planning activities
                    </p>
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">✓ Book in Advance</h6>
                    <p className="small text-muted">
                      Reserve lodging and popular activities early
                    </p>
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">✓ Stay Flexible</h6>
                    <p className="small text-muted">
                      Leave some free time for spontaneous exploration
                    </p>
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">✓ Budget Wisely</h6>
                    <p className="small text-muted">
                      Include buffer for unexpected expenses
                    </p>
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">✓ Check Weather</h6>
                    <p className="small text-muted">
                      Plan activities according to seasonal conditions
                    </p>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Form>
      </Container>
    </div>
  );
};

export default TripBuilder;
