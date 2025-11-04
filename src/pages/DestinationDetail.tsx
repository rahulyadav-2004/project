import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { destinationAPI, favoritesAPI } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';
import type { Destination } from '../types';

const DestinationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user, refreshUser } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch destination data and check if saved
  useEffect(() => {
    const fetchDestination = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const data = await destinationAPI.getById(id);
        setDestination(data);
        setError(null);

        // Check if destination is saved by user
        if (isAuthenticated && user) {
          const isSavedByUser = user.savedDestinations?.some(dest => 
            typeof dest === 'string' ? dest === id : dest._id === id
          ) || false;
          setIsSaved(isSavedByUser);
        }
      } catch (err: any) {
        console.error('Error fetching destination:', err);
        setError(err.response?.data?.error || 'Failed to load destination');
      } finally {
        setLoading(false);
      }
    };

    fetchDestination();
  }, [id, isAuthenticated, user]);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading destination details...</p>
      </Container>
    );
  }

  if (error || !destination) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          {error || 'Destination not found. The guide you are looking for is not available.'}
        </Alert>
        <Button variant="danger" onClick={() => navigate('/destinations')}>
          Back to Destinations
        </Button>
      </Container>
    );
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      alert('Please login to leave a review');
      navigate('/login');
      return;
    }

    if (!comment.trim()) {
      alert('Please enter a comment');
      return;
    }

    try {
      await destinationAPI.addReview(id!, {
        rating,
        comment: comment.trim()
      });

      // Refresh destination data to show new review
      const updatedDestination = await destinationAPI.getById(id!);
      setDestination(updatedDestination);

      setShowSuccess(true);
      setComment('');
      setRating(5);

      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error: any) {
      console.error('Error submitting review:', error);
      alert(error.response?.data?.error || 'Failed to submit review');
    }
  };

  const handleSaveDestination = async () => {
    if (!isAuthenticated) {
      alert('Please login to save destinations');
      navigate('/login');
      return;
    }
    
    if (!id) return;
    
    try {
      if (isSaved) {
        // Remove from favorites
        await favoritesAPI.remove(id);
        setIsSaved(false);
      } else {
        // Add to favorites
        await favoritesAPI.add('destination-guide', id);
        setIsSaved(true);
      }
      
      // Refresh user data to update saved destinations
      await refreshUser();
    } catch (error: any) {
      console.error('Error saving destination:', error);
      alert(error.response?.data?.error || 'Failed to update saved destinations');
    }
  };

  return (
    <div className="destination-detail-page">
      {/* Hero Image */}
      <section className="destination-hero" style={{
        height: '400px',
        backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${getImageUrl(destination.image)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}>
        <Container className="h-100 d-flex align-items-end pb-5">
          <div className="text-white">
            <h1 className="display-4 fw-bold">{destination.name}</h1>
            <p className="lead">{destination.country}</p>
            <div className="d-flex align-items-center gap-3">
              <span className="fs-5">
                <span className="text-warning">★</span> {destination.rating}
              </span>
              <span>({destination.reviews.length} reviews)</span>
            </div>
          </div>
        </Container>
      </section>

      {/* Main Content */}
      <Container className="py-5">
        <Row>
          <Col lg={8}>
            {/* Description */}
            <section className="mb-5">
              <h2 className="fw-bold mb-3">About {destination.name}</h2>
              <p className="lead">{destination.description}</p>
            </section>

            {/* Culture & History */}
            <section className="mb-5">
              <h3 className="fw-bold mb-3">Culture</h3>
              <p>{destination.culture}</p>

              <h3 className="fw-bold mb-3 mt-4">History</h3>
              <p>{destination.history}</p>
            </section>

            {/* Attractions */}
            <section className="mb-5">
              <h3 className="fw-bold mb-3">Top Attractions</h3>
              <Row>
                {destination.attractions.map((attraction, idx) => (
                  <Col md={6} key={idx} className="mb-2">
                    <div className="d-flex align-items-center">
                      <span className="text-danger me-2">✓</span>
                      <span>{attraction}</span>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>

            {/* Recommendations */}
            <section className="mb-5">
              <Row>
                <Col md={6} className="mb-4">
                  <h4 className="fw-bold mb-3">Where to Stay</h4>
                  <ul className="list-unstyled">
                    {destination.lodging.map((hotel, idx) => (
                      <li key={idx} className="mb-2">
                        <span className="text-danger me-2">🏨</span>
                        {hotel}
                      </li>
                    ))}
                  </ul>
                </Col>
                <Col md={6} className="mb-4">
                  <h4 className="fw-bold mb-3">Where to Eat</h4>
                  <ul className="list-unstyled">
                    {destination.dining.map((restaurant, idx) => (
                      <li key={idx} className="mb-2">
                        <span className="text-danger me-2">🍽️</span>
                        {restaurant}
                      </li>
                    ))}
                  </ul>
                </Col>
              </Row>
            </section>

            {/* Activities */}
            <section className="mb-5">
              <h3 className="fw-bold mb-3">Activities</h3>
              <div className="d-flex flex-wrap gap-2">
                {destination.activities.map((activity, idx) => (
                  <Badge key={idx} bg="danger" className="px-3 py-2">
                    {activity}
                  </Badge>
                ))}
              </div>
            </section>

            {/* Reviews */}
            <section className="mb-5">
              <h3 className="fw-bold mb-4">Reviews & Ratings</h3>

              {destination.reviews && destination.reviews.length > 0 ? (
                <div className="mb-4">
                  {destination.reviews.map((review, index) => (
                    <Card key={review._id || index} className="mb-3 border-0 shadow-sm">
                      <Card.Body>
                        <div className="d-flex justify-content-between mb-2">
                          <div>
                            <strong>{review.userName}</strong>
                            <div className="text-warning">
                              {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                            </div>
                          </div>
                          <small className="text-muted">
                            {new Date(review.date).toLocaleDateString()}
                          </small>
                        </div>
                        <p className="mb-0">{review.comment}</p>
                        {review.location && (
                          <small className="text-muted d-block mt-1">
                            <span className="text-danger">📍</span> {review.location}
                          </small>
                        )}
                        {review.activity && (
                          <small className="text-muted d-block">
                            <span className="text-danger">🎯</span> {review.activity}
                          </small>
                        )}
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-muted">No reviews yet. Be the first to review!</p>
              )}

              {/* Add Review Form */}
              <Card className="border-0 shadow-sm">
                <Card.Body>
                  <h5 className="fw-bold mb-3">Leave a Review</h5>
                  {showSuccess && (
                    <Alert variant="success" dismissible onClose={() => setShowSuccess(false)}>
                      Review submitted successfully!
                    </Alert>
                  )}
                  <Form onSubmit={handleReviewSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label>Rating</Form.Label>
                      <Form.Select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        aria-label="Select rating"
                      >
                        <option value="5">5 Stars - Excellent</option>
                        <option value="4">4 Stars - Very Good</option>
                        <option value="3">3 Stars - Good</option>
                        <option value="2">2 Stars - Fair</option>
                        <option value="1">1 Star - Poor</option>
                      </Form.Select>
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Your Review</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        placeholder="Share your experience..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        required
                      />
                    </Form.Group>
                    <Button type="submit" variant="danger">
                      Submit Review
                    </Button>
                  </Form>
                </Card.Body>
              </Card>
            </section>
          </Col>

          {/* Sidebar */}
          <Col lg={4}>
            <Card className="border-0 shadow-sm sticky-top" style={{ top: '100px' }}>
              <Card.Body>
                <h5 className="fw-bold mb-4">Plan Your Trip</h5>

                <div className="d-grid gap-2 mb-3">
                  <Button
                    variant="danger"
                    size="lg"
                    onClick={() => navigate('/trip-builder')}
                  >
                    Create Itinerary
                  </Button>

                  <Button
                    variant={isSaved ? 'success' : 'outline-danger'}
                    onClick={handleSaveDestination}
                  >
                    {isSaved ? '✓ Saved' : 'Save Destination'}
                  </Button>
                </div>

                <hr />

                <div className="mb-3">
                  <h6 className="fw-bold mb-2">Quick Facts</h6>
                  <ul className="list-unstyled small">
                    <li className="mb-2">
                      <strong>Country:</strong> {destination.country}
                    </li>
                    <li className="mb-2">
                      <strong>Rating:</strong> {destination.rating} / 5
                    </li>
                    <li className="mb-2">
                      <strong>Reviews:</strong> {destination.reviews.length}
                    </li>
                    <li className="mb-2">
                      <strong>Activities:</strong> {destination.activities.length}
                    </li>
                  </ul>
                </div>

                <hr />

                <div>
                  <h6 className="fw-bold mb-2">Share</h6>
                  <div className="d-flex gap-2">
                    <Button variant="outline-secondary" size="sm">
                      Facebook
                    </Button>
                    <Button variant="outline-secondary" size="sm">
                      Twitter
                    </Button>
                    <Button variant="outline-secondary" size="sm">
                      Copy Link
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default DestinationDetail;
