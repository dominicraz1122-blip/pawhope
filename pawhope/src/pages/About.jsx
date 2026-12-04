import { Link } from "react-router-dom";

function About() {
  return (
    <div className="page">
      <div className="page-header">
        <span className="page-eyebrow">WHO WE ARE</span>
        <h1>About PawHope 🐾</h1>
        <p>
          PawHope is a web-based fundraising platform created
          to support stray cats and dogs.
        </p>
      </div>

      <div className="content-card">
        <p>
          The platform allows people to donate money online
          to help provide food, medical care, shelter, and
          rescue services for animals in need.
        </p>

        <h2>Our Goal</h2>

        <p>
          Our goal is to make donating easier and encourage
          people to care for stray animals in their community.
        </p>

        <div className="card-actions">
          <Link to="/donate" className="btn">
            Donate Now
          </Link>
          <Link to="/report" className="btn secondary">
            Report a Stray
          </Link>
        </div>
      </div>
    </div>
  );
}

export default About;