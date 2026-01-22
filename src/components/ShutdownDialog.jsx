import { useState, useEffect, useRef } from 'react'

function ShutdownDialog({ onClose, onRestart, onShutdown }) {
  const [selectedOption, setSelectedOption] = useState('restart')
  const dialogRef = useRef(null)

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'Enter') {
        handleOk()
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedOption(prev => prev === 'restart' ? 'shutdown' : 'restart')
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })

  const handleOk = () => {
    if (selectedOption === 'restart') {
      onRestart()
    } else {
      onShutdown()
    }
    onClose()
  }

  return (
    <div className="shutdown-dialog-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      {/* Authentic Win95 window structure */}
      <div className="win98-window shutdown-dialog" ref={dialogRef}>
        <div className="win98-window-outer">
          <div className="win98-window-inner">
            {/* Title bar - matches win98-title-bar exactly */}
            <div className="win98-title-bar active">
              <div className="win98-title-icon">
                <ComputerIconSmall />
              </div>
              <div className="win98-title-text">Shut Down CodyOS</div>
              <div className="win98-title-controls">
                <button 
                  className="win98-title-btn win98-btn-close"
                  type="button"
                  title="Close"
                  onClick={onClose}
                />
              </div>
            </div>

            {/* Dialog body */}
            <div className="shutdown-dialog-body">
              {/* Icon and question row */}
              <div className="shutdown-dialog-header">
                <div className="shutdown-dialog-icon">
                  <ComputerIcon />
                </div>
                <div className="shutdown-dialog-question">
                  What do you want the computer to do?
                </div>
              </div>

              {/* Dropdown-style selector (authentic Win95 look) */}
              <div className="shutdown-select-container">
                <select 
                  className="shutdown-select"
                  value={selectedOption}
                  onChange={(e) => setSelectedOption(e.target.value)}
                >
                  <option value="shutdown">Shut down</option>
                  <option value="restart">Restart</option>
                </select>
              </div>

              {/* Buttons row */}
              <div className="shutdown-dialog-buttons">
                <button className="win95-button shutdown-btn-default" onClick={handleOk}>
                  OK
                </button>
                <button className="win95-button" onClick={onClose}>
                  Cancel
                </button>
                <button className="win95-button" onClick={onClose}>
                  Help
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Small icon for title bar (16x16)
function ComputerIconSmall() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" style={{ imageRendering: 'pixelated' }}>
      <rect x="2" y="1" width="12" height="9" fill="#c0c0c0" />
      <rect x="3" y="2" width="10" height="7" fill="#000080" />
      {/* CodyOS mini flag */}
      <rect x="5" y="3" width="2" height="2" fill="#ff0000" />
      <rect x="8" y="3" width="2" height="2" fill="#00bb00" />
      <rect x="5" y="6" width="2" height="2" fill="#0066ff" />
      <rect x="8" y="6" width="2" height="2" fill="#ffcc00" />
      <rect x="6" y="10" width="4" height="2" fill="#c0c0c0" />
      <rect x="4" y="12" width="8" height="2" fill="#c0c0c0" />
    </svg>
  )
}

// Larger computer icon for dialog body (32x32)
function ComputerIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" style={{ imageRendering: 'pixelated' }}>
      {/* Monitor body - gray plastic */}
      <rect x="4" y="2" width="24" height="18" fill="#c0c0c0" />
      {/* Monitor bezel - 3D effect */}
      <rect x="4" y="2" width="24" height="1" fill="#ffffff" />
      <rect x="4" y="2" width="1" height="18" fill="#ffffff" />
      <rect x="27" y="2" width="1" height="18" fill="#808080" />
      <rect x="4" y="19" width="24" height="1" fill="#808080" />
      
      {/* Screen area - blue */}
      <rect x="6" y="4" width="20" height="14" fill="#000080" />
      
      {/* CodyOS flag on screen */}
      <rect x="10" y="6" width="4" height="4" fill="#ff0000" />
      <rect x="16" y="6" width="4" height="4" fill="#00bb00" />
      <rect x="10" y="12" width="4" height="4" fill="#0066ff" />
      <rect x="16" y="12" width="4" height="4" fill="#ffcc00" />
      
      {/* Power LED */}
      <rect x="7" y="17" width="2" height="1" fill="#00ff00" />
      
      {/* Monitor stand */}
      <rect x="12" y="20" width="8" height="3" fill="#c0c0c0" />
      <rect x="12" y="20" width="8" height="1" fill="#ffffff" />
      <rect x="12" y="22" width="8" height="1" fill="#808080" />
      
      {/* Stand base */}
      <rect x="8" y="23" width="16" height="3" fill="#c0c0c0" />
      <rect x="8" y="23" width="16" height="1" fill="#ffffff" />
      <rect x="8" y="25" width="16" height="1" fill="#808080" />
    </svg>
  )
}

export default ShutdownDialog
