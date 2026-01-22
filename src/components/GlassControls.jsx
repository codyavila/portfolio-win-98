import { useState } from 'react'

const SettingsIcon = ({ isOpen }) => (
  <svg 
    className={`settings-icon ${isOpen ? 'open' : ''}`}
    width="18" 
    height="18" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5"
  >
    <circle cx="12" cy="12" r="3"/>
    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
  </svg>
)

const GithubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
  </svg>
)

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
)

function GlassControls({ settings, onSettingsChange }) {
  const [isOpen, setIsOpen] = useState(false)

  const toggleSetting = (key) => {
    onSettingsChange?.({ ...settings, [key]: !settings[key] })
  }

  return (
    <>
      {/* Settings button - bottom right */}
      <button 
        className={`ctrl-btn ctrl-settings ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Display settings"
      >
        <SettingsIcon isOpen={isOpen} />
      </button>

      {/* Settings panel */}
      <div className={`ctrl-panel ${isOpen ? 'open' : ''}`}>
        <div className="ctrl-panel-inner">
          <label className="ctrl-option">
            <span>High Contrast</span>
            <input 
              type="checkbox" 
              checked={settings.highContrast} 
              onChange={() => toggleSetting('highContrast')}
            />
            <span className="ctrl-toggle" />
          </label>

          <label className="ctrl-option">
            <span>CRT Effects</span>
            <input 
              type="checkbox" 
              checked={settings.crtEffects} 
              onChange={() => toggleSetting('crtEffects')}
            />
            <span className="ctrl-toggle" />
          </label>

          <label className="ctrl-option">
            <span>Fullscreen</span>
            <input 
              type="checkbox" 
              checked={settings.fullscreen} 
              onChange={() => toggleSetting('fullscreen')}
            />
            <span className="ctrl-toggle" />
          </label>
        </div>
      </div>

      {/* Social - bottom left */}
      <div className="ctrl-social">
        <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <GithubIcon />
        </a>
        <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <LinkedInIcon />
        </a>
      </div>
    </>
  )
}

export default GlassControls
