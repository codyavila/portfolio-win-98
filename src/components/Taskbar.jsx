import { useState, useEffect, useRef } from 'react'
import windowsIcon from '../assets/icons/windows.svg'
import folderIcon from '../assets/icons/folder.svg'
import notepadIcon from '../assets/icons/notepad.svg'
import terminalIcon from '../assets/icons/terminal.svg'

function Taskbar({ openWindows, activeWindowId, onWindowClick, onOpenWindow }) {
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
        { label: 'Terminal', icon: terminalIcon, action: () => onOpenWindow?.('terminal') },
        { label: 'Notepad', icon: notepadIcon, action: () => onOpenWindow?.('about') },
      ]
    },
    {
      label: 'Documents',
      icon: folderIcon,
      hasSubmenu: true,
      submenu: [
        { label: 'Resume.doc', action: () => onOpenWindow?.('resume') },
        { label: 'About.txt', action: () => onOpenWindow?.('about') },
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
      action: () => {
        if (confirm('Thanks for visiting my portfolio!\n\nShut down anyway?')) {
          document.body.innerHTML = '<div style="background:#000;color:#fff;height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;font-size:24px;">It\'s now safe to turn off your computer.</div>'
        }
      }
    },
  ]

  return (
    <>
      {/* Start Menu */}
      {startMenuOpen && (
        <div
          ref={startMenuRef}
          style={{
            position: 'absolute',
            bottom: '40px',
            left: '0',
            zIndex: 600,
            display: 'flex',
            backgroundColor: '#c0c0c0',
            border: '2px solid',
            borderColor: '#ffffff #808080 #808080 #ffffff',
            boxShadow: '2px -2px 0 #000000',
            userSelect: 'none',
            WebkitUserSelect: 'none',
          }}
          onDragStart={(e) => e.preventDefault()}
        >
          {/* Windows 95 sidebar */}
          <div style={{
            width: '30px',
            background: 'linear-gradient(to top, #000080, #1084d0)',
            display: 'flex',
            alignItems: 'flex-end',
            padding: '6px 3px',
          }}>
            <span style={{
              color: '#c0c0c0',
              fontWeight: 'bold',
              fontSize: '18px',
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
              letterSpacing: '2px',
              textShadow: '1px 1px 0 #000',
            }}>
              Windows<span style={{ fontWeight: 'normal' }}>95</span>
            </span>
          </div>

          {/* Menu items */}
          <div style={{ minWidth: '220px' }}>
            {startMenuItems.map((item, index) => (
              item.separator ? (
                <div 
                  key={index}
                  style={{
                    height: '1px',
                    backgroundColor: '#808080',
                    margin: '4px 2px',
                    borderBottom: '1px solid #ffffff'
                  }}
                />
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
        <button 
          ref={startButtonRef}
          className={`start-button ${startMenuOpen ? 'active' : ''}`}
          onClick={handleStartClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontWeight: 'bold',
            padding: '4px 10px',
            fontSize: '14px',
            height: '32px',
            border: '2px solid',
            borderColor: startMenuOpen 
              ? '#808080 #ffffff #ffffff #808080' 
              : '#ffffff #808080 #808080 #ffffff',
            backgroundColor: '#c0c0c0',
            fontFamily: 'inherit',
          }}
        >
          <img 
            src={windowsIcon} 
            alt="" 
            draggable={false}
            style={{ width: '22px', height: '22px', imageRendering: 'pixelated' }} 
          />
          Start
        </button>
        
        <div className="taskbar-divider"></div>
        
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
                  style={{ width: '20px', height: '20px', imageRendering: 'pixelated', flexShrink: 0 }}
                />
              ) : (
                <span className="taskbar-window-icon">{window.icon}</span>
              )}
              <span className="taskbar-window-title">{window.windowTitle || window.label}</span>
            </button>
          ))}
        </div>
        
        <div className="taskbar-tray">
          {/* Volume icon */}
          <div 
            style={{ 
              padding: '0 6px', 
              cursor: 'pointer',
              fontSize: '16px'
            }}
            title="Volume"
          >
            🔊
          </div>
          <div className="taskbar-clock" title={time.toLocaleDateString()}>
            {formatTime(time)}
          </div>
        </div>
      </div>
    </>
  )
}

function StartMenuItem({ item, onClick }) {
  const [showSubmenu, setShowSubmenu] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      style={{ position: 'relative' }}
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
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 28px 8px 10px',
          cursor: 'pointer',
          backgroundColor: isHovered ? '#000080' : 'transparent',
          color: isHovered ? '#ffffff' : '#000000',
          fontSize: '14px',
          whiteSpace: 'nowrap',
        }}
      >
        {item.icon ? (
          <img 
            src={item.icon} 
            alt="" 
            draggable={false}
            style={{ width: '22px', height: '22px', imageRendering: 'pixelated' }} 
          />
        ) : (
          <span style={{ width: '22px' }}></span>
        )}
        <span style={{ flex: 1 }}>{item.label}</span>
        {item.hasSubmenu && (
          <span style={{ marginLeft: '10px' }}>▶</span>
        )}
      </div>

      {/* Submenu */}
      {showSubmenu && item.submenu && (
        <div
          style={{
            position: 'absolute',
            left: '100%',
            top: '-2px',
            backgroundColor: '#c0c0c0',
            border: '2px solid',
            borderColor: '#ffffff #808080 #808080 #ffffff',
            boxShadow: '2px 2px 0 #000000',
            minWidth: '180px',
            zIndex: 601,
            userSelect: 'none',
            WebkitUserSelect: 'none',
          }}
          onDragStart={(e) => e.preventDefault()}
        >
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
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '8px 28px 8px 10px',
        cursor: 'pointer',
        backgroundColor: isHovered ? '#000080' : 'transparent',
        color: isHovered ? '#ffffff' : '#000000',
        fontSize: '14px',
        whiteSpace: 'nowrap',
      }}
    >
      {item.icon ? (
        <img 
          src={item.icon} 
          alt="" 
          draggable={false}
          style={{ width: '22px', height: '22px', imageRendering: 'pixelated' }} 
        />
      ) : (
        <span style={{ width: '22px' }}></span>
      )}
      <span>{item.label}</span>
    </div>
  )
}

export default Taskbar
