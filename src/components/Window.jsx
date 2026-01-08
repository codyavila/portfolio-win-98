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
    
    // Store initial values in a ref to avoid stale closure issues
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startWidth: size.width,
      startHeight: size.height,
      startPosX: position.x,
      startPosY: position.y,
      direction
    }

    const handleMouseMove = (moveEvent) => {
      if (!resizeRef.current) return
      
      const { startX, startY, startWidth, startHeight, startPosX, startPosY, direction } = resizeRef.current
      
      const deltaX = moveEvent.clientX - startX
      const deltaY = moveEvent.clientY - startY

      let newWidth = startWidth
      let newHeight = startHeight
      let newX = startPosX
      let newY = startPosY

      // Handle different resize directions
      if (direction.includes('e')) {
        newWidth = Math.max(250, startWidth + deltaX)
      }
      if (direction.includes('w')) {
        const proposedWidth = startWidth - deltaX
        if (proposedWidth >= 250) {
          newWidth = proposedWidth
          newX = startPosX + deltaX
        } else {
          newWidth = 250
          newX = startPosX + (startWidth - 250)
        }
      }
      if (direction.includes('s')) {
        newHeight = Math.max(150, startHeight + deltaY)
      }
      if (direction.includes('n')) {
        const proposedHeight = startHeight - deltaY
        if (proposedHeight >= 150) {
          newHeight = proposedHeight
          newY = startPosY + deltaY
        } else {
          newHeight = 150
          newY = startPosY + (startHeight - 150)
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
      handle=".title-bar"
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
          className="window" 
          style={{ 
            width: displaySize.width, 
            height: displaySize.height,
            maxWidth: isMaximized ? '100%' : '90vw',
            maxHeight: isMaximized ? '100%' : 'calc(100vh - 60px)'
          }}
        >
          <div 
            className={`title-bar ${!isActive ? 'inactive' : ''}`}
            onDoubleClick={handleTitleBarDoubleClick}
          >
            <div className="title-bar-text">
            {icon && (
              icon.includes('/') || icon.includes('.svg') ? (
                <img 
                  src={icon} 
                  alt="" 
                  style={{ 
                    width: '20px', 
                    height: '20px', 
                    marginRight: '6px', 
                    imageRendering: 'pixelated',
                    verticalAlign: 'middle'
                  }} 
                />
              ) : (
                <span style={{ marginRight: '6px' }}>{icon}</span>
              )
            )}
              {title}
            </div>
            <div className="title-bar-controls">
              <button 
                aria-label="Minimize" 
                onClick={(e) => {
                  e.stopPropagation()
                  onMinimize()
                }}
              ></button>
              <button 
                aria-label="Maximize" 
                onClick={(e) => {
                  e.stopPropagation()
                  onMaximize()
                }}
              ></button>
              <button 
                aria-label="Close" 
                onClick={(e) => {
                  e.stopPropagation()
                  onClose()
                }}
              ></button>
            </div>
          </div>
          <div className="window-body">
            {children}
          </div>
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
