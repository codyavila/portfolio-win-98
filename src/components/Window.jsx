import Draggable from 'react-draggable'
import { useRef, useCallback, useState } from 'react'

function Window({ 
  id, 
  title, 
  icon, 
  isActive, 
  position, 
  size,
  isMaximized,
  isMinimizing,
  isRestoring,
  onClose, 
  onMinimize,
  onMaximize,
  onFocus,
  onDragStop,
  onResize,
  children 
}) {
  const nodeRef = useRef(null)
  const resizeRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleDragStart = () => {
    onFocus()
  }

  const handleDrag = () => {
    // Only set dragging once actual movement happens (not just mousedown)
    if (!isDragging) {
      setIsDragging(true)
    }
  }

  const handleDragStop = (e, data) => {
    setIsDragging(false)
    if (!isMaximized) {
      onDragStop({ x: data.x, y: data.y })
    }
  }

  const handleResizeStart = useCallback((e, direction) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Get parent bounds for constraining resize
    const parent = nodeRef.current?.parentElement
    const parentRect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight }
    const parentWidth = parentRect.width
    const parentHeight = parentRect.height
    
    // Store initial values in a ref to avoid stale closure issues
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startWidth: size.width,
      startHeight: size.height,
      startPosX: position.x,
      startPosY: position.y,
      direction,
      parentWidth,
      parentHeight
    }

    const handleMouseMove = (moveEvent) => {
      if (!resizeRef.current) return
      
      const { startX, startY, startWidth, startHeight, startPosX, startPosY, direction, parentWidth, parentHeight } = resizeRef.current
      
      const deltaX = moveEvent.clientX - startX
      const deltaY = moveEvent.clientY - startY

      let newWidth = startWidth
      let newHeight = startHeight
      let newX = startPosX
      let newY = startPosY

      // Handle different resize directions with bounds checking
      if (direction.includes('e')) {
        // East: limit so right edge doesn't exceed parent width
        const maxWidth = parentWidth - startPosX
        newWidth = Math.min(maxWidth, Math.max(200, startWidth + deltaX))
      }
      if (direction.includes('w')) {
        const proposedWidth = startWidth - deltaX
        const proposedX = startPosX + deltaX
        // West: limit so left edge doesn't go below 0
        if (proposedX >= 0 && proposedWidth >= 200) {
          newWidth = proposedWidth
          newX = proposedX
        } else if (proposedX < 0) {
          // Hit left boundary
          newX = 0
          newWidth = startWidth + startPosX
        } else {
          newWidth = 200
          newX = startPosX + (startWidth - 200)
        }
      }
      if (direction.includes('s')) {
        // South: limit so bottom edge doesn't exceed parent height
        const maxHeight = parentHeight - startPosY
        newHeight = Math.min(maxHeight, Math.max(120, startHeight + deltaY))
      }
      if (direction.includes('n')) {
        const proposedHeight = startHeight - deltaY
        const proposedY = startPosY + deltaY
        // North: limit so top edge doesn't go below 0
        if (proposedY >= 0 && proposedHeight >= 120) {
          newHeight = proposedHeight
          newY = proposedY
        } else if (proposedY < 0) {
          // Hit top boundary
          newY = 0
          newHeight = startHeight + startPosY
        } else {
          newHeight = 120
          newY = startPosY + (startHeight - 120)
        }
      }

      onResize({ width: newWidth, height: newHeight })
      if (direction.includes('w') || direction.includes('n')) {
        onDragStop({ x: newX, y: newY })
      }
    }

    const handleMouseUp = () => {
      resizeRef.current = null
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [size.width, size.height, position.x, position.y, onResize, onDragStop])

  const handleTitleBarDoubleClick = () => {
    onMaximize()
  }

  // When maximized, use full size and 0,0 position
  const displayPosition = isMaximized ? { x: 0, y: 0 } : position
  const displaySize = isMaximized 
    ? { width: '100%', height: '100%' } 
    : { width: size.width, height: size.height }

  return (
    <Draggable
      nodeRef={nodeRef}
      handle=".win98-title-bar"
      position={displayPosition}
      onStart={handleDragStart}
      onDrag={handleDrag}
      onStop={handleDragStop}
      bounds="parent"
      disabled={isMaximized}
    >
      <div 
        ref={nodeRef}
        className={`window-wrapper ${isActive ? 'active' : ''} ${isMaximized ? 'maximized' : ''} ${isMinimizing ? 'minimizing' : ''} ${isRestoring ? 'restoring' : ''} ${isDragging ? 'dragging' : ''}`}
        onClick={onFocus}
        style={isMaximized ? { width: '100%', height: '100%' } : {}}
      >
        <div 
          className={`win98-window ${isActive ? 'active' : 'inactive'}`}
          style={{ 
            width: displaySize.width, 
            height: displaySize.height,
            maxWidth: isMaximized ? '100%' : '90vw',
            maxHeight: isMaximized ? '100%' : 'calc(100vh - 60px)'
          }}
        >
          {/* Outer bevel - the classic Win98 3D effect */}
          <div className="win98-window-outer">
            {/* Inner window frame */}
            <div className="win98-window-inner">
              {/* Title bar */}
              <div 
                className={`win98-title-bar ${isActive ? 'active' : 'inactive'}`}
                onDoubleClick={handleTitleBarDoubleClick}
              >
                {/* Window icon */}
                <div className="win98-title-icon">
                  {icon && (
                    icon.includes('/') || icon.includes('.svg') ? (
                      <img src={icon} alt="" draggable={false} style={{ width: '14px', height: '14px' }} />
                    ) : (
                      <span className="win98-title-icon-emoji">{icon}</span>
                    )
                  )}
                </div>
                
                {/* Title text */}
                <div className="win98-title-text">
                  {title}
                </div>
                
                {/* Window controls - custom styling, not using 98.css */}
                <div className="win98-title-controls">
                  <button 
                    className="win98-title-btn win98-btn-minimize"
                    type="button"
                    title="Minimize"
                    onClick={(e) => {
                      e.stopPropagation()
                      onMinimize()
                    }}
                  />
                  <button 
                    className={`win98-title-btn ${isMaximized ? 'win98-btn-restore' : 'win98-btn-maximize'}`}
                    type="button"
                    title={isMaximized ? "Restore" : "Maximize"}
                    onClick={(e) => {
                      e.stopPropagation()
                      onMaximize()
                    }}
                  />
                  <button 
                    className="win98-title-btn win98-btn-close"
                    type="button"
                    title="Close"
                    onClick={(e) => {
                      e.stopPropagation()
                      onClose()
                    }}
                  />
                </div>
              </div>
              
              {/* Window body with inset border */}
              <div className="win98-window-body">
                {children}
              </div>
            </div>
          </div>
          
          {/* Resize gripper - only when not maximized */}
          {!isMaximized && (
            <div 
              className="win98-resize-gripper"
              onMouseDown={(e) => handleResizeStart(e, 'se')}
            >
              <svg width="12" height="12" viewBox="0 0 12 12">
                {/* Diagonal grip pattern - light dots */}
                <rect x="10" y="6" width="2" height="2" fill="#ffffff"/>
                <rect x="6" y="10" width="2" height="2" fill="#ffffff"/>
                <rect x="10" y="10" width="2" height="2" fill="#ffffff"/>
                <rect x="6" y="6" width="2" height="2" fill="#ffffff"/>
                <rect x="2" y="10" width="2" height="2" fill="#ffffff"/>
                {/* Dark shadows */}
                <rect x="8" y="4" width="2" height="2" fill="#808080"/>
                <rect x="4" y="8" width="2" height="2" fill="#808080"/>
                <rect x="8" y="8" width="2" height="2" fill="#808080"/>
                <rect x="4" y="4" width="2" height="2" fill="#808080"/>
                <rect x="0" y="8" width="2" height="2" fill="#808080"/>
              </svg>
            </div>
          )}
        </div>

        {/* Resize handles - only show when not maximized */}
        {!isMaximized && (
          <>
            <div 
              className="resize-handle resize-n" 
              onMouseDown={(e) => handleResizeStart(e, 'n')}
            />
            <div 
              className="resize-handle resize-s" 
              onMouseDown={(e) => handleResizeStart(e, 's')}
            />
            <div 
              className="resize-handle resize-e" 
              onMouseDown={(e) => handleResizeStart(e, 'e')}
            />
            <div 
              className="resize-handle resize-w" 
              onMouseDown={(e) => handleResizeStart(e, 'w')}
            />
            <div 
              className="resize-handle resize-ne" 
              onMouseDown={(e) => handleResizeStart(e, 'ne')}
            />
            <div 
              className="resize-handle resize-nw" 
              onMouseDown={(e) => handleResizeStart(e, 'nw')}
            />
            <div 
              className="resize-handle resize-se" 
              onMouseDown={(e) => handleResizeStart(e, 'se')}
            />
            <div 
              className="resize-handle resize-sw" 
              onMouseDown={(e) => handleResizeStart(e, 'sw')}
            />
          </>
        )}
      </div>
    </Draggable>
  )
}

export default Window
