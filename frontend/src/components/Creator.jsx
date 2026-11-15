
import triptiPhoto from "../assets/tripti-photo.jpeg"

function Creator() {
  return (
    <section className="creator" id="creator">
      <div className="creator-layout">

        <div className="creator-photo-column">
          <div className="creator-photo-wrap">
            <img
              src={triptiPhoto}
              alt="Tripti, creator of Kudos"
              className="creator-photo"
            />
          </div>

          <div className="creator-photo-caption">
            <h3>Tripti</h3>
            <p>Creator of Kudos · IGDTUW</p>
          </div>
        </div>

        <div className="creator-content">

          <p className="section-label">
            A LITTLE NOTE FROM THE CREATOR
          </p>

          <h2>
            Made with love,
            <br />
            and a little student ambition.
          </h2>

          <p className="creator-description">
            Hi, I'm Tripti, a second-year CSE-AI student
            at IGDTUW, and the person behind Kudos.

            <br /><br />

            I wanted to create something that I wish every
            student had — a space where academic progress
            feels easier to understand, goals feel a little
            more achievable, and CGPA doesn't have to be
            a constant guessing game.

            <br /><br />

            Kudos is my little attempt at turning that idea
            into something real. It's built with students
            in mind, by someone who is navigating student
            life right alongside them.
          </p>

          <p className="creator-signature">
            Here's to growing, learning and giving ourselves
            a little more credit. ♡
          </p>

        </div>

      </div>
    </section>
  )
}

export default Creator
