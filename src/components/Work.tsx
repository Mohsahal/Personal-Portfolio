import { useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import "./styles/Work.css";
import WorkImage from "./WorkImage";
import { projects, processTimeline, Project } from "../data/projects";
import { smoother } from "./Navbar";
import {
  MdArrowBack,
  MdArrowForward,
  MdArrowOutward,
  MdClose,
  MdGridView,
  MdViewCarousel,
  MdLock,
  MdCheckCircleOutline,
} from "react-icons/md";
import { FaGithub } from "react-icons/fa6";

const getDomain = (url?: string) => {
  if (!url) return "live-demo.onrender.com";
  try {
    return url.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  } catch {
    return "live-demo.onrender.com";
  }
};

const getSpanClass = (colSpan: string) => {
  if (colSpan.includes("col-span-4")) return "bento-span-4";
  return "bento-span-6";
};

const Work = () => {
  const [viewMode, setViewMode] = useState<"grid" | "carousel">("grid");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    };

    if (selectedProject) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
      try {
        smoother?.paused(true);
      } catch {
        // smoother may not be initialized on smaller screens
      }
    } else {
      document.body.style.overflow = "";
      try {
        smoother?.paused(false);
      } catch {
        // smoother may not be initialized
      }
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      try {
        smoother?.paused(false);
      } catch {
        // ignore
      }
    };
  }, [selectedProject]);

  const goToSlide = useCallback(
    (index: number) => {
      if (isAnimating) return;
      setIsAnimating(true);
      setCurrentIndex(index);
      setTimeout(() => setIsAnimating(false), 500);
    },
    [isAnimating]
  );

  const goToPrev = useCallback(() => {
    const newIndex =
      currentIndex === 0 ? projects.length - 1 : currentIndex - 1;
    goToSlide(newIndex);
  }, [currentIndex, goToSlide]);

  const goToNext = useCallback(() => {
    const newIndex =
      currentIndex === projects.length - 1 ? 0 : currentIndex + 1;
    goToSlide(newIndex);
  }, [currentIndex, goToSlide]);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) {
      goToNext();
    } else if (distance < -minSwipeDistance) {
      goToPrev();
    }
  };

  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <div className="work-header">
          <div>
            <h2>
              My <span>Work</span>
            </h2>
            <p className="work-subtitle">
              Production platforms, live interactive demos, and full-stack case
              studies engineered for speed and scale.
            </p>
          </div>

          <div className="work-view-toggle" role="tablist" aria-label="Work layout view">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "grid"}
              className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              data-cursor="disable"
            >
              <MdGridView />
              <span>All Works ({projects.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "carousel"}
              className={`view-toggle-btn ${viewMode === "carousel" ? "active" : ""}`}
              onClick={() => setViewMode("carousel")}
              data-cursor="disable"
            >
              <MdViewCarousel />
              <span>Carousel</span>
            </button>
          </div>
        </div>

        {viewMode === "grid" ? (
          <div className="bento-grid">
            {projects.map((project, index) => (
              <article
                key={project.id}
                className={`bento-card ${getSpanClass(project.colSpan)}`}
              >
                <div
                  className="bento-media"
                  onClick={() => setSelectedProject(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  aria-label={`Open case study for ${project.title}`}
                  data-cursor="disable"
                >
                  <div className="browser-mockup-header bento-browser-bar">
                    <div className="browser-dots">
                      <span className="dot dot-red"></span>
                      <span className="dot dot-yellow"></span>
                      <span className="dot dot-green"></span>
                    </div>
                    <div className="browser-url-bar">
                      <MdLock className="lock-icon" />
                      <span className="url-text">
                        {getDomain(project.liveDemoUrl)}
                      </span>
                    </div>
                    <span className="bento-metric-pill">
                      {project.metricHighlight}
                    </span>
                  </div>

                  <div className="bento-image-frame">
                    <img
                      src={project.image}
                      alt={project.alt || project.title}
                      loading="lazy"
                    />
                    <div className="bento-image-overlay" />
                    <span className="bento-index-badge">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                </div>

                <div className="bento-body">
                  <div className="bento-meta-row">
                    <span className="bento-category">{project.category}</span>
                    <span className="bento-stack-badge">{project.stack}</span>
                  </div>

                  <h3 className="bento-title">{project.title}</h3>
                  <p className="bento-tech-subtitle">{project.techSubtitle}</p>
                  <p className="bento-description">{project.shortDescription}</p>

                  <div className="bento-tags">
                    {project.tags.map((tag) => (
                      <span key={tag} className="bento-tag">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="bento-actions">
                    <button
                      type="button"
                      className="project-btn project-btn-case"
                      onClick={() => setSelectedProject(project)}
                      data-cursor="disable"
                    >
                      <span>{project.actionLabel}</span>
                      <MdArrowOutward />
                    </button>

                    <div className="bento-icon-links">
                      {project.liveDemoUrl && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-btn project-btn-live"
                          data-cursor="disable"
                        >
                          <span>Live Demo</span>
                          <MdArrowOutward />
                        </a>
                      )}
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-btn-icon"
                          aria-label={`${project.title} GitHub repository`}
                          title="GitHub Code"
                          data-cursor="disable"
                        >
                          <FaGithub />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="carousel-wrapper">
            <button
              className="carousel-arrow carousel-arrow-left"
              onClick={goToPrev}
              aria-label="Previous project"
              data-cursor="disable"
            >
              <MdArrowBack />
            </button>
            <button
              className="carousel-arrow carousel-arrow-right"
              onClick={goToNext}
              aria-label="Next project"
              data-cursor="disable"
            >
              <MdArrowForward />
            </button>

            <div
              className="carousel-track-container"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <div
                className="carousel-track"
                style={{
                  transform: `translateX(-${currentIndex * 100}%)`,
                }}
              >
                {projects.map((project, index) => (
                  <div className="carousel-slide" key={project.id}>
                    <div className="carousel-content">
                      <div className="carousel-info">
                        <div className="carousel-number">
                          <h3>{String(index + 1).padStart(2, "0")}</h3>
                        </div>
                        <div className="carousel-details">
                          <div className="carousel-top-badges">
                            <p className="carousel-category">
                              {project.category}
                            </p>
                            <span className="bento-metric-pill">
                              {project.metricHighlight}
                            </span>
                          </div>
                          <h4>{project.title}</h4>
                          <p className="bento-tech-subtitle">
                            {project.techSubtitle}
                          </p>
                          <p className="carousel-short-desc">
                            {project.shortDescription}
                          </p>
                          <div className="carousel-tools">
                            <span className="tools-label">
                              Stack &amp; Capabilities
                            </span>
                            <p>{project.technologies.join(" • ")}</p>
                          </div>
                          <div className="carousel-actions">
                            <button
                              type="button"
                              className="project-btn project-btn-case"
                              onClick={() => setSelectedProject(project)}
                              data-cursor="disable"
                            >
                              <span>{project.actionLabel}</span>
                              <MdArrowOutward />
                            </button>
                            {project.liveDemoUrl && (
                              <a
                                href={project.liveDemoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="project-btn project-btn-live"
                                data-cursor="disable"
                              >
                                <span>Live Demo</span>
                                <MdArrowOutward />
                              </a>
                            )}
                            {project.github && (
                              <a
                                href={project.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="project-btn project-btn-github"
                                data-cursor="disable"
                              >
                                <FaGithub />
                                <span>GitHub</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="carousel-image-wrapper">
                        <WorkImage
                          image={project.image}
                          alt={project.alt || project.title}
                          link={project.liveDemoUrl}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="carousel-dots">
              {projects.map((project, index) => (
                <button
                  key={project.id}
                  className={`carousel-dot ${
                    index === currentIndex ? "carousel-dot-active" : ""
                  }`}
                  onClick={() => goToSlide(index)}
                  aria-label={`Go to ${project.title}`}
                  data-cursor="disable"
                />
              ))}
            </div>
          </div>
        )}

        {/* Delivery Process Timeline */}
        <div className="process-section">
          <div className="process-header">
            <span className="process-eyebrow">ENGINEERING WORKFLOW</span>
            <h3>
              How I <span>Deliver</span>
            </h3>
          </div>

          <div className="process-grid">
            {processTimeline.map((item) => (
              <div key={item.step} className="process-card">
                <div className="process-step-row">
                  <span className="process-step-num">{item.step}</span>
                  <span className="process-step-line" />
                </div>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Case Study Modal via Portal to escape ScrollSmoother transform */}
      {selectedProject &&
        createPortal(
          <div
            className="case-modal-backdrop"
            onClick={() => setSelectedProject(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-modal-title"
          >
            <div
              className="case-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="case-modal-header">
                <div>
                  <div className="case-modal-badges">
                    <span className="bento-category">
                      {selectedProject.category}
                    </span>
                    <span className="bento-metric-pill">
                      {selectedProject.metricHighlight}
                    </span>
                  </div>
                  <h3 id="case-modal-title">{selectedProject.title}</h3>
                  <p className="bento-tech-subtitle">
                    {selectedProject.techSubtitle}
                  </p>
                </div>

                <button
                  type="button"
                  className="case-modal-close"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close case study"
                >
                  <MdClose />
                </button>
              </div>

              <div className="case-modal-scroll">
                <div className="case-modal-hero">
                  <img
                    src={selectedProject.image}
                    alt={selectedProject.alt || selectedProject.title}
                  />
                </div>

                <div className="case-meta-grid">
                  <div className="case-meta-item">
                    <span>Client</span>
                    <strong>{selectedProject.client}</strong>
                  </div>
                  <div className="case-meta-item">
                    <span>Timeline</span>
                    <strong>{selectedProject.duration}</strong>
                  </div>
                  <div className="case-meta-item">
                    <span>Year</span>
                    <strong>{selectedProject.year}</strong>
                  </div>
                  <div className="case-meta-item">
                    <span>Primary Stack</span>
                    <strong>{selectedProject.stack}</strong>
                  </div>
                </div>

                <div className="case-results-grid">
                  {selectedProject.results.map((res) => (
                    <div key={res.label} className="case-result-card">
                      <strong>{res.metric}</strong>
                      <span>{res.label}</span>
                    </div>
                  ))}
                </div>

                <div className="case-section-block">
                  <h4>Overview</h4>
                  <p>{selectedProject.overview}</p>
                </div>

                <div className="case-two-col">
                  <div className="case-section-block case-card-box">
                    <h4>The Challenge</h4>
                    <p>{selectedProject.challenge}</p>
                  </div>
                  <div className="case-section-block case-card-box">
                    <h4>The Solution</h4>
                    <p>{selectedProject.solution}</p>
                  </div>
                </div>

                <div className="case-section-block">
                  <h4>Architecture Highlights</h4>
                  <ul className="case-arch-list">
                    {selectedProject.architecture.map((point) => (
                      <li key={point}>
                        <MdCheckCircleOutline className="case-arch-icon" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="case-section-block">
                  <h4>Technologies Used</h4>
                  <div className="bento-tags">
                    {selectedProject.technologies.map((tech) => (
                      <span key={tech} className="bento-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="case-modal-footer">
                {selectedProject.liveDemoUrl && (
                  <a
                    href={selectedProject.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-btn project-btn-live"
                  >
                    <span>Launch Live Demo</span>
                    <MdArrowOutward />
                  </a>
                )}
                {selectedProject.github && (
                  <a
                    href={selectedProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-btn project-btn-github"
                  >
                    <FaGithub />
                    <span>View GitHub Code</span>
                  </a>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default Work;
