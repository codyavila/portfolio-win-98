import { useState, useCallback, useRef, useEffect } from 'react'
import Desktop from './components/Desktop'
import Window from './components/Window'
import Taskbar from './components/Taskbar'
import BootScreen from './components/BootScreen'
import ContextMenu from './components/ContextMenu'
import AmbientGlow from './components/AmbientGlow'
import CustomCursor from './components/CustomCursor'
import BlueScreenOfDeath from './components/BlueScreenOfDeath'
import DisplayProperties, { WALLPAPERS } from './components/DisplayProperties'
import AboutWindow from './components/windows/AboutWindow'
import ProjectsWindow from './components/windows/ProjectsWindow'
import ContactWindow from './components/windows/ContactWindow'
import TerminalWindow from './components/windows/TerminalWindow'
import ResumeWindow from './components/windows/ResumeWindow'

// Classic Windows 95 style icons
import notepadIcon from './assets/icons/notepad.svg'
import folderIcon from './assets/icons/folder.svg'
import floppyIcon from './assets/icons/floppy.svg'
import terminalIcon from './assets/icons/terminal.svg'
import mailIcon from './assets/icons/mail.svg'
import windowsIcon from './assets/icons/windows.svg'

const DESKTOP_ICONS = [
  { id: 'about', label: 'About.txt', icon: notepadIcon, windowTitle: 'About - Notepad' },
  { id: 'projects', label: 'My Projects', icon: folderIcon, windowTitle: 'My Projects' },
  { id: 'resume', label: 'Resume.exe', icon: floppyIcon, windowTitle: 'Resume' },
  { id: 'terminal', label: 'Terminal', icon: terminalIcon, windowTitle: 'Command Prompt' },
  { id: 'contact', label: 'Email', icon: mailIcon, windowTitle: 'New Message' },
]

const DEFAULT_SIZES = {
  terminal: { width: 720, height: 450 },
  projects: { width: 680, height: 500 },
  about: { width: 580, height: 450 },
  contact: { width: 520, height: 400 },
  resume: { width: 620, height: 550 },
  displayProperties: { width: 420, height: 400 },
  default: { width: 480, height: 360 }
}

// Helper to get wallpaper style
const getWallpaperStyle = (wallpaperId) => {
  const wp = WALLPAPERS.find(w => w.id === wallpaperId) || WALLPAPERS[0]
  if (wp.type === 'solid') {
    return { backgroundColor: wp.color }
  } else if (wp.type === 'gradient') {
    return { background: wp.gradient }
  } else if (wp.type === 'pattern') {
    return { 
      background: wp.pattern,
      backgroundSize: wp.patternSize || 'auto'
    }
  }
  return { backgroundColor: '#008080' }
}

function App() {
  // Check if user has visited before - skip boot sequence for returning visitors
  const hasVisitedBefore = localStorage.getItem('hasVisitedPortfolio')
  const [isBooting, setIsBooting] = useState(!hasVisitedBefore)
  const [bootPhase, setBootPhase] = useState(hasVisitedBefore ? 'done' : 'bios') // 'bios', 'loading', 'starting', 'done'
  const [openWindows, setOpenWindows] = useState([])
  const [activeWindowId, setActiveWindowId] = useState(null)
  const [windowStates, setWindowStates] = useState({})
  const [contextMenu, setContextMenu] = useState(null) // { x, y, items, type }
  const [showBSOD, setShowBSOD] = useState(false)
  const [currentWallpaper, setCurrentWallpaper] = useState('teal')
  const containerRef = useRef(null)
  // windowStates[id] = { position: {x, y}, size: {width, height}, minimized: bool, maximized: bool }

  // Listen for BSOD trigger events (from terminal or other easter eggs)
  useEffect(() => {
    const handleBSOD = () => setShowBSOD(true)
    window.addEventListener('triggerBSOD', handleBSOD)
    return () => window.removeEventListener('triggerBSOD', handleBSOD)
  }, [])

  const getDefaultSize = (iconId) => DEFAULT_SIZES[iconId] || DEFAULT_SIZES.default

  const openWindow = useCallback((iconId) => {
    if (!openWindows.includes(iconId)) {
      setOpenWindows(prev => [...prev, iconId])
      const offset = openWindows.length * 30
      const defaultSize = getDefaultSize(iconId)
      setWindowStates(prev => ({
        ...prev,
        [iconId]: {
          position: { x: 100 + offset, y: 50 + offset },
          size: { ...defaultSize },
          minimized: false,
          maximized: false
        }
      }))
    } else {
      // If window exists but is minimized, restore it
      setWindowStates(prev => ({
        ...prev,
        [iconId]: { ...prev[iconId], minimized: false }
      }))
    }
    setActiveWindowId(iconId)
  }, [openWindows])

  const closeWindow = useCallback((iconId) => {
    setOpenWindows(prev => prev.filter(id => id !== iconId))
    setWindowStates(prev => {
      const newState = { ...prev }
      delete newState[iconId]
      return newState
    })
    if (activeWindowId === iconId) {
      const remaining = openWindows.filter(id => id !== iconId)
      setActiveWindowId(remaining.length > 0 ? remaining[remaining.length - 1] : null)
    }
  }, [activeWindowId, openWindows])

  const minimizeWindow = useCallback((iconId) => {
    // Start Windows 95 style minimize animation
    setWindowStates(prev => ({
      ...prev,
      [iconId]: { ...prev[iconId], minimizing: true }
    }))
    
    // After animation completes, set minimized (120ms matches CSS animation)
    setTimeout(() => {
      setWindowStates(prev => ({
        ...prev,
        [iconId]: { ...prev[iconId], minimized: true, minimizing: false }
      }))
    }, 120)
    
    // Focus next non-minimized window
    const visibleWindows = openWindows.filter(id => 
      id !== iconId && !windowStates[id]?.minimized
    )
    setActiveWindowId(visibleWindows.length > 0 ? visibleWindows[visibleWindows.length - 1] : null)
  }, [openWindows, windowStates])

  const maximizeWindow = useCallback((iconId) => {
    setWindowStates(prev => ({
      ...prev,
      [iconId]: { 
        ...prev[iconId], 
        maximized: !prev[iconId]?.maximized,
        // Store previous position/size for restore
        ...(prev[iconId]?.maximized ? {} : {
          prevPosition: prev[iconId]?.position,
          prevSize: prev[iconId]?.size
        }),
        // Restore previous position/size if un-maximizing
        ...(prev[iconId]?.maximized ? {
          position: prev[iconId]?.prevPosition || prev[iconId]?.position,
          size: prev[iconId]?.prevSize || prev[iconId]?.size
        } : {})
      }
    }))
  }, [])

  const focusWindow = useCallback((iconId) => {
    // If minimized, restore it with Windows 95 style animation
    if (windowStates[iconId]?.minimized) {
      setWindowStates(prev => ({
        ...prev,
        [iconId]: { ...prev[iconId], minimized: false, restoring: true }
      }))
      // Clear restoring state after animation (120ms matches CSS animation)
      setTimeout(() => {
        setWindowStates(prev => ({
          ...prev,
          [iconId]: { ...prev[iconId], restoring: false }
        }))
      }, 120)
    }
    setActiveWindowId(iconId)
  }, [windowStates])

  const updateWindowPosition = useCallback((iconId, position) => {
    setWindowStates(prev => ({
      ...prev,
      [iconId]: { ...prev[iconId], position }
    }))
  }, [])

  const updateWindowSize = useCallback((iconId, size) => {
    setWindowStates(prev => ({
      ...prev,
      [iconId]: { ...prev[iconId], size }
    }))
  }, [])

  const getWindowContent = (iconId) => {
    switch (iconId) {
      case 'about':
        return <AboutWindow />
      case 'projects':
        return <ProjectsWindow />
      case 'resume':
        return <ResumeWindow />
      case 'terminal':
        return <TerminalWindow />
      case 'contact':
        return <ContactWindow />
      case 'displayProperties':
        return (
          <DisplayProperties 
            currentWallpaper={currentWallpaper}
            onWallpaperChange={setCurrentWallpaper}
            onClose={() => closeWindow('displayProperties')}
          />
        )
      default:
        return <div>Window content</div>
    }
  }

  // Open the display properties window
  const openDisplayProperties = useCallback(() => {
    const iconId = 'displayProperties'
    if (!openWindows.includes(iconId)) {
      setOpenWindows(prev => [...prev, iconId])
      const offset = openWindows.length * 30
      setWindowStates(prev => ({
        ...prev,
        [iconId]: {
          position: { x: 150 + offset, y: 80 + offset },
          size: { ...DEFAULT_SIZES.displayProperties },
          minimized: false,
          maximized: false
        }
      }))
    } else {
      setWindowStates(prev => ({
        ...prev,
        [iconId]: { ...prev[iconId], minimized: false }
      }))
    }
    setActiveWindowId(iconId)
  }, [openWindows])

  const handleDesktopContextMenu = useCallback((e) => {
    e.preventDefault()
    
    // Check if right-clicked on an icon
    const iconElement = e.target.closest('.desktop-icon')
    
    if (iconElement) {
      const iconId = iconElement.dataset.iconId
      const icon = DESKTOP_ICONS.find(i => i.id === iconId)
      
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        items: [
          { label: 'Open', action: () => openWindow(iconId) },
          { separator: true },
          { label: 'Cut', disabled: true },
          { label: 'Copy', disabled: true },
          { separator: true },
          { label: 'Create Shortcut', disabled: true },
          { label: 'Delete', disabled: true },
          { label: 'Rename', disabled: true },
          { separator: true },
          { label: 'Properties', action: () => alert(`${icon?.label}\nType: Application\nLocation: C:\\Desktop`) }
        ]
      })
    } else {
      // Desktop context menu
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        items: [
          { 
            label: 'Arrange Icons', 
            submenu: [
              { label: 'by Name', disabled: true },
              { label: 'by Type', disabled: true },
              { label: 'by Size', disabled: true },
              { label: 'by Date', disabled: true },
              { separator: true },
              { label: 'Auto Arrange', disabled: true }
            ]
          },
          { label: 'Line up Icons', disabled: true },
          { separator: true },
          { label: 'Paste', disabled: true },
          { label: 'Paste Shortcut', disabled: true },
          { separator: true },
          { 
            label: 'New',
            submenu: [
              { label: 'Folder', disabled: true },
              { label: 'Shortcut', disabled: true },
              { separator: true },
              { label: 'Text Document', disabled: true },
              { label: 'Bitmap Image', disabled: true }
            ]
          },
          { separator: true },
          { label: 'Properties', action: () => openDisplayProperties() }
        ]
      })
    }
  }, [openWindow, openDisplayProperties])

  const closeContextMenu = useCallback(() => {
    setContextMenu(null)
  }, [])

  // Handle boot completion - mark as visited for future skipping
  const handleBootComplete = useCallback(() => {
    localStorage.setItem('hasVisitedPortfolio', 'true')
    setIsBooting(false)
  }, [])

  // Show boot screen
  if (isBooting) {
    return (
      <>
        <AmbientGlow isBooting={true} bootPhase={bootPhase} containerRef={containerRef} />
        
        <div className="crt-container" ref={containerRef}>
          <div className="monitor-frame"></div>
          <div className="screen-border"></div>
          <div className="crt-aberration"></div>
          <div className="crt-warmth"></div>
          <div className="crt-noise"></div>
          <div className="crt-scanlines"></div>
          <div className="crt-rgb-mask"></div>
          <div className="crt-glow"></div>
          <div className="crt-reflection"></div>
          <div className="crt-scanbeam"></div>
          <div className="crt-glitch"></div>
          <div className="power-led"></div>
          <BootScreen 
            onBootComplete={handleBootComplete} 
            onPhaseChange={setBootPhase}
          />
        </div>
      </>
    )
  }

  return (
    <>
      <AmbientGlow 
        containerRef={containerRef}
      />
      
      <div className="crt-container" ref={containerRef}>
        <div className="monitor-frame"></div>
        <div className="screen-border"></div>
        <div className="crt-aberration"></div>
        <div className="crt-warmth"></div>
        <div className="crt-noise"></div>
        <div className="crt-scanlines"></div>
        <div className="crt-rgb-mask"></div>
        <div className="crt-glow"></div>
        <div className="crt-reflection"></div>
        <div className="crt-scanbeam"></div>
        <div className="crt-glitch"></div>
        <div className="power-led"></div>
        {/* Custom cursor - positioned as sibling to CRT effects so it receives them */}
        <CustomCursor containerRef={containerRef} />
        
        <div className="desktop" style={getWallpaperStyle(currentWallpaper)}>
      <div className="desktop-area">
        <Desktop 
          icons={DESKTOP_ICONS} 
          onIconDoubleClick={openWindow}
          onContextMenu={handleDesktopContextMenu}
        />
        
        {openWindows.map(iconId => {
          const icon = DESKTOP_ICONS.find(i => i.id === iconId)
          // Special handling for system windows like Display Properties
          const isDisplayProperties = iconId === 'displayProperties'
          const windowTitle = isDisplayProperties ? 'Display Properties' : (icon?.windowTitle || icon?.label)
          const windowIcon = isDisplayProperties ? windowsIcon : icon?.icon
          
          const state = windowStates[iconId] || {
            position: { x: 100, y: 50 },
            size: getDefaultSize(iconId),
            minimized: false,
            maximized: false,
            minimizing: false,
            restoring: false
          }
          
          // Don't render if minimized (but not during animation)
          if (state.minimized && !state.minimizing) return null
          
          return (
            <Window
              key={iconId}
              id={iconId}
              title={windowTitle}
              icon={windowIcon}
              isActive={activeWindowId === iconId}
              position={state.position}
              size={state.size}
              isMaximized={state.maximized}
              isMinimizing={state.minimizing}
              isRestoring={state.restoring}
              onClose={() => closeWindow(iconId)}
              onMinimize={() => minimizeWindow(iconId)}
              onMaximize={() => maximizeWindow(iconId)}
              onFocus={() => focusWindow(iconId)}
              onDragStop={(pos) => updateWindowPosition(iconId, pos)}
              onResize={(size) => updateWindowSize(iconId, size)}
            >
              {getWindowContent(iconId)}
            </Window>
          )
        })}
      </div>
      
      <Taskbar 
        openWindows={openWindows.map(id => {
          const desktopIcon = DESKTOP_ICONS.find(icon => icon.id === id)
          if (desktopIcon) {
            return {
              id,
              ...desktopIcon,
              minimized: windowStates[id]?.minimized || false
            }
          }
          // Handle system windows
          if (id === 'displayProperties') {
            return {
              id,
              label: 'Display Properties',
              windowTitle: 'Display Properties',
              icon: windowsIcon,
              minimized: windowStates[id]?.minimized || false
            }
          }
          return { id, label: id, minimized: windowStates[id]?.minimized || false }
        })}
        activeWindowId={activeWindowId}
        onWindowClick={focusWindow}
        onOpenWindow={openWindow}
      />

      {/* Context Menu - Positioned relative to desktop, with z-index below CRT effects */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={closeContextMenu}
        />
      )}

      {/* Blue Screen of Death Easter Egg */}
      {showBSOD && (
        <BlueScreenOfDeath onDismiss={() => setShowBSOD(false)} />
      )}
        </div>
      </div>
    </>
  )
}

export default App
