import { useState, useEffect, useCallback } from 'react'

// Authentic Windows 95 cursor images as data URIs (base64 encoded PNGs)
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

// Cursor sizes for each type
const CursorSizes = {
  default: { width: 22, height: 34 },
  text: { width: 12, height: 24 },
  pointer: { width: 22, height: 30 },
  move: { width: 24, height: 24 },
  grabbing: { width: 22, height: 22 },
  resizeEW: { width: 24, height: 16 },
  resizeNS: { width: 16, height: 24 },
  resizeNESW: { width: 22, height: 22 },
  resizeNWSE: { width: 22, height: 22 },
  notAllowed: { width: 24, height: 24 },
  wait: { width: 18, height: 28 },
  help: { width: 24, height: 28 },
}

// Cursor hotspots (offset from top-left where the click point is)
const CursorHotspots = {
  default: { x: 0, y: 0 },
  text: { x: 6, y: 12 },
  pointer: { x: 6, y: 0 },
  move: { x: 12, y: 12 },
  grabbing: { x: 11, y: 11 },
  resizeEW: { x: 12, y: 8 },
  resizeNS: { x: 8, y: 12 },
  resizeNESW: { x: 11, y: 11 },
  resizeNWSE: { x: 11, y: 11 },
  notAllowed: { x: 12, y: 12 },
  wait: { x: 9, y: 14 },
  help: { x: 0, y: 0 },
}

// Inline SVG fallbacks that look like authentic Win95 cursors
const CursorSVGs = {
  default: (
    <svg width="22" height="34" viewBox="0 0 22 34" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M2 2V30L7 25L11 33L15 31L11 23H19L2 2Z" fill="white"/>
      <path d="M0 0V32L6 26L10 34L16 32L12 24H22L0 0ZM2 2L19 23H11L15 31L11 33L7 25L2 30V2Z" fill="black"/>
    </svg>
  ),
  text: (
    <svg width="12" height="24" viewBox="0 0 12 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M1 1H5L6 3L7 1H11M6 3V21M1 23H5L6 21L7 23H11" stroke="white" strokeWidth="2"/>
      <path d="M1 1H5L6 3L7 1H11M6 3V21M1 23H5L6 21L7 23H11" stroke="black" strokeWidth="1"/>
    </svg>
  ),
  pointer: (
    <svg width="22" height="30" viewBox="0 0 22 30" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M6 0V16H3V19H0V22H3V25H6V28H17V25H20V16H17V13H14V10H11V7H9V0H6Z" fill="white"/>
      <path d="M6 0V16H3V19H0V22H3V25H6V28H17V25H20V16H17V13H14V10H11V7H9V0H6Z" fill="none" stroke="black"/>
    </svg>
  ),
  move: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M12 0L16 5H13V9H17V6L22 10V14L17 18V15H13V19H16L12 24L8 19H11V15H7V18L2 14V10L7 6V9H11V5H8L12 0Z" fill="white"/>
      <path d="M12 0L16 5H13V9H17V6L22 10V14L17 18V15H13V19H16L12 24L8 19H11V15H7V18L2 14V10L7 6V9H11V5H8L12 0Z" fill="none" stroke="black"/>
    </svg>
  ),
  grabbing: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M4 8V5H7V2H10V5H13V2H16V5H19V8H21V16H19V19H16V22H7V19H4V16H1V11H4V8Z" fill="white"/>
      <path d="M4 8V5H7V2H10V5H13V2H16V5H19V8H21V16H19V19H16V22H7V19H4V16H1V11H4V8Z" fill="none" stroke="black"/>
    </svg>
  ),
  resizeEW: (
    <svg width="24" height="16" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M0 8L6 2V6H18V2L24 8L18 14V10H6V14L0 8Z" fill="white"/>
      <path d="M0 8L6 2V6H18V2L24 8L18 14V10H6V14L0 8Z" fill="none" stroke="black"/>
    </svg>
  ),
  resizeNS: (
    <svg width="16" height="24" viewBox="0 0 16 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M8 0L14 6H10V18H14L8 24L2 18H6V6H2L8 0Z" fill="white"/>
      <path d="M8 0L14 6H10V18H14L8 24L2 18H6V6H2L8 0Z" fill="none" stroke="black"/>
    </svg>
  ),
  resizeNESW: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M22 0V8L18 4L4 18L8 22H0V14L4 18L18 4L14 0H22Z" fill="white"/>
      <path d="M22 0V8L18 4L4 18L8 22H0V14L4 18L18 4L14 0H22Z" fill="none" stroke="black"/>
    </svg>
  ),
  resizeNWSE: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M0 0H8L4 4L18 18L22 14V22H14L18 18L4 4L0 8V0Z" fill="white"/>
      <path d="M0 0H8L4 4L18 18L22 14V22H14L18 18L4 4L0 8V0Z" fill="none" stroke="black"/>
    </svg>
  ),
  notAllowed: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <circle cx="12" cy="12" r="10" fill="white" stroke="black" strokeWidth="1"/>
      <circle cx="12" cy="12" r="8" fill="none" stroke="#c00" strokeWidth="2"/>
      <line x1="5" y1="5" x2="19" y2="19" stroke="#c00" strokeWidth="2"/>
    </svg>
  ),
  wait: (
    <svg width="18" height="28" viewBox="0 0 18 28" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M0 0H18V4H16V7L13 11V14L16 18V24H18V28H0V24H2V18L5 14V11L2 7V4H0V0Z" fill="white"/>
      <path d="M0 0H18V4H16V7L13 11V14L16 18V24H18V28H0V24H2V18L5 14V11L2 7V4H0V0Z" fill="none" stroke="black"/>
      <path d="M5 6H13L9 12L5 6Z" fill="#808080"/>
      <path d="M5 22H13L9 16L5 22Z" fill="#808080"/>
    </svg>
  ),
  help: (
    <svg width="24" height="28" viewBox="0 0 24 28" fill="none" xmlns="http://www.w3.org/2000/svg" style={{imageRendering: 'pixelated'}}>
      <path d="M2 2V24L6 20L9 27L13 25L10 18H16L2 2Z" fill="white"/>
      <path d="M2 2V24L6 20L9 27L13 25L10 18H16L2 2Z" fill="none" stroke="black"/>
      <circle cx="18" cy="8" r="5" fill="white" stroke="black"/>
      <text x="16" y="11" fontSize="8" fontWeight="bold" fontFamily="sans-serif">?</text>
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
