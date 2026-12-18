import { useScene } from '../../context/SceneContext';
import { useGalleryProjects, useStudioContent, useAwards } from '../../hooks/useSanityData';
import '../../styles/ScreenReaderOverlay.scss';

/**
 * ScreenReaderOverlay — A7 Accessibility
 * 
 * Invisible HTML layer providing screen reader access to 3D canvas content.
 * Contains buttons/links matching interactive 3D elements (doors, rooms).
 * Visually hidden via .sr-only but fully accessible to assistive tech.
 */
const ScreenReaderOverlay = () => {
    const { hasEntered, isInRoom, currentRoom, teleportTo, requestExit } = useScene();
    
    // Pobieranie danych do wygenerowania niewidocznego HTML-a dla SEO / robotów
    const projects = useGalleryProjects();
    const studio = useStudioContent();
    const awards = useAwards();

    return (
        <div className="sr-overlay" role="complementary" aria-label="Accessible navigation for 3D portfolio">
            {/* Skip to content link */}
            <a href="#sr-main-nav" className="sr-only sr-focusable">
                Skip to accessible navigation
            </a>

            {/* Main accessible navigation */}
            <nav id="sr-main-nav" className="sr-only" aria-label="Portfolio rooms">
                <h1>Karan Kishan Ankade — Cybersecurity Portfolio</h1>
                <h2>Portfolio Navigation</h2>

                {!hasEntered && (
                    <p>Welcome to Karan Kishan Ankade’s interactive cybersecurity portfolio. Click or press Enter on the doors to enter.</p>
                )}

                {hasEntered && !isInRoom && (
                    <>
                        <p>You are in the corridor. Choose a room to explore:</p>
                        <ul>
                            <li>
                                <button onClick={() => teleportTo('about')} type="button">
                                    About — My story, skills, and journey
                                </button>
                            </li>
                            <li>
                                <button onClick={() => teleportTo('gallery')} type="button">
                                    The Gallery — My projects and work
                                </button>
                            </li>
                            <li>
                                <button onClick={() => teleportTo('contact')} type="button">
                                    Contact — Get in touch with me
                                </button>
                            </li>
                            <li>
                                <button onClick={() => teleportTo('studio')} type="button">
                                    The Studio — Technologies and experience
                                </button>
                            </li>
                        </ul>
                    </>
                )}

                {hasEntered && isInRoom && (
                    <>
                        <p>
                            You are in the {currentRoom === 'about' ? 'About' :
                                currentRoom === 'gallery' ? 'Gallery' :
                                    currentRoom === 'contact' ? 'Contact' :
                                        currentRoom === 'studio' ? 'Studio' : currentRoom} room.
                        </p>
                        <button onClick={requestExit} type="button">
                            Go back to corridor
                        </button>

                        {/* Room-specific content descriptions */}
                        {currentRoom === 'about' && (
                            <div aria-label="About room content">
                                <h3>About Karan Kishan Ankade</h3>
                                <p>Entry-level Cybersecurity professional and 2026 Computer Engineering graduate (Honours in Cyber Security, Savitribai Phule Pune University, CGPA 6.97/10 First Class). This room showcases certifications, training, education, experience, and interactive skill balloons.</p>

                                <section>
                                    <h4>Certifications, Achievements &amp; Training</h4>
                                    {awards ? (
                                        <ul>
                                            {awards.sotd?.items?.map((a, i) => (
                                                <li key={`cert-${i}`}>{a.label} - {a.date}</li>
                                            ))}
                                            {awards.sotm?.items?.map((a, i) => (
                                                <li key={`train-${i}`}>{a.label} - {a.date}</li>
                                            ))}
                                            {awards.other?.items?.map((a, i) => (
                                                <li key={`other-${i}`}>{a.label} - {a.date}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <ul>
                                            <li>Winner – 1st Place, SevenMentor Cybersecurity Hackathon (18 Nov 2026)</li>
                                            <li>Certified Ethical Hacker (CEH) – SevenMentor Pvt. Ltd. (Nov 2026)</li>
                                            <li>Web Application Penetration Testing (WAPT) – Training / In Progress</li>
                                            <li>Linux Administration Training – SevenMentor Pvt. Ltd. (Aug 2026)</li>
                                            <li>CCNA Training – SevenMentor Pvt. Ltd. (Apr 2026)</li>
                                            <li>Python 3.4.3 – Spoken Tutorial Project, IIT Bombay (Oct 2023)</li>
                                        </ul>
                                    )}
                                </section>
                            </div>
                        )}
                        {currentRoom === 'gallery' && (
                            <div aria-label="Gallery room content">
                                <h3>Cybersecurity &amp; Technical Projects</h3>
                                <p>Browse Karan Kishan Ankade’s projects displayed on paper cards: Email Header Analyzer (Python), IP Navigator (MERN Stack), Linux Web Book, and Cisco Routing Labs.</p>

                                {projects && projects.length > 0 && (
                                    <ul>
                                        {projects.map((p, i) => (
                                            <li key={i}>
                                                <h4>{p.title}</h4>
                                                <p>{p.description}</p>
                                                {p.url && <a href={p.url}>Visit {p.title}</a>}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                        {currentRoom === 'contact' && (
                            <div aria-label="Contact room content">
                                <h3>Contact Karan Kishan Ankade</h3>
                                <p>Based in Pune, Maharashtra, India. Reach out via email at karanankade12@gmail.com or phone at +91-7821002613.</p>
                            </div>
                        )}
                        {currentRoom === 'studio' && (
                            <div aria-label="Studio room content">
                                <h3>The Studio — Practical Training, Experience &amp; Toolkit</h3>
                                <p>Explore practical training at SevenMentor Pvt. Ltd. (Dec 2025 – Sep 2026), MERN Stack Developer Internship at TechGeekConnect Technologies LLP (Jan 2025 – Mar 2025), and cybersecurity/networking tools on rotating 3D monitors.</p>

                                {studio && studio.length > 0 && (
                                    <ul>
                                        {studio.map((s, i) => (
                                            <li key={i}>
                                                <h4>{s.title} ({s.platform})</h4>
                                                <p>{s.description}</p>
                                                {s.url && <a href={s.url}>View content</a>}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}

                        {/* Quick navigation to other rooms */}
                        <h3>Quick Navigation</h3>
                        <ul>
                            {currentRoom !== 'about' && (
                                <li><button onClick={() => teleportTo('about')} type="button">Go to About</button></li>
                            )}
                            {currentRoom !== 'gallery' && (
                                <li><button onClick={() => teleportTo('gallery')} type="button">Go to Gallery</button></li>
                            )}
                            {currentRoom !== 'contact' && (
                                <li><button onClick={() => teleportTo('contact')} type="button">Go to Contact</button></li>
                            )}
                            {currentRoom !== 'studio' && (
                                <li><button onClick={() => teleportTo('studio')} type="button">Go to Studio</button></li>
                            )}
                        </ul>
                    </>
                )}
            </nav>

            {/* Live region for state changes */}
            <div aria-live="polite" aria-atomic="true" className="sr-only">
                {isInRoom && `Entered ${currentRoom} room`}
            </div>
        </div>
    );
};

export default ScreenReaderOverlay;
