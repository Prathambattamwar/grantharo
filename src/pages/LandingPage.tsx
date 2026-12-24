import { useState } from 'react';
import {
  ArrowDown, ArrowRight, BookOpen, Bookmark, Check, ChevronDown,
  CircleHelp, Download, Github, Highlighter, Library,
  MonitorDown, NotebookPen, ShieldCheck, Smartphone, Sparkles,
  TabletSmartphone, X,
} from 'lucide-react';
import './LandingPage.css';

const WINDOWS_ARTIFACT = 'https://github.com/Prathambattamwar/grantharo/actions/runs/51562541696/artifacts/17756859306';
const WINDOWS_RUN = 'https://github.com/Prathambattamwar/grantharo/actions/runs/51562541696';
const ANDROID_RUN = 'https://github.com/Prathambattamwar/grantharo/actions/runs/51562541696';
const REPOSITORY = 'https://github.com/Prathambattamwar/grantharo';

const faqs = [
  {
    question: 'Is GRANTHARO free?',
    answer: 'Yes. GRANTHARO is being built as a free, local-first application. Core reading does not require a subscription, account, or paid API.',
  },
  {
    question: 'Where are my books and notes stored?',
    answer: 'The web preview stores your library in this browser on this device. The desktop and Android builds use their own local app storage. Cloud synchronisation is not yet available, so keep a separate backup of important files.',
  },
  {
    question: 'Which formats can I read today?',
    answer: 'The current build has reader paths for EPUB, PDF, TXT, and HTML-to-text. Other formats listed in the long-term product roadmap are not yet ready for download.',
  },
  {
    question: 'Can I use GRANTHARO without an internet connection?',
    answer: 'The core reader is designed for local use. The web app needs to be opened once in a browser, and online services such as AI or online translation will require connectivity when they are implemented.',
  },
  {
    question: 'Is the Android app available?',
    answer: 'The Android package is being validated. The current CI build has not yet produced a verified APK, so we are not publishing an install link until that check passes.',
  },
];

function Brand() {
  return (
    <a className="gh-brand" href="/" aria-label="GRANTHARO home">
      <img src="/brand/grantharo-mark.svg" alt="" />
      <span>GRANTHARO</span>
    </a>
  );
}

function ReaderIllustration() {
  return (
    <div className="gh-visual-wrap" aria-label="Illustrative preview of the GRANTHARO reading workspace">
      <div className="gh-visual-glow" />
      <div className="gh-app-window">
        <div className="gh-window-top">
          <div className="gh-window-dots"><i /><i /><i /></div>
          <span>GRANTHARO <b>/</b> Reading workspace</span>
          <div className="gh-window-actions"><span /><span /><span /></div>
        </div>
        <div className="gh-window-body">
          <aside className="gh-mini-sidebar">
            <div className="gh-mini-brand"><img src="/brand/grantharo-mark.svg" alt="" /></div>
            <span className="active"><Library size={15} /></span>
            <span><Bookmark size={15} /></span>
            <span><NotebookPen size={15} /></span>
            <span><Sparkles size={15} /></span>
          </aside>
          <div className="gh-mini-content">
            <div className="gh-mini-toolbar">
              <span>MY LIBRARY</span>
              <div><span className="gh-mini-pill">Local library</span><span className="gh-mini-avatar">G</span></div>
            </div>
            <div className="gh-mini-title-row">
              <div><small>YOUR READING SPACE</small><h3>Welcome back.</h3><p>Pick up where your curiosity left off.</p></div>
              <div className="gh-mini-count"><strong>04</strong><small>BOOKS</small></div>
            </div>
            <div className="gh-mini-books">
              <div className="gh-book-card gh-book-one"><div className="gh-cover-orbit" /><small>THE ART OF</small><strong>NOTICING</strong><i>FIELD NOTES · VOL. 01</i></div>
              <div className="gh-book-card gh-book-two"><small>THE</small><strong>QUIET<br />MIND</strong><i>ESSAYS ON ATTENTION</i></div>
              <div className="gh-book-card gh-book-three"><div className="gh-cover-lines" /><small>NOTES ON</small><strong>THINKING</strong><i>A STUDY JOURNAL</i></div>
            </div>
            <div className="gh-mini-reading">
              <div className="gh-reading-icon"><BookOpen size={17} /></div>
              <div className="gh-reading-copy"><strong>Continue reading</strong><span>The Art of Noticing · 38% complete</span><div className="gh-progress"><i /></div></div>
              <span className="gh-reading-arrow"><ArrowRight size={16} /></span>
            </div>
          </div>
        </div>
        <div className="gh-window-foot"><span><i /> Your files stay on this device</span><span>Illustrative interface preview</span></div>
      </div>
      <div className="gh-float-note"><Highlighter size={16} /><span><b>Keep the thought.</b><small>Highlights & notes</small></span><Check size={15} /></div>
      <div className="gh-float-page"><BookOpen size={16} /><span>Read at your pace</span></div>
    </div>
  );
}

function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="gh-site">
      <header className="gh-header">
        <div className="gh-header-inner">
          <Brand />
          <nav className={mobileMenuOpen ? 'gh-nav is-open' : 'gh-nav'} aria-label="Main navigation">
            <a href="#features" onClick={closeMenu}>Features</a>
            <a href="#platforms" onClick={closeMenu}>Platforms</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#faq" onClick={closeMenu}>FAQ</a>
            <a className="gh-mobile-reader" href="/app" onClick={closeMenu}>Open web reader <ArrowRight size={15} /></a>
          </nav>
          <div className="gh-header-actions">
            <a className="gh-github-link" href={REPOSITORY} target="_blank" rel="noreferrer" aria-label="GRANTHARO on GitHub"><Github size={18} /></a>
            <a className="gh-button gh-button-dark gh-header-cta" href="#platforms">Get GRANTHARO <ArrowRight size={16} /></a>
            <button className="gh-menu-button" type="button" onClick={() => setMobileMenuOpen(v => !v)} aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}>
              {mobileMenuOpen ? <X size={21} /> : <span className="gh-menu-lines"><i /><i /></span>}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="gh-hero">
          <div className="gh-hero-inner">
            <div className="gh-hero-copy">
              <div className="gh-eyebrow"><span className="gh-eyebrow-dot" /> A calmer way to read and think</div>
              <h1>Your books.<br /><em>Your thoughts.</em><br />All in one place.</h1>
              <p className="gh-hero-description">A thoughtful reading space for the books you keep, the ideas you underline, and the notes you return to. Built to keep your reading yours.</p>
              <div className="gh-hero-buttons">
                <a href="#platforms" className="gh-button gh-button-dark">Get the app <ArrowDown size={16} /></a>
                <a href="/app" className="gh-button gh-button-light">Open web reader <ArrowRight size={16} /></a>
              </div>
              <div className="gh-hero-points">
                <span><Check size={14} /> Local-first</span>
                <span><Check size={14} /> No account required</span>
                <span><Check size={14} /> Free to use</span>
              </div>
            </div>
            <ReaderIllustration />
          </div>
          <div className="gh-platform-ribbon">
            <span>ONE READING SPACE</span>
            <div><MonitorDown size={16} /> Windows</div>
            <i />
            <div><Smartphone size={16} /> Android</div>
            <i />
            <div><TabletSmartphone size={16} /> Web</div>
            <span className="gh-ribbon-note">Choose where you read.</span>
          </div>
        </section>

        <section className="gh-intro-section" id="about">
          <div className="gh-section-kicker">MADE FOR THE WAY YOU READ</div>
          <div className="gh-intro-grid">
            <h2>Not just a place<br />to open a book.</h2>
            <div><p>GRANTHARO brings your reading and your thinking closer together. Keep a personal library, settle into a comfortable page, and hold on to the passages worth remembering.</p><p className="gh-muted-copy">A personal space, without the noise of another social feed or the pressure to read faster.</p></div>
          </div>
        </section>

        <section className="gh-feature-section" id="features">
          <div className="gh-section-heading">
            <div><div className="gh-section-kicker">THE READING EXPERIENCE</div><h2>Room for every kind<br />of curious mind.</h2></div>
            <p>Useful tools when you need them. Quiet pages when you don't.</p>
          </div>

          <div className="gh-feature-grid">
            <article className="gh-feature-card gh-feature-library">
              <div className="gh-feature-copy"><span className="gh-feature-index">01 / YOUR COLLECTION</span><h3>A library that feels like yours.</h3><p>Bring your own reading files together. Find a title, sort your collection, and keep your books close on this device.</p><a href="/app" className="gh-text-link">Explore the web reader <ArrowRight size={15} /></a></div>
              <div className="gh-library-tiles" aria-hidden="true"><div className="gh-tile-book tile-a"><span>FIELD<br />GUIDE</span></div><div className="gh-tile-book tile-b"><span>THE<br />SLOW<br />STUDY</span></div><div className="gh-tile-book tile-c"><span>IDEAS<br />IN<br />MOTION</span></div><div className="gh-tile-book tile-d"><span>NOTES<br />FOR<br />LATER</span></div></div>
            </article>

            <article className="gh-feature-card gh-feature-reader">
              <div className="gh-feature-copy"><span className="gh-feature-index">02 / THE READER</span><h3>Make the page your own.</h3><p>Read supported books in a focused space. Adjust the type size and shift the mood between light, dark, and warm paper.</p></div>
              <div className="gh-reader-sample" aria-hidden="true"><div className="gh-sample-top"><span>CHAPTER 04</span><span>THE QUIET PRACTICE</span></div><h4>The art of paying attention</h4><p>To notice something is to give it a little of your time. A page, a passing thought, the shape of a sentence — each asks only that we slow down.</p><p className="gh-sample-mark">The smallest details often become the most meaningful ones.</p><div className="gh-sample-bottom"><span>38%</span><i><b /></i><span>CONTINUE</span></div></div>
            </article>

            <article className="gh-feature-card gh-feature-notes">
              <div className="gh-feature-copy"><span className="gh-feature-index">03 / NOTES THAT STAY</span><h3>Keep the passages that stay with you.</h3><p>Mark a passage, add your thought, and return to the places that made you pause.</p></div>
              <div className="gh-note-sample" aria-hidden="true"><div className="gh-note-swatch"><Highlighter size={16} /><span>HIGHLIGHT</span><b>Concept</b></div><div className="gh-note-quote">“The important thing is not to stop questioning.”</div><div className="gh-note-line" /><div className="gh-note-meta"><NotebookPen size={15} /><span>Personal note</span><small>Saved locally</small></div></div>
            </article>

            <article className="gh-feature-card gh-feature-local">
              <div className="gh-feature-copy"><span className="gh-feature-index">04 / YOUR DATA, YOURS</span><h3>Your reading belongs to you.</h3><p>Start without signing up. Your library and notes are designed to stay on your device, with backup and sync options developed separately.</p></div>
              <div className="gh-local-art" aria-hidden="true"><div className="gh-local-ring ring-one" /><div className="gh-local-ring ring-two" /><div className="gh-local-lock"><ShieldCheck size={33} /><span>LOCAL BY DEFAULT</span></div><span className="gh-local-caption">No mandatory account</span></div>
            </article>
          </div>
        </section>

        <section className="gh-platform-section" id="platforms">
          <div className="gh-platform-heading">
            <div><div className="gh-section-kicker">CHOOSE YOUR PLATFORM</div><h2>Take your reading<br />where you are.</h2></div>
            <p>Start in the browser, or install the desktop app. Mobile is coming as the Android build completes verification.</p>
          </div>
          <div className="gh-download-grid">
            <article className="gh-download-card gh-download-featured">
              <div className="gh-download-icon"><MonitorDown size={22} /></div>
              <div className="gh-download-status"><span className="gh-status-dot is-ready" /> PREVIEW BUILD AVAILABLE</div>
              <h3>Windows</h3>
              <p>Install GRANTHARO on your Windows PC. The current preview package contains the x64 setup installer.</p>
              <a className="gh-button gh-button-dark gh-download-button" href={WINDOWS_ARTIFACT} target="_blank" rel="noreferrer"><Download size={16} /> Download Windows preview <ArrowRight size={15} /></a>
              <div className="gh-download-foot"><span>ZIP · installer inside</span><a href={WINDOWS_RUN} target="_blank" rel="noreferrer">Build details <ArrowRight size={12} /></a></div>
            </article>

            <article className="gh-download-card">
              <div className="gh-download-icon"><Smartphone size={22} /></div>
              <div className="gh-download-status"><span className="gh-status-dot is-progress" /> IN DEVELOPMENT</div>
              <h3>Android</h3>
              <p>The Android app is being tested against the current SDK and dependencies. The APK is not published yet.</p>
              <a className="gh-button gh-button-outline gh-download-button" href={ANDROID_RUN} target="_blank" rel="noreferrer">Follow Android build <ArrowRight size={15} /></a>
              <div className="gh-download-foot"><span>APK · not published</span><span>Coming next</span></div>
            </article>

            <article className="gh-download-card">
              <div className="gh-download-icon"><BookOpen size={22} /></div>
              <div className="gh-download-status"><span className="gh-status-dot is-ready" /> OPEN IN YOUR BROWSER</div>
              <h3>Web reader</h3>
              <p>Try the browser version without installing anything. Imported files stay in this browser's local storage.</p>
              <a className="gh-button gh-button-outline gh-download-button" href="/app">Open GRANTHARO Web <ArrowRight size={15} /></a>
              <div className="gh-download-foot"><span>Browser app</span><span>No sign-in</span></div>
            </article>
          </div>
          <p className="gh-release-note"><CircleHelp size={14} /> Windows preview is an unsigned early build. Windows SmartScreen may show a warning. Only install software you trust.</p>
        </section>

        <section className="gh-quiet-section">
          <div className="gh-quiet-mark"><BookOpen size={24} /></div>
          <div className="gh-section-kicker">A WORK IN PROGRESS, BUILT IN THE OPEN</div>
          <h2>Good reading takes time.<br /><em>So does building the right tools.</em></h2>
          <p>GRANTHARO is growing one tested feature at a time. Follow the project, see what is ready, and help shape what comes next.</p>
          <a href={REPOSITORY} target="_blank" rel="noreferrer" className="gh-button gh-button-dark">Explore the project on GitHub <Github size={16} /></a>
        </section>

        <section className="gh-faq-section" id="faq">
          <div className="gh-faq-heading"><div className="gh-section-kicker">GOOD TO KNOW</div><h2>A few things<br />you might wonder.</h2></div>
          <div className="gh-faq-list">
            {faqs.map((faq, index) => (
              <article className={openFaq === index ? 'gh-faq-item is-open' : 'gh-faq-item'} key={faq.question}>
                <button type="button" onClick={() => setOpenFaq(openFaq === index ? null : index)} aria-expanded={openFaq === index}>
                  <span>{faq.question}</span><ChevronDown size={18} />
                </button>
                {openFaq === index && <p>{faq.answer}</p>}
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="gh-footer">
        <div className="gh-footer-main"><div><Brand /><p>Read deeply. Keep what matters.</p></div><div className="gh-footer-links"><a href="#features">Features</a><a href="#platforms">Downloads</a><a href="/app">Web reader</a><a href={REPOSITORY} target="_blank" rel="noreferrer">GitHub</a></div></div>
        <div className="gh-footer-bottom"><span>© 2026 GRANTHARO. An independent reading project.</span><span>Made for the love of reading.</span></div>
      </footer>
    </div>
  );
}

export default LandingPage;
