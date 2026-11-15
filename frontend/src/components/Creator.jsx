
import triptiPhoto from "../assets/tripti-photo.jpg"

function Creator() {
  return (
    <section className="creator" id="creator">
      <div className="creator-layout">

        <div className="creator-photo-wrap">
          <img
            src={triptiPhoto}
            alt="Tripti, Creator of Kudos"
            className="creator-photo"
          />
          <span className="creator-photo-decoration">♡</span>
        </div>

        <div className="creator-content">

          <p className="section-label">
            THE PERSON BEHIND KUDOS
          </p>

          <h2>
            Made with love,
            <br />
            by a student.
          </h2>

          <p className="creator-description">
            Hi, I'm Tripti, a 2nd Year CSE-AI Student at IGDTUW! I built Kudos with the hope of making
            academic progress feel a little less overwhelming and a lot more understandable.
          </p>

          <p className="creator-signature">
            Made with ♡ for students, by a student.
          </p>

        </div>

      </div>
    </section>
  )
}

export default Creator
