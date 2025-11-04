import { useState, useEffect, useMemo } from 'react';
import { Container, Row, Col, Card, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { destinationAPI } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';
import type { Destination } from '../types';

const Destinations = () => {
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        setLoading(true);
        const response = await destinationAPI.getAll();
        setDestinations(response.data);
      } catch (error) {
        console.error('Error fetching destinations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, []);

  const filteredDestinations = useMemo(() => {
    let filtered = [...destinations];

    // Apply filtering based on destination characteristics
    if (filter !== 'all') {
      filtered = filtered.filter(destination => {
        const name = destination.name.toLowerCase();
        const description = destination.description.toLowerCase();
        const activities = destination.activities.join(' ').toLowerCase();
        
        switch (filter) {
          case 'beach':
            return name.includes('beach') || description.includes('beach') || 
                   activities.includes('beach') || activities.includes('surf') || 
                   activities.includes('swim');
          case 'city':
            return name.includes('city') || description.includes('city') || 
                   activities.includes('museum') || activities.includes('shopping') ||
                   description.includes('urban') || description.includes('metropolitan');
          case 'mountain':
            return name.includes('mountain') || description.includes('mountain') || 
                   activities.includes('hiking') || activities.includes('trek') ||
                   description.includes('alpine') || activities.includes('climb');
          default:
            return true;
        }
      });
    }

    // Apply sorting
    if (sortBy === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'country') {
      filtered.sort((a, b) => a.country.localeCompare(b.country));
    }

    console.log('Sorting by:', sortBy, 'Filtered destinations:', filtered.length);
    
    return filtered;
  }, [destinations, filter, sortBy]);

  return (
    <div className="destinations-page">
      {/* Page Header */}
      <section className="page-header py-5 bg-light">
        <Container>
          <h1 className="fw-bold mb-3">Explore Destinations</h1>
          <p className="lead text-muted">
            Discover amazing places around the world with our curated destination guides
          </p>
        </Container>
      </section>

      {/* Filters and Sort */}
      <section className="py-4 border-bottom">
        <Container>
          <Row className="align-items-center">
            <Col md={6}>
              <p className="mb-0 text-muted">
                Showing {filteredDestinations.length} destinations
                {filter !== 'all' && <span className="text-danger"> (filtered by {filter})</span>}
                {sortBy !== 'name' && <span className="text-info"> • sorted by {sortBy}</span>}
              </p>
            </Col>
            <Col md={6}>
              <Row className="g-2">
                <Col md={6}>
                  <Form.Select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    aria-label="Filter destinations"
                  >
                    <option value="all">All Destinations</option>
                    <option value="beach">Beach</option>
                    <option value="city">City</option>
                    <option value="mountain">Mountain</option>
                  </Form.Select>
                </Col>
                <Col md={6}>
                  <Form.Select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort destinations"
                  >
                    <option value="name">Sort by Name</option>
                    <option value="rating">Sort by Rating</option>
                    <option value="country">Sort by Country</option>
                  </Form.Select>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Destinations Grid */}
      <section className="py-5">
        <Container>
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">Loading destinations...</p>
            </div>
          ) : (
            <Row>
              {filteredDestinations.map((destination) => (
                <Col md={6} lg={4} key={destination._id} className="mb-4">
                  <Card className="h-100 border-0 shadow-sm destination-card">
                    <div style={{ position: 'relative', height: '250px', overflow: 'hidden' }}>
                      <Card.Img
                        variant="top"
                        src={getImageUrl(destination.image)}
                        alt={destination.name}
                        style={{ height: '100%', objectFit: 'cover' }}
                      />
                    <div
                      className="position-absolute top-0 end-0 m-3 bg-white px-2 py-1 rounded"
                      style={{ fontSize: '0.85rem' }}
                    >
                      <span className="text-warning">★</span> {destination.rating}
                    </div>
                  </div>
                  <Card.Body className="d-flex flex-column">
                    <div className="mb-2">
                      <Card.Title className="fw-bold mb-1">{destination.name}</Card.Title>
                      <Card.Text className="text-muted small">
                        {destination.country}
                      </Card.Text>
                    </div>
                    <Card.Text className="flex-grow-1">
                      {destination.description}
                    </Card.Text>
                    <div className="mt-3">
                      <div className="d-flex flex-wrap gap-1 mb-3">
                        {destination.activities.slice(0, 3).map((activity, idx) => (
                          <span
                            key={idx}
                            className="badge bg-light text-dark"
                            style={{ fontSize: '0.75rem' }}
                          >
                            {activity}
                          </span>
                        ))}
                      </div>
                      <Link
                        to={`/destination/${destination._id}`}
                        className="btn btn-danger w-100"
                      >
                        View Destination
                      </Link>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
            </Row>
          )}

          {!loading && filteredDestinations.length === 0 && (
            <div className="text-center py-5">
              <h3 className="text-muted">No destinations found</h3>
              <p>Try adjusting your filters</p>
            </div>
          )}
        </Container>
      </section>

      {/* Travel Tips */}
      <section className="py-5 bg-light">
        <Container>
          <h3 className="fw-bold mb-4 text-center">Travel Tips</h3>
          <Row>
            <Col md={4} className="mb-3">
              <div className="p-4 bg-white rounded shadow-sm h-100">
                <h5 className="fw-bold mb-3">Best Time to Visit</h5>
                <p className="text-muted mb-0">
                  Research the climate and peak seasons for your destination to plan the perfect trip.
                </p>
              </div>
            </Col>
            <Col md={4} className="mb-3">
              <div className="p-4 bg-white rounded shadow-sm h-100">
                <h5 className="fw-bold mb-3">Local Culture</h5>
                <p className="text-muted mb-0">
                  Learn about local customs and etiquette to show respect and enhance your experience.
                </p>
              </div>
            </Col>
            <Col md={4} className="mb-3">
              <div className="p-4 bg-white rounded shadow-sm h-100">
                <h5 className="fw-bold mb-3">Budget Planning</h5>
                <p className="text-muted mb-0">
                  Consider accommodation, dining, and activity costs when planning your travel budget.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
};

export default Destinations;
