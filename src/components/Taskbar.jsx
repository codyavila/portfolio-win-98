import { useState, useEffect, useRef } from 'react'
import codyosIcon from '../assets/icons/codyos.svg'
import folderIcon from '../assets/icons/folder.svg'
import notepadIcon from '../assets/icons/notepad.svg'
import terminalIcon from '../assets/icons/terminal.svg'
import documentIcon from '../assets/icons/document.svg'
import internetIcon from '../assets/icons/internet.svg'

function Taskbar({ openWindows, activeWindowId, onWindowClick, onOpenWindow, onShowShutdownDialog }) {
  const [time, setTime] = useState(new Date())
  const [startMenuOpen, setStartMenuOpen] = useState(false)
  const startMenuRef = useRef(null)
  const startButtonRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Close start menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        startMenuOpen &&
        startMenuRef.current && 
        !startMenuRef.current.contains(e.target) &&
        startButtonRef.current &&
        !startButtonRef.current.contains(e.target)
      ) {
        setStartMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [startMenuOpen])

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
  }

  const isImageIcon = (icon) => icon && (icon.includes('/') || icon.includes('.svg'))

  const handleStartClick = () => {
    setStartMenuOpen(!startMenuOpen)
  }

  const handleMenuItemClick = (action) => {
    setStartMenuOpen(false)
    if (action) action()
  }

  const startMenuItems = [
    {
      label: 'Programs',
      icon: folderIcon,
      hasSubmenu: true,
      submenu: [
        { label: 'Internet Explorer', icon: internetIcon, action: () => onOpenWindow?.('browser') },
        { label: 'Terminal', icon: terminalIcon, action: () => onOpenWindow?.('terminal') },
        { label: 'Notepad', icon: notepadIcon, action: () => onOpenWindow?.('about') },
      ]
    },
    {
      label: 'Documents',
      icon: folderIcon,
      hasSubmenu: true,
      submenu: [
        { label: 'Resume.doc', icon: documentIcon, action: () => onOpenWindow?.('resume') },
        { label: 'About.txt', icon: notepadIcon, action: () => onOpenWindow?.('about') },
      ]
    },
    { separator: true },
    {
      label: 'My Projects',
      icon: folderIcon,
      action: () => onOpenWindow?.('projects')
    },
    { separator: true },
    {
      label: 'Contact',
      icon: notepadIcon,
      action: () => onOpenWindow?.('contact')
    },
    { separator: true },
    {
      label: 'Shut Down...',
      icon: null,
      isShutdown: true,
      action: () => onShowShutdownDialog?.()
    },
  ]

  return (
    <>
      {/* Start Menu */}
      {startMenuOpen && (
        <div
          ref={startMenuRef}
          className="win98-start-menu"
          onDragStart={(e) => e.preventDefault()}
        >
          {/* CodyOS 95 sidebar - the iconic blue gradient bar */}
          <div className="win95-start-sidebar">
            <span className="win95-start-sidebar-text">
              <span className="win95-sidebar-windows">CodyOS</span>
              <span className="win95-sidebar-95">95</span>
            </span>
          </div>

          {/* Menu items */}
          <div className="win98-start-menu-items">
            {startMenuItems.map((item, index) => (
              item.separator ? (
                <div key={index} className="win98-menu-separator" />
              ) : (
                <StartMenuItem 
                  key={index}
                  item={item}
                  onClick={() => handleMenuItemClick(item.action)}
                />
              )
            ))}
          </div>
        </div>
      )}

      {/* Taskbar */}
      <div className="taskbar">
        {/* Start Button */}
        <button 
          ref={startButtonRef}
          className={`start-button ${startMenuOpen ? 'active' : ''}`}
          onClick={handleStartClick}
        >
          <img 
            src={codyosIcon} 
            alt="" 
            draggable={false}
            className="start-button-icon"
          />
          <span className="start-button-text">Start</span>
        </button>
        
        {/* Divider after Start button - Win95 style */}
        <div className="taskbar-divider" />
        
        {/* Task button area */}
        <div className="taskbar-windows">
          {openWindows.map(window => (
            <button
              key={window.id}
              className={`taskbar-window-button ${
                activeWindowId === window.id && !window.minimized ? 'active' : ''
              } ${window.minimized ? 'minimized' : ''}`}
              onClick={() => onWindowClick(window.id)}
              title={window.windowTitle || window.label}
            >
              {isImageIcon(window.icon) ? (
                <img 
                  src={window.icon} 
                  alt="" 
                  draggable={false}
                  className="taskbar-window-icon-img"
                />
              ) : (
                <span className="taskbar-window-icon">{window.icon}</span>
              )}
              <span className="taskbar-window-title">{window.windowTitle || window.label}</span>
            </button>
          ))}
        </div>
        
        {/* System Tray / Notification Area */}
        <div className="taskbar-tray">
          {/* Volume icon - pixel art style */}
          <div className="tray-icon" title="Volume">
            <SpeakerIcon />
          </div>
          <div className="taskbar-clock" title={time.toLocaleDateString()}>
            {formatTime(time)}
          </div>
        </div>
      </div>
    </>
  )
}

// Pixel-art speaker icon for system tray
function SpeakerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" style={{ imageRendering: 'pixelated' }}>
      {/* Speaker body */}
      <rect x="2" y="5" width="3" height="6" fill="#000" />
      <polygon points="5,5 9,2 9,14 5,11" fill="#000" />
      {/* Sound waves */}
      <path d="M10,5 Q12,8 10,11" fill="none" stroke="#000" strokeWidth="1" />
      <path d="M12,3 Q15,8 12,13" fill="none" stroke="#000" strokeWidth="1" />
    </svg>
  )
}

// Shutdown icon for start menu
function ShutdownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" style={{ imageRendering: 'pixelated' }}>
      {/* Computer icon */}
      <rect x="2" y="2" width="12" height="9" fill="#808080" stroke="#000" strokeWidth="1" />
      <rect x="3" y="3" width="10" height="7" fill="#000080" />
      {/* Stand */}
      <rect x="6" y="11" width="4" height="2" fill="#808080" />
      <rect x="4" y="13" width="8" height="1" fill="#808080" />
    </svg>
  )
}

function StartMenuItem({ item, onClick }) {
  const [showSubmenu, setShowSubmenu] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className="win98-start-menu-item"
      onMouseEnter={() => {
        setIsHovered(true)
        if (item.hasSubmenu) setShowSubmenu(true)
      }}
      onMouseLeave={() => {
        setIsHovered(false)
        if (item.hasSubmenu) setShowSubmenu(false)
      }}
    >
      <div
        onClick={item.hasSubmenu ? undefined : onClick}
        className={`win98-start-menu-item-content ${isHovered ? 'hovered' : ''}`}
      >
        <span className="win98-start-menu-icon">
          {item.isShutdown ? (
            <ShutdownIcon />
          ) : item.icon ? (
            <img src={item.icon} alt="" draggable={false} />
          ) : null}
        </span>
        <span className="win98-start-menu-label">{item.label}</span>
        {item.hasSubmenu && (
          <span className="win98-submenu-arrow">▶</span>
        )}
      </div>

      {/* Submenu */}
      {showSubmenu && item.submenu && (
        <div className="win98-submenu" onDragStart={(e) => e.preventDefault()}>
          {item.submenu.map((subitem, index) => (
            <SubmenuItem key={index} item={subitem} />
          ))}
        </div>
      )}
    </div>
  )
}

function SubmenuItem({ item }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      onClick={item.action}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`win98-submenu-item ${isHovered ? 'hovered' : ''}`}
    >
      <span className="win98-submenu-item-icon">
        {item.icon ? (
          <img src={item.icon} alt="" draggable={false} />
        ) : null}
      </span>
      <span className="win98-submenu-item-label">{item.label}</span>
    </div>
  )
}

export default Taskbar
