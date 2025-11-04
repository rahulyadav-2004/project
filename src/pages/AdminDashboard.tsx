import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Tab, Tabs, Button, Form, Modal, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { destinationAPI } from '../services/api';

const AdminDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('destinations');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [newDestination, setNewDestination] = useState({
    name: '',
    country: '',
    description: '',
    culture: '',
    history: '',
    attractions: [] as string[],
    lodging: [] as string[],
    dining: [] as string[],
    activities: [] as string[]
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  
  // Temporary input fields for arrays
  const [newAttraction, setNewAttraction] = useState('');
  const [newLodging, setNewLodging] = useState('');
  const [newDining, setNewDining] = useState('');
  const [newActivity, setNewActivity] = useState('');
  
  // Edit destination state
  const [editingDestination, setEditingDestination] = useState<any>(null);
  const [destinations, setDestinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState<{type: 'success' | 'danger', message: string} | null>(null);

  // Auto-dismiss alert after 5 seconds
  useEffect(() => {
    if (alertMessage) {
      const timer = setTimeout(() => {
        setAlertMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [alertMessage]);

  // Load destinations on component mount
  useEffect(() => {
    const loadDestinations = async () => {
      try {
        const response = await destinationAPI.getAll();
        setDestinations(response.data);
      } catch (error) {
        console.error('Error loading destinations:', error);
      }
    };
    
    if (isAuthenticated && user?.role === 'admin') {
      loadDestinations();
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <h4>Access Denied</h4>
          <p>You do not have permission to access the admin dashboard.</p>
          <Button variant="danger" onClick={() => navigate('/')}>
            Go to Home
          </Button>
        </Alert>
      </Container>
    );
  }

  const handleAddDestination = async () => {
    if (!newDestination.name || !newDestination.country || !newDestination.description || 
        !newDestination.culture || !newDestination.history) {
      alert('Please fill in all required fields (Name, Country, Description, Culture, and History)');
      return;
    }

    if (!selectedImage) {
      alert('Please upload an image');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', newDestination.name);
      formData.append('country', newDestination.country);
      formData.append('description', newDestination.description);
      formData.append('culture', newDestination.culture);
      formData.append('history', newDestination.history);
      formData.append('image', selectedImage);
      formData.append('attractions', JSON.stringify(newDestination.attractions));
      formData.append('lodging', JSON.stringify(newDestination.lodging));
      formData.append('dining', JSON.stringify(newDestination.dining));
      formData.append('activities', JSON.stringify(newDestination.activities));

      await destinationAPI.create(formData);

      setShowSuccess(true);
      setShowAddModal(false);
      resetForm();
      
      // Reload destinations
      const response = await destinationAPI.getAll();
      setDestinations(response.data);

      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error: any) {
      console.error('Error creating destination:', error);
      
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        alert('❌ Backend server is not running!\n\nPlease start the backend server:\n\n1. Open a new terminal\n2. Run: cd backend\n3. Run: npm start\n\nThen try again.');
      } else if (error.response?.status === 401) {
        alert('❌ Authentication Error!\n\nYou need to be logged in as an admin to create destinations.\n\nPlease:\n1. Log out if logged in\n2. Log in with admin credentials\n3. Try again');
      } else if (error.response?.status === 403) {
        alert('❌ Access Denied!\n\nYou need admin privileges to create destinations.\n\nPlease contact an administrator for access.');
      } else {
        const errorMsg = error.response?.data?.error || error.message || 'Failed to create destination';
        alert(`❌ Error creating destination:\n\n${errorMsg}`);
      }
    }
  };

  const handleDeleteDestination = async (_id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      try {
        setLoading(true);
        await destinationAPI.delete(_id);
        
        // Remove from local state to update UI immediately
        setDestinations(destinations.filter(dest => dest._id !== _id));
        
        setAlertMessage({ type: 'success', message: `${name} deleted successfully!` });
      } catch (error: any) {
        console.error('Error deleting destination:', error);
        setAlertMessage({ 
          type: 'danger', 
          message: error.response?.data?.error || 'Failed to delete destination' 
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEditDestination = (destination: any) => {
    setEditingDestination(destination);
    // Pre-populate the form with existing data
    setNewDestination({
      name: destination.name,
      country: destination.country,
      description: destination.description,
      culture: destination.culture || '',
      history: destination.history || '',
      attractions: destination.attractions || [],
      lodging: destination.lodging || [],
      dining: destination.dining || [],
      activities: destination.activities || []
    });
    
    // Set image preview if exists
    if (destination.image) {
      setImagePreview(`http://localhost:3000${destination.image}`);
    }
    
    setShowEditModal(true);
  };

  // Helper functions for array management
  const addToArray = (field: keyof typeof newDestination, value: string) => {
    if (value.trim()) {
      setNewDestination(prev => ({
        ...prev,
        [field]: [...(prev[field] as string[]), value.trim()]
      }));
      
      // Clear the temporary input based on field
      if (field === 'attractions') setNewAttraction('');
      if (field === 'lodging') setNewLodging('');
      if (field === 'dining') setNewDining('');
      if (field === 'activities') setNewActivity('');
    }
  };

  const removeFromArray = (field: keyof typeof newDestination, index: number) => {
    setNewDestination(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setNewDestination({
      name: '',
      country: '',
      description: '',
      culture: '',
      history: '',
      attractions: [],
      lodging: [],
      dining: [],
      activities: []
    });
    setSelectedImage(null);
    setImagePreview('');
    setNewAttraction('');
    setNewLodging('');
    setNewDining('');
    setNewActivity('');
  };

  const handleUpdateDestination = async () => {
    if (!editingDestination) return;
    
    if (!newDestination.name || !newDestination.country || !newDestination.description || 
        !newDestination.culture || !newDestination.history) {
      alert('Please fill in all required fields (Name, Country, Description, Culture, and History)');
      return;
    }

    try {
      const updateData = {
        name: newDestination.name,
        country: newDestination.country,
        description: newDestination.description,
        culture: newDestination.culture,
        history: newDestination.history,
        attractions: newDestination.attractions,
        lodging: newDestination.lodging,
        dining: newDestination.dining,
        activities: newDestination.activities
      };

      // If a new image was selected, handle it with form data
      if (selectedImage) {
        const formData = new FormData();
        Object.entries(updateData).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, value);
          }
        });
        formData.append('image', selectedImage);
        
        // Call update with formData - we'll need to update the API to handle this
        await destinationAPI.update(editingDestination._id, updateData as any);
      } else {
        await destinationAPI.update(editingDestination._id, updateData as any);
      }

      setShowSuccess(true);
      setShowEditModal(false);
      setEditingDestination(null);
      resetForm();
      
      // Reload destinations
      const response = await destinationAPI.getAll();
      setDestinations(response.data);

      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error: any) {
      console.error('Error updating destination:', error);
      
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        alert('❌ Backend server is not running!\n\nPlease start the backend server:\n\n1. Open a new terminal\n2. Run: cd backend\n3. Run: npm start\n\nThen try again.');
      } else if (error.response?.status === 401) {
        alert('❌ Authentication Error!\n\nYou need to be logged in as an admin to update destinations.\n\nPlease:\n1. Log out if logged in\n2. Log in with admin credentials\n3. Try again');
      } else if (error.response?.status === 403) {
        alert('❌ Access Denied!\n\nYou need admin privileges to update destinations.\n\nPlease contact an administrator for access.');
      } else {
        const errorMsg = error.response?.data?.error || error.message || 'Failed to update destination';
        alert(`❌ Error updating destination:\n\n${errorMsg}`);
      }
    }
  };

  return (
    <div className="admin-dashboard-page">
      <section className="page-header py-5 bg-dark text-white">
        <Container>
          <h1 className="fw-bold mb-2">Admin Dashboard</h1>
          <p className="mb-0">Manage destinations, itineraries, and user content</p>
        </Container>
      </section>

      <Container className="py-5">
        {showSuccess && (
          <Alert variant="success" dismissible onClose={() => setShowSuccess(false)}>
            Changes saved successfully!
          </Alert>
        )}

        {alertMessage && (
          <Alert variant={alertMessage.type} dismissible onClose={() => setAlertMessage(null)}>
            {alertMessage.message}
          </Alert>
        )}
        
        {/* Debug info - remove in production */}
        <Alert variant="info" className="mb-4">
          <strong>Current User:</strong> {user?.name} ({user?.email}) - Role: {user?.role}
        </Alert>



        {/* Management Tabs */}
        <Card className="border-0 shadow-sm">
          <Card.Body>
            <Tabs
              activeKey={activeTab}
              onSelect={(k) => setActiveTab(k || 'destinations')}
              className="mb-4"
            >
              {/* Destinations Tab */}
              <Tab eventKey="destinations" title="Manage Destinations">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="fw-bold mb-0">Destination Guides</h4>
                  <Button variant="danger" onClick={() => setShowAddModal(true)}>
                    Add New Destination
                  </Button>
                </div>

                <Table responsive hover>
                  <thead className="bg-light">
                    <tr>
                      <th>Name</th>
                      <th>Country</th>
                      <th>Rating</th>
                      <th>Reviews</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {destinations.map(dest => (
                      <tr key={dest._id}>
                        <td className="fw-bold">{dest.name}</td>
                        <td>{dest.country}</td>
                        <td>
                          <span className="text-warning">★</span> {dest.rating || 0}
                        </td>
                        <td>{dest.reviews?.length || 0}</td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="me-2"
                            onClick={() => handleEditDestination(dest)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeleteDestination(dest._id || '', dest.name || '')}
                            disabled={loading}
                          >
                            {loading ? 'Deleting...' : 'Delete'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Tab>

            </Tabs>
          </Card.Body>
        </Card>
      </Container>

      {/* Add Destination Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Add New Destination</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Destination Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Bali"
                    value={newDestination.name}
                    onChange={(e) => setNewDestination({ ...newDestination, name: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Country <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Indonesia"
                    value={newDestination.country}
                    onChange={(e) => setNewDestination({ ...newDestination, country: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe the destination"
                value={newDestination.description}
                onChange={(e) => setNewDestination({ ...newDestination, description: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Culture <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe the local culture and traditions"
                value={newDestination.culture}
                onChange={(e) => setNewDestination({ ...newDestination, culture: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>History <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe the historical background"
                value={newDestination.history}
                onChange={(e) => setNewDestination({ ...newDestination, history: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Attractions</Form.Label>
              <div className="d-flex mb-2">
                <Form.Control
                  type="text"
                  placeholder="Add an attraction"
                  value={newAttraction}
                  onChange={(e) => setNewAttraction(e.target.value)}
                />
                <Button 
                  variant="outline-primary" 
                  className="ms-2"
                  onClick={() => addToArray('attractions', newAttraction)}
                >
                  Add
                </Button>
              </div>
              {newDestination.attractions.length > 0 && (
                <div className="border rounded p-2 bg-light">
                  {newDestination.attractions.map((attraction, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                      <small>{attraction}</small>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => removeFromArray('attractions', index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Lodging Options</Form.Label>
              <div className="d-flex mb-2">
                <Form.Control
                  type="text"
                  placeholder="Add a lodging option"
                  value={newLodging}
                  onChange={(e) => setNewLodging(e.target.value)}
                />
                <Button 
                  variant="outline-primary" 
                  className="ms-2"
                  onClick={() => addToArray('lodging', newLodging)}
                >
                  Add
                </Button>
              </div>
              {newDestination.lodging.length > 0 && (
                <div className="border rounded p-2 bg-light">
                  {newDestination.lodging.map((lodge, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                      <small>{lodge}</small>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => removeFromArray('lodging', index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Dining Options</Form.Label>
              <div className="d-flex mb-2">
                <Form.Control
                  type="text"
                  placeholder="Add a dining option"
                  value={newDining}
                  onChange={(e) => setNewDining(e.target.value)}
                />
                <Button 
                  variant="outline-primary" 
                  className="ms-2"
                  onClick={() => addToArray('dining', newDining)}
                >
                  Add
                </Button>
              </div>
              {newDestination.dining.length > 0 && (
                <div className="border rounded p-2 bg-light">
                  {newDestination.dining.map((restaurant, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                      <small>{restaurant}</small>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => removeFromArray('dining', index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Activities</Form.Label>
              <div className="d-flex mb-2">
                <Form.Control
                  type="text"
                  placeholder="Add an activity"
                  value={newActivity}
                  onChange={(e) => setNewActivity(e.target.value)}
                />
                <Button 
                  variant="outline-primary" 
                  className="ms-2"
                  onClick={() => addToArray('activities', newActivity)}
                >
                  Add
                </Button>
              </div>
              {newDestination.activities.length > 0 && (
                <div className="border rounded p-2 bg-light">
                  {newDestination.activities.map((activity, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                      <small>{activity}</small>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => removeFromArray('activities', index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Destination Image <span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (file) {
                    setSelectedImage(file);
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setImagePreview(reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
              {imagePreview && (
                <div className="mt-2">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }}
                    className="rounded"
                  />
                </div>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => {
            resetForm();
            setShowAddModal(false);
          }}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleAddDestination}>
            Add Destination
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Destination Modal */}
      <Modal show={showEditModal} onHide={() => {
        setShowEditModal(false);
        setEditingDestination(null);
        resetForm();
      }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Destination</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Destination Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Bali"
                    value={newDestination.name}
                    onChange={(e) => setNewDestination({ ...newDestination, name: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Country <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Indonesia"
                    value={newDestination.country}
                    onChange={(e) => setNewDestination({ ...newDestination, country: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe the destination"
                value={newDestination.description}
                onChange={(e) => setNewDestination({ ...newDestination, description: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Culture <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe the local culture and traditions"
                value={newDestination.culture}
                onChange={(e) => setNewDestination({ ...newDestination, culture: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>History <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe the historical background"
                value={newDestination.history}
                onChange={(e) => setNewDestination({ ...newDestination, history: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Attractions</Form.Label>
              <div className="d-flex mb-2">
                <Form.Control
                  type="text"
                  placeholder="Add an attraction"
                  value={newAttraction}
                  onChange={(e) => setNewAttraction(e.target.value)}
                />
                <Button 
                  variant="outline-primary" 
                  className="ms-2"
                  onClick={() => addToArray('attractions', newAttraction)}
                >
                  Add
                </Button>
              </div>
              {newDestination.attractions.length > 0 && (
                <div className="border rounded p-2 bg-light">
                  {newDestination.attractions.map((attraction, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                      <small>{attraction}</small>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => removeFromArray('attractions', index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Lodging Options</Form.Label>
              <div className="d-flex mb-2">
                <Form.Control
                  type="text"
                  placeholder="Add a lodging option"
                  value={newLodging}
                  onChange={(e) => setNewLodging(e.target.value)}
                />
                <Button 
                  variant="outline-primary" 
                  className="ms-2"
                  onClick={() => addToArray('lodging', newLodging)}
                >
                  Add
                </Button>
              </div>
              {newDestination.lodging.length > 0 && (
                <div className="border rounded p-2 bg-light">
                  {newDestination.lodging.map((lodge, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                      <small>{lodge}</small>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => removeFromArray('lodging', index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Dining Options</Form.Label>
              <div className="d-flex mb-2">
                <Form.Control
                  type="text"
                  placeholder="Add a dining option"
                  value={newDining}
                  onChange={(e) => setNewDining(e.target.value)}
                />
                <Button 
                  variant="outline-primary" 
                  className="ms-2"
                  onClick={() => addToArray('dining', newDining)}
                >
                  Add
                </Button>
              </div>
              {newDestination.dining.length > 0 && (
                <div className="border rounded p-2 bg-light">
                  {newDestination.dining.map((restaurant, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                      <small>{restaurant}</small>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => removeFromArray('dining', index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Activities</Form.Label>
              <div className="d-flex mb-2">
                <Form.Control
                  type="text"
                  placeholder="Add an activity"
                  value={newActivity}
                  onChange={(e) => setNewActivity(e.target.value)}
                />
                <Button 
                  variant="outline-primary" 
                  className="ms-2"
                  onClick={() => addToArray('activities', newActivity)}
                >
                  Add
                </Button>
              </div>
              {newDestination.activities.length > 0 && (
                <div className="border rounded p-2 bg-light">
                  {newDestination.activities.map((activity, index) => (
                    <div key={index} className="d-flex justify-content-between align-items-center mb-1">
                      <small>{activity}</small>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => removeFromArray('activities', index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Destination Image</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (file) {
                    setSelectedImage(file);
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setImagePreview(reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
              <small className="text-muted">Leave empty to keep current image</small>
              {imagePreview && (
                <div className="mt-2">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }}
                    className="rounded"
                  />
                </div>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => {
            setShowEditModal(false);
            setEditingDestination(null);
            resetForm();
          }}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleUpdateDestination}>
            Update Destination
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
