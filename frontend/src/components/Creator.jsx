import triptiPhoto from '../assets/tripti-photo.jpeg'

export default function Creator() {
  return <section className="landing-section creator" id="creator">
    <div className="creator-photo-column">
      <img src={triptiPhoto} alt="Tripti, creator of Kudos" className="creator-photo" />
      <h3>Tripti</h3>
      <p>Creator of Kudos · IGDTUW</p>
    </div>
    <div className="creator-text">
      <h2>Made with love, and a little student ambition.</h2>
      <p>Hi, I'm Tripti, a second-year CSE-AI student at IGDTUW, and the person behind Kudos.</p>
      <p>I wanted to create something that I wish every student had — a space where academic progress feels easier to understand, goals feel a little more achievable, and CGPA doesn't have to be a constant guessing game.</p>
      <p>Kudos is my little attempt at turning that idea into something real. It's built with students in mind, by someone who is navigating student life right alongside them.</p>
      <p className="creator-sign">Here's to growing, learning and giving ourselves a little more credit. ♡</p>
    </div>
  </section>
}
