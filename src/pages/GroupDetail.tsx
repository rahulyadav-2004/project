import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, Badge, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { travelGroupAPI } from '../services/api';
import type { TravelGroup } from '../types';

const GroupDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [message, setMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [group, setGroup] = useState<TravelGroup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch group details
  useEffect(() => {
    const fetchGroup = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const response = await travelGroupAPI.getById(id);
        setGroup(response.data);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching group:', err);
        setError(err.response?.data?.error || 'Failed to load group');
      } finally {
        setLoading(false);
      }
    };

    fetchGroup();
  }, [id]);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading group details...</p>
      </Container>
    );
  }

  if (error || !group) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          {error || 'Travel group not found or is no longer available.'}
        </Alert>
        <Button variant="danger" onClick={() => navigate('/travel-groups')}>
          Back to Travel Groups
        </Button>
      </Container>
    );
  }

  const isMember = user && group.members?.some((member: any) =>
    member._id === user.id || member === user.id
  );

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      alert('Please login to send messages');
      navigate('/login');
      return;
    }

    if (!isMember) {
      alert('You need to join this group first');
      return;
    }

    if (!message.trim()) {
      alert('Please enter a message');
      return;
    }

    try {
      await travelGroupAPI.sendMessage(id!, message.trim());

      // Refresh group data to show new message
      const response = await travelGroupAPI.getById(id!);
      setGroup(response.data);

      setShowSuccess(true);
      setMessage('');

      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error: any) {
      console.error('Error sending message:', error);
      alert(error.response?.data?.error || 'Failed to send message');
    }
  };

  const handleJoinGroup = async () => {
    if (!isAuthenticated) {
      alert('Please login to join this group');
      navigate('/login');
      return;
    }

    try {
      await travelGroupAPI.join(id!);

      // Refresh group data
      const response = await travelGroupAPI.getById(id!);
      setGroup(response.data);

      alert('You have joined the group!');
    } catch (error: any) {
      console.error('Error joining group:', error);
      alert(error.response?.data?.error || 'Failed to join group');
    }
  };

  const handleLeaveGroup = async () => {
    if (!window.confirm('Are you sure you want to leave this group?')) {
      return;
    }

    try {
      await travelGroupAPI.leave(id!);
      alert('You have left the group');
      navigate('/travel-groups');
    } catch (error: any) {
      console.error('Error leaving group:', error);
      alert(error.response?.data?.error || 'Failed to leave group');
    }
  };

  return (
    <div className="group-detail-page">
      <section className="page-header py-5 bg-light">
        <Container>
          <Row className="align-items-center">
            <Col md={8}>
              <h1 className="fw-bold mb-2">{group.name}</h1>
              <div className="d-flex align-items-center gap-3 mb-3">
                <Badge bg={group.isPublic ? 'success' : 'secondary'}>
                  {group.isPublic ? 'Public Group' : 'Private Group'}
                </Badge>
                <span className="text-muted">👥 {group.members.length} members</span>
              </div>
              <p className="text-muted mb-0">{group.description}</p>
            </Col>
            <Col md={4} className="text-md-end mt-3 mt-md-0">
              {!isMember && (
                <Button variant="danger" size="lg" onClick={handleJoinGroup}>
                  Join Group
                </Button>
              )}
              {isMember && (
                <Button variant="outline-danger" size="lg" onClick={handleLeaveGroup}>
                  Leave Group
                </Button>
              )}
            </Col>
          </Row>
        </Container>
      </section>

      <Container className="py-5">
        <Row>
          <Col lg={8}>
            {/* Group Messages */}
            <Card className="border-0 shadow-sm mb-4">
              <Card.Body>
                <h4 className="fw-bold mb-4">Group Chat</h4>

                {showSuccess && (
                  <Alert variant="success" dismissible onClose={() => setShowSuccess(false)}>
                    Message sent successfully!
                  </Alert>
                )}

                {!isMember && (
                  <Alert variant="info">
                    Join this group to participate in the conversation
                  </Alert>
                )}

                {/* Messages */}
                <div className="messages-container mb-4" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {group.messages && group.messages.length > 0 ? (
                    group.messages.map((msg, index) => (
                      <div key={msg._id || index} className="mb-3 p-3 bg-light rounded">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <strong>{msg.userName}</strong>
                          <small className="text-muted">
                            {new Date(msg.date || msg.timestamp).toLocaleString()}
                          </small>
                        </div>
                        <p className="mb-0">{msg.content}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-5 text-muted">
                      <p>No messages yet. Start the conversation!</p>
                    </div>
                  )}
                </div>

                {/* Message Input */}
                {isMember && (
                  <Form onSubmit={handleSendMessage}>
                    <Form.Group className="mb-3">
                      <Form.Control
                        as="textarea"
                        rows={3}
                        placeholder="Type your message..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                      />
                    </Form.Group>
                    <Button type="submit" variant="danger">
                      Send Message
                    </Button>
                  </Form>
                )}
              </Card.Body>
            </Card>

          </Col>

          {/* Sidebar */}
          <Col lg={4}>
            <Card className="border-0 shadow-sm mb-4">
              <Card.Body>
                <h5 className="fw-bold mb-3">Group Details</h5>

                {group.destination && (
                  <div className="mb-3">
                    <small className="text-muted d-block">Destination</small>
                    <strong>{group.destination}</strong>
                  </div>
                )}

                {group.startDate && group.endDate && (
                  <div className="mb-3">
                    <small className="text-muted d-block">Travel Dates</small>
                    <strong>{group.startDate} - {group.endDate}</strong>
                  </div>
                )}

                <div className="mb-3">
                  <small className="text-muted d-block">Privacy</small>
                  <strong>{group.isPublic ? 'Public' : 'Private'}</strong>
                </div>

                <div className="mb-3">
                  <small className="text-muted d-block">Total Members</small>
                  <strong>{group.members.length}</strong>
                </div>
              </Card.Body>
            </Card>

            <Card className="border-0 shadow-sm">
              <Card.Body>
                <h6 className="fw-bold mb-3">Group Members</h6>
                <div className="d-flex flex-column gap-2">
                  {group.members.map((memberId, index) => (
                    <div key={memberId} className="d-flex align-items-center gap-2">
                      <div
                        className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: '35px', height: '35px', fontSize: '0.85rem' }}
                      >
                        M{index + 1}
                      </div>
                      <div>
                        <div className="fw-bold small">Member {index + 1}</div>
                        {memberId === group.createdBy && (
                          <Badge bg="warning" className="text-dark" style={{ fontSize: '0.65rem' }}>
                            Admin
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default GroupDetail;
