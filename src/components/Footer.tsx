import { Container, Row, Col } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer className="bg-dark text-white mt-5 py-5">
      <Container>
        <Row>
          <Col className="mb-4">
            <h5 className="text-danger mb-3">Traveltrove</h5>
            <p className="text-white">
              Your professional-grade travel planning and exploration platform.
              Discover curated destination guides and create unforgettable adventures.
            </p>
          </Col>
        </Row>
        <hr className="my-4 bg-secondary" />
        <Row>
          <Col className="text-center text-white">
            <p className="mb-0">
              &copy; {new Date().getFullYear()} Traveltrove. All rights reserved.
            </p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
