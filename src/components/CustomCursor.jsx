import { useState, useEffect, useCallback } from 'react'

// Authentic CodyOS 95 cursor images as data URIs (base64 encoded PNGs)
// These are pixel-perfect recreations of the original cursors
const CursorImages = {
  // Default arrow - classic Win95 pointer
  default: '/cursors/arrow.png',
  // I-beam for text
  text: '/cursors/ibeam.png',
  // Hand pointer for links
  pointer: '/cursors/hand.png',
  // 4-way move arrow
  move: '/cursors/move.png',
  // Grabbing/dragging
  grabbing: '/cursors/grab.png',
  // Horizontal resize
  resizeEW: '/cursors/ew.png',
  // Vertical resize  
  resizeNS: '/cursors/ns.png',
  // Diagonal NE-SW
  resizeNESW: '/cursors/nesw.png',
  // Diagonal NW-SE
  resizeNWSE: '/cursors/nwse.png',
  // Not allowed
  notAllowed: '/cursors/no.png',
  // Wait/hourglass
  wait: '/cursors/wait.png',
  // Help cursor
  help: '/cursors/help.png',
}

// Cursor sizes for each type (scaled down for authentic Win98 feel)
const CursorSizes = {
  default: { width: 12, height: 19 },
  text: { width: 7, height: 14 },
  pointer: { width: 12, height: 17 },
  move: { width: 15, height: 15 },
  grabbing: { width: 14, height: 14 },
  resizeEW: { width: 15, height: 9 },
  resizeNS: { width: 9, height: 15 },
  resizeNESW: { width: 14, height: 14 },
  resizeNWSE: { width: 14, height: 14 },
  notAllowed: { width: 15, height: 15 },
  wait: { width: 11, height: 17 },
  help: { width: 15, height: 17 },
}

// Cursor hotspots (offset from top-left where the click point is)
const CursorHotspots = {
  default: { x: 0, y: 0 },
  text: { x: 3, y: 7 },
  pointer: { x: 3, y: 0 },
  move: { x: 7, y: 7 },
  grabbing: { x: 7, y: 7 },
  resizeEW: { x: 7, y: 4 },
  resizeNS: { x: 4, y: 7 },
  resizeNESW: { x: 7, y: 7 },
  resizeNWSE: { x: 7, y: 7 },
  notAllowed: { x: 7, y: 7 },
  wait: { x: 5, y: 8 },
  help: { x: 0, y: 0 },
}

// Inline SVG fallbacks that look like authentic Win95 cursors (scaled down)
const CursorSVGs = {
  default: (
    <svg width="12" height="19" viewBox="0 0 12 19" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M1 1V17L4 14L6 18L8 17L6 13H11L1 1Z" fill="white"/>
      <path d="M0 0V18L4 14L6 19L9 17L7 13H12L0 0ZM1 1L11 13H6L8 17L6 18L4 14L1 17V1Z" fill="black"/>
    </svg>
  ),
  text: (
    <svg width="7" height="14" viewBox="0 0 7 14" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M1 1H3L3.5 2L4 1H6M3.5 2V12M1 13H3L3.5 12L4 13H6" stroke="white" strokeWidth="2"/>
      <path d="M1 1H3L3.5 2L4 1H6M3.5 2V12M1 13H3L3.5 12L4 13H6" stroke="black" strokeWidth="1"/>
    </svg>
  ),
  pointer: (
    <svg width="12" height="17" viewBox="0 0 12 17" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M3 0V9H1V11H0V12H1V14H3V16H10V14H11V9H10V7H8V5H6V4H5V0H3Z" fill="white"/>
      <path d="M3 0V9H1V11H0V12H1V14H3V16H10V14H11V9H10V7H8V5H6V4H5V0H3Z" fill="none" stroke="black"/>
    </svg>
  ),
  move: (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M7 0L10 3H8V5H10V3L14 7H14V8L10 12V10H8V12H10L7 15L4 12H6V10H4V12L0 8V7L4 3V5H6V3H4L7 0Z" fill="white"/>
      <path d="M7 0L10 3H8V5H10V3L14 7H14V8L10 12V10H8V12H10L7 15L4 12H6V10H4V12L0 8V7L4 3V5H6V3H4L7 0Z" fill="none" stroke="black"/>
    </svg>
  ),
  grabbing: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M2 5V3H4V1H6V3H8V1H10V3H12V5H13V10H12V12H10V14H4V12H2V10H1V7H2V5Z" fill="white"/>
      <path d="M2 5V3H4V1H6V3H8V1H10V3H12V5H13V10H12V12H10V14H4V12H2V10H1V7H2V5Z" fill="none" stroke="black"/>
    </svg>
  ),
  resizeEW: (
    <svg width="15" height="9" viewBox="0 0 15 9" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M0 4L4 1V3H11V1L15 4L11 8V6H4V8L0 4Z" fill="white"/>
      <path d="M0 4L4 1V3H11V1L15 4L11 8V6H4V8L0 4Z" fill="none" stroke="black"/>
    </svg>
  ),
  resizeNS: (
    <svg width="9" height="15" viewBox="0 0 9 15" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M4 0L8 4H6V11H8L4 15L0 11H3V4H0L4 0Z" fill="white"/>
      <path d="M4 0L8 4H6V11H8L4 15L0 11H3V4H0L4 0Z" fill="none" stroke="black"/>
    </svg>
  ),
  resizeNESW: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M14 0V5L11 2L3 11L5 14H0V9L3 11L11 3L9 0H14Z" fill="white"/>
      <path d="M14 0V5L11 2L3 11L5 14H0V9L3 11L11 3L9 0H14Z" fill="none" stroke="black"/>
    </svg>
  ),
  resizeNWSE: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M0 0H5L2 3L11 11L14 9V14H9L11 11L3 3L0 5V0Z" fill="white"/>
      <path d="M0 0H5L2 3L11 11L14 9V14H9L11 11L3 3L0 5V0Z" fill="none" stroke="black"/>
    </svg>
  ),
  notAllowed: (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <circle cx="7" cy="7" r="6" fill="white" stroke="black" strokeWidth="1"/>
      <circle cx="7" cy="7" r="5" fill="none" stroke="#c00" strokeWidth="1.5"/>
      <line x1="3" y1="3" x2="11" y2="11" stroke="#c00" strokeWidth="1.5"/>
    </svg>
  ),
  wait: (
    <svg width="11" height="17" viewBox="0 0 11 17" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M0 0H11V2H10V4L8 7V9L10 11V14H11V17H0V14H1V11L3 9V7L1 4V2H0V0Z" fill="white"/>
      <path d="M0 0H11V2H10V4L8 7V9L10 11V14H11V17H0V14H1V11L3 9V7L1 4V2H0V0Z" fill="none" stroke="black"/>
      <path d="M3 3H8L5.5 7L3 3Z" fill="#808080"/>
      <path d="M3 14H8L5.5 10L3 14Z" fill="#808080"/>
    </svg>
  ),
  help: (
    <svg width="15" height="17" viewBox="0 0 15 17" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M1 1V14L3 12L5 16L7 15L5 11H9L1 1Z" fill="white"/>
      <path d="M1 1V14L3 12L5 16L7 15L5 11H9L1 1Z" fill="none" stroke="black"/>
      <circle cx="11" cy="5" r="3" fill="white" stroke="black"/>
      <text x="10" y="7" fontSize="5" fontWeight="bold" fontFamily="sans-serif">?</text>
    </svg>
  ),
}

function CustomCursor({ containerRef }) {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isVisible, setIsVisible] = useState(false)
  const [cursorType, setCursorType] = useState('default')
  const [isMouseDown, setIsMouseDown] = useState(false)

  // Determine cursor type based on element and computed style
  const getCursorType = useCallback((element) => {
    if (!element) return 'default'
    
    const computedCursor = window.getComputedStyle(element).cursor
    
    // Check for resize handles first (by class)
    if (element.classList.contains('resize-n') || element.classList.contains('resize-s')) {
      return 'resizeNS'
    }
    if (element.classList.contains('resize-e') || element.classList.contains('resize-w')) {
      return 'resizeEW'
    }
    if (element.classList.contains('resize-ne') || element.classList.contains('resize-sw')) {
      return 'resizeNESW'
    }
    if (element.classList.contains('resize-nw') || element.classList.contains('resize-se')) {
      return 'resizeNWSE'
    }
    
    // Check for draggable title bar (but not the control buttons)
    const isInTitleBar = element.classList.contains('title-bar') || element.closest('.title-bar')
    const isControlButton = element.tagName === 'BUTTON' || 
                           element.closest('button') ||
                           element.closest('[aria-label="Close"]') ||
                           element.closest('[aria-label="Minimize"]') ||
                           element.closest('[aria-label="Maximize"]') ||
                           element.closest('.title-bar-controls')
    
    if (isInTitleBar && !isControlButton) {
      if (isMouseDown) return 'grabbing'
      return 'move'
    }
    
    // Check for text inputs
    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || 
        element.getAttribute('contenteditable') === 'true') {
      return 'text'
    }
    
    // Check computed cursor style
    if (computedCursor.includes('not-allowed') || computedCursor.includes('no-drop')) {
      return 'notAllowed'
    }
    if (computedCursor.includes('wait') || computedCursor.includes('progress')) {
      return 'wait'
    }
    if (computedCursor.includes('help')) {
      return 'help'
    }
    if (computedCursor.includes('grab')) {
      return isMouseDown ? 'grabbing' : 'move'
    }
    if (computedCursor.includes('move') || computedCursor.includes('all-scroll')) {
      return 'move'
    }
    if (computedCursor.includes('ew-resize') || computedCursor.includes('col-resize')) {
      return 'resizeEW'
    }
    if (computedCursor.includes('ns-resize') || computedCursor.includes('row-resize')) {
      return 'resizeNS'
    }
    if (computedCursor.includes('nesw-resize')) {
      return 'resizeNESW'
    }
    if (computedCursor.includes('nwse-resize')) {
      return 'resizeNWSE'
    }
    if (computedCursor.includes('text')) {
      return 'text'
    }
    if (computedCursor.includes('pointer')) {
      return 'pointer'
    }
    
    // Check for clickable elements
    if (element.tagName === 'A' || element.tagName === 'BUTTON' ||
        element.closest('button') || element.closest('a') ||
        element.closest('.desktop-icon') || element.closest('.start-button') ||
        element.closest('.taskbar-window-button') || element.closest('.explorer-file') ||
        element.hasAttribute('onclick') || element.getAttribute('role') === 'button') {
      return 'pointer'
    }
    
    return 'default'
  }, [isMouseDown])

  useEffect(() => {
    const container = containerRef?.current
    if (!container) return

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      
      const isInside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height
      setIsVisible(isInside)
      
      if (isInside) {
        setPosition({ x, y })
        setCursorType(getCursorType(e.target))
      }
    }

    const handleMouseOver = (e) => {
      setCursorType(getCursorType(e.target))
    }

    const handleMouseDown = () => {
      setIsMouseDown(true)
    }

    const handleMouseUp = () => {
      setIsMouseDown(false)
    }

    const handleMouseEnter = () => setIsVisible(true)
    const handleMouseLeave = () => setIsVisible(false)

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('mouseup', handleMouseUp)
    container.addEventListener('mouseenter', handleMouseEnter)
    container.addEventListener('mouseleave', handleMouseLeave)
    container.addEventListener('mouseover', handleMouseOver)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('mouseup', handleMouseUp)
      container.removeEventListener('mouseenter', handleMouseEnter)
      container.removeEventListener('mouseleave', handleMouseLeave)
      container.removeEventListener('mouseover', handleMouseOver)
    }
  }, [containerRef, getCursorType])

  if (!isVisible) return null

  const hotspot = CursorHotspots[cursorType] || { x: 0, y: 0 }
  const cursorSVG = CursorSVGs[cursorType] || CursorSVGs.default
  const size = CursorSizes[cursorType] || CursorSizes.default

  return (
    <div
      className="custom-cursor"
      style={{
        left: position.x - hotspot.x,
        top: position.y - hotspot.y,
        width: size.width,
        height: size.height,
      }}
    >
      {cursorSVG}
    </div>
  )
}

export default CustomCursor
