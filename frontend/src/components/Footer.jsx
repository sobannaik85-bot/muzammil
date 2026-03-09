import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-section">
            <h3>
              <span className="logo-icon">★</span> YelpClone
            </h3>
            <p>Discover and connect with great local businesses in your area.</p>
          </div>
          <div className="footer-section">
            <h4>Explore</h4>
            <Link to="/search?category=Restaurants">Restaurants</Link>
            <Link to="/search?category=Cafes">Cafes</Link>
            <Link to="/search?category=Shopping">Shopping</Link>
            <Link to="/search?category=Entertainment">Entertainment</Link>
          </div>
          <div className="footer-section">
            <h4>For Business</h4>
            <Link to="/add-business">Add Your Business</Link>
            <Link to="/search">Browse Categories</Link>
          </div>
          <div className="footer-section">
            <h4>About</h4>
            <p>Diploma Final Project</p>
            <p>Built with MERN Stack</p>
            <p>Free & Open Source</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} YelpClone. Diploma Final Year Project.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
