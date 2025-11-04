import { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Form, Button, Card, ListGroup } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { destinationAPI } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';
import type { Destination } from '../types';

const Home = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Destination[]>([]);
  const [searchSuggestions, setSearchSuggestions] = useState<Destination[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [featuredDestinations, setFeaturedDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch featured destinations on mount
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        setLoading(true);
        const response = await destinationAPI.getAll();
        setFeaturedDestinations(response.data.slice(0, 3));
      } catch (error) {
        console.error('Error fetching destinations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, []);

  // Debounced search effect - triggers search as user types
  useEffect(() => {
    const delayedSearch = setTimeout(async () => {
      if (searchTerm.trim().length >= 2) {
        try {
          setSearchLoading(true);
          setShowSuggestions(true);
          const response = await destinationAPI.search(searchTerm);
          
          // Map the search results to proper format
          const results: Destination[] = response.destinationGuides.map((guide: any) => ({
            _id: guide.id,
            name: guide.name,
            country: guide.country,
            description: guide.summary,
            image: guide.photos[0],
            rating: guide.rating,
            reviews: [],
            culture: '',
            history: '',
            attractions: [],
            lodging: [],
            dining: [],
            activities: []
          }));
          
          setSearchSuggestions(results.slice(0, 5)); // Show max 5 suggestions
        } catch (error) {
          console.error('Error searching:', error);
          setSearchSuggestions([]);
        } finally {
          setSearchLoading(false);
        }
      } else {
        setSearchSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300); // 300ms delay

    return () => clearTimeout(delayedSearch);
  }, [searchTerm]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await destinationAPI.search(searchTerm);
      // Map the search results to proper format
      const results: Destination[] = response.destinationGuides.map((guide: any) => ({
        _id: guide.id,
        name: guide.name,
        country: guide.country,
        description: guide.summary,
        image: guide.photos[0],
        rating: guide.rating,
        reviews: [],
        culture: '',
        history: '',
        attractions: [],
        lodging: [],
        dining: [],
        activities: []
      }));
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching:', error);
    }
  };

  const handleSuggestionClick = (destination: Destination) => {
    setSearchTerm(destination.name);
    setShowSuggestions(false);
    navigate(`/destination/${destination._id}`);
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (value.trim().length === 0) {
      setShowSuggestions(false);
      setSearchResults([]);
    }
  };

  const handleSearchInputBlur = () => {
    // Delay hiding suggestions to allow for clicks
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  const handleSearchInputFocus = () => {
    if (searchTerm.trim().length >= 2 && searchSuggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section text-white d-flex align-items-center" style={{
        background: 'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600) center/cover',
        minHeight: '500px'
      }}>
        <Container>
          <Row className="justify-content-center">
            <Col lg={8} className="text-center">
              <h1 className="display-4 fw-bold mb-4 text-white">Discover Your Next Adventure</h1>
              <p className="lead mb-5">
                Explore curated destination guides and create unforgettable trip itineraries
              </p>
              <Form onSubmit={handleSearch}>
                <Row className="justify-content-center">
                  <Col md={8}>
                    <div className="search-container position-relative">
                      <div className="search-box bg-white rounded p-2 d-flex">
                        <Form.Control
                          type="text"
                          placeholder="Search destinations (e.g., beach destinations, Tokyo, Paris)"
                          value={searchTerm}
                          onChange={handleSearchInputChange}
                          onFocus={handleSearchInputFocus}
                          onBlur={handleSearchInputBlur}
                          className="border-0 shadow-none"
                          aria-label="Search destinations"
                          autoComplete="off"
                        />
                        <Button type="submit" variant="danger" className="ms-2">
                          Search
                        </Button>
                      </div>
                      
                      {/* Search Suggestions Dropdown */}
                      {showSuggestions && (
                        <div className="search-suggestions position-absolute w-100 bg-white border rounded-bottom shadow-lg" style={{ top: '100%', zIndex: 1000 }}>
                          {searchLoading ? (
                            <div className="p-3 text-center">
                              <div className="spinner-border spinner-border-sm text-danger" role="status">
                                <span className="visually-hidden">Searching...</span>
                              </div>
                              <span className="ms-2 small">Searching...</span>
                            </div>
                          ) : searchSuggestions.length > 0 ? (
                            <ListGroup variant="flush">
                              {searchSuggestions.map((destination) => (
                                <ListGroup.Item
                                  key={destination._id}
                                  action
                                  onClick={() => handleSuggestionClick(destination)}
                                  className="d-flex align-items-center py-2 border-0"
                                  style={{ cursor: 'pointer' }}
                                >
                                  <img
                                    src={getImageUrl(destination.image)}
                                    alt={destination.name}
                                    className="rounded me-3"
                                    style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                  />
                                  <div className="flex-grow-1">
                                    <div className="fw-semibold">{destination.name}</div>
                                    <small className="text-muted">{destination.country}</small>
                                  </div>
                                  <div className="text-warning small">
                                    ★ {destination.rating}
                                  </div>
                                </ListGroup.Item>
                              ))}
                            </ListGroup>
                          ) : searchTerm.trim().length >= 2 && (
                            <div className="p-3 text-center text-muted small">
                              No destinations found for "{searchTerm}"
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </Col>
                </Row>
              </Form>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <section className="py-5 bg-light">
          <Container>
            <h2 className="mb-4">Search Results</h2>
            <Row>
              {searchResults.map((destination) => (
                <Col md={4} key={destination._id} className="mb-4">
                  <Card className="h-100 border-0 shadow-sm destination-card">
                    <div style={{ height: '200px', overflow: 'hidden' }}>
                      <Card.Img
                        variant="top"
                        src={getImageUrl(destination.image)}
                        alt={destination.name}
                        style={{ height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <Card.Body>
                      <Card.Title>{destination.name}</Card.Title>
                      <Card.Text className="text-muted small">
                        {destination.country}
                      </Card.Text>
                      <Card.Text>
                        {destination.description.substring(0, 100)}...
                      </Card.Text>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-warning">
                          {'★'.repeat(Math.floor(destination.rating))} {destination.rating}
                        </span>
                        <Link
                          to={`/destination/${destination._id}`}
                          className="btn btn-outline-danger btn-sm"
                        >
                          View Details
                        </Link>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Container>
        </section>
      )}

      {/* Featured Destinations */}
      <section className="py-5">
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold">Featured Destinations</h2>
            <p className="text-muted">Explore our handpicked travel destinations</p>
          </div>
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">Loading featured destinations...</p>
            </div>
          ) : (
            <>
              <Row>
                {featuredDestinations.map((destination) => (
                  <Col md={4} key={destination._id} className="mb-4">
                    <Card className="h-100 border-0 shadow-sm destination-card">
                      <div style={{ height: '250px', overflow: 'hidden' }}>
                        <Card.Img
                          variant="top"
                          src={getImageUrl(destination.image)}
                          alt={destination.name}
                          style={{ height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                      <Card.Body className="d-flex flex-column">
                        <Card.Title className="fw-bold">{destination.name}</Card.Title>
                        <Card.Text className="text-muted small mb-2">
                          {destination.country}
                        </Card.Text>
                        <Card.Text className="flex-grow-1">
                          {destination.description}
                        </Card.Text>
                        <div className="d-flex justify-content-between align-items-center mt-3">
                          <span className="text-warning">
                            {'★'.repeat(Math.floor(destination.rating))} {destination.rating}
                          </span>
                          <Link
                            to={`/destination/${destination._id}`}
                            className="btn btn-danger btn-sm"
                          >
                            Explore
                          </Link>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
              <div className="text-center mt-4">
                <Link to="/destinations" className="btn btn-outline-danger">
                  View All Destinations
                </Link>
              </div>
            </>
          )}
        </Container>
      </section>


    </div>
  );
};

export default Home;
