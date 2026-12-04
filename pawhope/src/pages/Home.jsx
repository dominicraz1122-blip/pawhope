import { Link } from "react-router-dom";

const STRAY_GALLERY = [
  {
    src: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80",
    alt: "Cute ginger stray cat looking up gently",
    size: "arch-sm",
  },
  {
    src: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80",
    alt: "Friendly rescued golden dog sitting calmly",
    size: "arch-md",
  },
  {
    src: "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&w=800&q=80",
    alt: "Adorable rescued cat resting comfortably",
    size: "arch-lg",
  },
  {
    src: "https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=800&q=80",
    alt: "Sweet rescued puppy sitting outdoors",
    size: "arch-md",
  },
  {
    src: "https://images.unsplash.com/photo-1511382686815-a9a670f0a512?auto=format&fit=crop&w=800&q=80",
    alt: "Cute stray dog waiting for care and shelter",
    size: "arch-sm",
  },
];

function Home() {
  return (
    <div className="home">
      <section className="hero-frame">
        <div className="hero">
          <div className="hero-content">
            <span className="hero-eyebrow">STRAY ANIMAL RESCUE &amp; CARE</span>

            <h1>
              Compassion, <em>not forgotten.</em>
              <br />
              Every stray deserves hope.
            </h1>

            <p>
              PawHope is a web-based fundraising platform that helps
              provide food, medical care, shelter, and rescue support
              for stray cats and dogs.
            </p>

            <div className="hero-buttons">
              <Link to="/donate" className="btn">
                Donate Now
              </Link>

              <Link to="/report" className="btn secondary">
                Report a Stray
              </Link>
            </div>
          </div>

          <div className="hero-gallery" aria-label="Rescued and stray cats and dogs">
            {STRAY_GALLERY.map((item) => (
              <div key={item.src} className={`hero-arch ${item.size}`}>
                <img src={item.src} alt={item.alt} loading="eager" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="features">

        <div className="feature-card">
          <span>💰</span>
          <h2>Donate</h2>
          <p>
            Support stray animals through online donations.
          </p>
        </div>

        <div className="feature-card">
          <span>🐶</span>
          <h2>Report Animals</h2>
          <p>
            Report stray cats and dogs that need help.
          </p>
        </div>

        <div className="feature-card">
          <span>🏠</span>
          <h2>Provide Care</h2>
          <p>
            Donations help provide food, medicine, and shelter.
          </p>
        </div>

      </section>

    </div>
  );
}

export default Home;