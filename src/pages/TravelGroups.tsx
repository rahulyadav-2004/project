import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Badge, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { travelGroupAPI } from '../services/api';
import type { TravelGroup } from '../types';

const TravelGroups = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    destination: '',
    startDate: '',
    endDate: '',
    isPublic: true
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [publicGroups, setPublicGroups] = useState<TravelGroup[]>([]);
  const [userGroups, setUserGroups] = useState<TravelGroup[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch groups
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoading(true);

        // Fetch public groups
        const publicResponse = await travelGroupAPI.getAll();
        setPublicGroups(publicResponse.data);

        // Fetch user's groups if authenticated
        if (isAuthenticated && user) {
          const userResponse = await travelGroupAPI.getAll(user.id);
          setUserGroups(userResponse.data);
        }
      } catch (error) {
        console.error('Error fetching groups:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGroups();
  }, [isAuthenticated, user]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!newGroup.name.trim()) {
      newErrors.name = 'Group name is required';
    }

    if (!newGroup.description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateGroup = async () => {
    if (!isAuthenticated) {
      alert('Please login to create a travel group');
      navigate('/login');
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      await travelGroupAPI.create(newGroup);

      setShowSuccess(true);
      setShowCreateModal(false);
      setNewGroup({
        name: '',
        description: '',
        startDate: '',
        endDate: '',
        destination: '',
        isPublic: true
      });

      // Refresh groups
      const publicResponse = await travelGroupAPI.getAll();
      setPublicGroups(publicResponse.data);

      if (user) {
        const userResponse = await travelGroupAPI.getAll(user.id);
        setUserGroups(userResponse.data);
      }

      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error: any) {
      console.error('Error creating group:', error);
      alert(error.response?.data?.error || 'Failed to create group');
    }
  };

  const handleJoinGroup = (groupId: string) => {
    if (!isAuthenticated) {
      alert('Please login to join a travel group');
      navigate('/login');
      return;
    }

    navigate(`/group/${groupId}`);
  };

  return (
    <div className="travel-groups-page">
      <section className="page-header py-5 bg-light">
        <Container>
          <Row className="align-items-center">
            <Col md={8}>
              <h1 className="fw-bold mb-3">Travel Groups</h1>
              <p className="lead text-muted mb-0">
                Connect with fellow travelers and plan group adventures
              </p>
            </Col>
            <Col md={4} className="text-md-end mt-3 mt-md-0">
              <Button
                variant="danger"
                size="lg"
                onClick={() => setShowCreateModal(true)}
              >
                Create Group
              </Button>
            </Col>
          </Row>
        </Container>
      </section>

      <Container className="py-5">
        {showSuccess && (
          <Alert variant="success" dismissible onClose={() => setShowSuccess(false)}>
            Travel group created successfully!
          </Alert>
        )}

        {/* My Groups */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading travel groups...</p>
          </div>
        ) : (
          <>
            {isAuthenticated && userGroups.length > 0 && (
              <section className="mb-5">
                <h3 className="fw-bold mb-4">My Groups</h3>
                <Row>
                  {userGroups.map(group => (
                    <Col md={6} key={group._id} className="mb-4">
                      <Card className="h-100 border-0 shadow-sm">
                        <Card.Body>
                          <div className="d-flex justify-content-between align-items-start mb-3">
                            <div>
                              <h5 className="fw-bold mb-1">{group.name}</h5>
                              <Badge bg={group.isPublic ? 'success' : 'secondary'}>
                                {group.isPublic ? 'Public' : 'Private'}
                              </Badge>
                            </div>
                            <span className="text-muted small">
                              👥 {group.members?.length || 0} members
                            </span>
                          </div>
                          <p className="text-muted mb-3">{group.description}</p>
                          {group.destination && (
                            <p className="mb-2">
                              <strong>Destination:</strong> {group.destination}
                            </p>
                          )}
                          {group.startDate && group.endDate && (
                            <p className="mb-3">
                              <strong>Dates:</strong> {new Date(group.startDate).toLocaleDateString()} - {new Date(group.endDate).toLocaleDateString()}
                            </p>
                          )}
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => navigate(`/group/${group._id}`)}
                          >
                            View Group
                          </Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </section>
            )}

            {/* Public Groups */}
            <section>
              <h3 className="fw-bold mb-4">Discover Public Groups</h3>
              <Row>
                {publicGroups.map(group => {
                  const isMember = user && group.members?.some((member: any) =>
                    member._id === user.id || member === user.id
                  );

                  return (
                    <Col md={6} lg={4} key={group._id} className="mb-4">
                      <Card className="h-100 border-0 shadow-sm">
                        <Card.Body className="d-flex flex-column">
                          <div className="mb-3">
                            <h5 className="fw-bold mb-2">{group.name}</h5>
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <Badge bg="success">Public</Badge>
                              <span className="text-muted small">
                                👥 {group.members?.length || 0} members
                              </span>
                            </div>
                          </div>
                          <p className="text-muted flex-grow-1">{group.description}</p>
                          {group.destination && (
                            <p className="mb-2 small">
                              <strong>📍 Destination:</strong> {group.destination}
                            </p>
                          )}
                          {group.startDate && group.endDate && (
                            <p className="mb-3 small">
                              <strong>📅 Dates:</strong> {new Date(group.startDate).toLocaleDateString()} - {new Date(group.endDate).toLocaleDateString()}
                            </p>
                          )}
                          <Button
                            variant={isMember ? 'outline-danger' : 'danger'}
                            size="sm"
                            onClick={() => handleJoinGroup(group._id)}
                          >
                            {isMember ? 'View Group' : 'Join Group'}
                          </Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  );
                })}
              </Row>

              {publicGroups.length === 0 && !loading && (
                <div className="text-center py-5">
                  <h5 className="text-muted">No public groups available</h5>
                  <p>Be the first to create a travel group!</p>
                </div>
              )}
            </section>
          </>
        )}

      </Container>

      {/* Create Group Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create Travel Group</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Group Name <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., Bali Adventure 2024"
                value={newGroup.name}
                onChange={(e) => {
                  setNewGroup({ ...newGroup, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                isInvalid={!!errors.name}
              />
              <Form.Control.Feedback type="invalid">
                {errors.name}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe your travel group and what you're planning"
                value={newGroup.description}
                onChange={(e) => {
                  setNewGroup({ ...newGroup, description: e.target.value });
                  if (errors.description) setErrors({ ...errors, description: '' });
                }}
                isInvalid={!!errors.description}
              />
              <Form.Control.Feedback type="invalid">
                {errors.description}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Destination (Optional)</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., Bali, Indonesia"
                value={newGroup.destination}
                onChange={(e) => setNewGroup({ ...newGroup, destination: e.target.value })}
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date (Optional)</Form.Label>
                  <Form.Control
                    type="date"
                    value={newGroup.startDate}
                    onChange={(e) => setNewGroup({ ...newGroup, startDate: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date (Optional)</Form.Label>
                  <Form.Control
                    type="date"
                    value={newGroup.endDate}
                    onChange={(e) => setNewGroup({ ...newGroup, endDate: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Make this group public (anyone can join)"
                checked={newGroup.isPublic}
                onChange={(e) => setNewGroup({ ...newGroup, isPublic: e.target.checked })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleCreateGroup}>
            Create Group
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default TravelGroups;
