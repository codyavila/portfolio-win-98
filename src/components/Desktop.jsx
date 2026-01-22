import { useState, useRef, useEffect } from 'react'
import DesktopIcon from './DesktopIcon'

const GRID_SIZE = 80
const ICON_MARGIN = 6
const DEFAULT_ICON_SIZE = { width: 75, height: 72 }

function Desktop({ icons, onIconDoubleClick, onContextMenu }) {
  const desktopRef = useRef(null)
  const dragRef = useRef(null)
  const iconSizeRef = useRef(DEFAULT_ICON_SIZE)
  const suppressClickClearRef = useRef(false)
  
  // Use refs as the source of truth, state just for re-renders
  const iconPositionsRef = useRef(
    icons.reduce((acc, icon, index) => {
      acc[icon.id] = { x: ICON_MARGIN, y: ICON_MARGIN + index * GRID_SIZE }
      return acc
    }, {})
  )
  const selectedIconsRef = useRef([])
  
  // State just to trigger re-renders
  const [, forceRender] = useState(0)
  const rerender = () => forceRender(n => n + 1)

  const snapToGrid = (x, y) => ({
    x: Math.round(x / GRID_SIZE) * GRID_SIZE + ICON_MARGIN,
    y: Math.round(y / GRID_SIZE) * GRID_SIZE + ICON_MARGIN
  })

  const getDesktopPoint = (e) => {
    const rect = desktopRef.current.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, rect }
  }

  const getDisplayPosition = (iconId) => {
    const drag = dragRef.current
    if (drag?.type === 'icons' && drag.iconIds.includes(iconId)) {
      const start = drag.startPositions[iconId]
      return {
        x: start.x + (drag.deltaX || 0),
        y: start.y + (drag.deltaY || 0)
      }
    }
    return iconPositionsRef.current[iconId]
  }

  const getIconBounds = (iconId) => {
    const pos = getDisplayPosition(iconId)
    if (!pos) return null

    const { width, height } = iconSizeRef.current
    return {
      left: pos.x,
      top: pos.y,
      right: pos.x + width,
      bottom: pos.y + height
    }
  }

  // Create stable handlers once
  const handlersRef = useRef(null)
  if (!handlersRef.current) {
    const onMouseMove = (e) => {
      const drag = dragRef.current
      if (!drag || !desktopRef.current) return

      const rect = desktopRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      if (drag.type === 'selection') {
        const newBox = {
          left: Math.min(drag.startX, x),
          top: Math.min(drag.startY, y),
          width: Math.abs(x - drag.startX),
          height: Math.abs(y - drag.startY)
        }
        drag.selectionBox = newBox

        // Use logical positions so lasso tracks where icons actually are now
        const selectedIds = icons.map(icon => {
          const bounds = getIconBounds(icon.id)
          if (!bounds) return null

          const intersects =
            bounds.left < newBox.left + newBox.width &&
            bounds.right > newBox.left &&
            bounds.top < newBox.top + newBox.height &&
            bounds.bottom > newBox.top

          return intersects ? icon.id : null
        }).filter(Boolean)

        selectedIconsRef.current = selectedIds
        rerender()
      } 
      else if (drag.type === 'icons') {
        drag.deltaX = x - drag.startX
        drag.deltaY = y - drag.startY
        rerender()
      }
    }

    const onMouseUp = () => {
      const drag = dragRef.current
      
      if (drag?.type === 'icons' && desktopRef.current) {
        const rect = desktopRef.current.getBoundingClientRect()
        const maxX = rect.width - GRID_SIZE
        const maxY = rect.height - GRID_SIZE
        const { deltaX = 0, deltaY = 0 } = drag

        // Update ref directly - this is immediate, no waiting for re-render
        drag.iconIds.forEach(id => {
          const start = drag.startPositions[id]
          const snapped = snapToGrid(start.x + deltaX, start.y + deltaY)
          snapped.x = Math.max(ICON_MARGIN, Math.min(snapped.x, maxX))
          snapped.y = Math.max(ICON_MARGIN, Math.min(snapped.y, maxY))
          iconPositionsRef.current[id] = snapped
        })
      }
      
      if (drag?.type === 'selection') {
        suppressClickClearRef.current = true
      }

      dragRef.current = null
      
      document.removeEventListener('mousemove', handlersRef.current.onMouseMove)
      document.removeEventListener('mouseup', handlersRef.current.onMouseUp)
      
      rerender()
    }

    handlersRef.current = { onMouseMove, onMouseUp }
  }

  const handleDesktopMouseDown = (e) => {
    if (e.target.closest('.desktop-icon') || e.button !== 0) return

    const { x, y } = getDesktopPoint(e)

    if (!(e.ctrlKey || e.metaKey)) {
      selectedIconsRef.current = []
    }
    
    dragRef.current = { 
      type: 'selection', 
      startX: x, 
      startY: y,
      selectionBox: { left: x, top: y, width: 0, height: 0 }
    }
    rerender()

    document.addEventListener('mousemove', handlersRef.current.onMouseMove)
    document.addEventListener('mouseup', handlersRef.current.onMouseUp)
  }

  const handleIconMouseDown = (iconId, e) => {
    if (e.button !== 0) return
    e.stopPropagation()

    const { x, y } = getDesktopPoint(e)
    const positions = iconPositionsRef.current
    const selected = selectedIconsRef.current

    let iconIds = selected.includes(iconId) ? [...selected] : [iconId]

    if (!selected.includes(iconId)) {
      if (e.ctrlKey || e.metaKey) {
        iconIds = [...selected, iconId]
      } else {
        iconIds = [iconId]
      }
      selectedIconsRef.current = iconIds
    }

    const startPositions = {}
    iconIds.forEach(id => {
      startPositions[id] = { ...positions[id] }
    })

    dragRef.current = {
      type: 'icons',
      iconIds,
      startPositions,
      startX: x,
      startY: y,
      deltaX: 0,
      deltaY: 0
    }
    rerender()

    document.addEventListener('mousemove', handlersRef.current.onMouseMove)
    document.addEventListener('mouseup', handlersRef.current.onMouseUp)
  }

  const handleDesktopClick = (e) => {
    if (suppressClickClearRef.current) {
      suppressClickClearRef.current = false
      return
    }

    if (!e.target.closest('.desktop-icon') && !dragRef.current) {
      selectedIconsRef.current = []
      rerender()
    }
  }

  // Get current values for render
  const drag = dragRef.current
  const selectionBox = drag?.type === 'selection' ? drag.selectionBox : null
  const selectedIcons = selectedIconsRef.current

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (handlersRef.current) {
        document.removeEventListener('mousemove', handlersRef.current.onMouseMove)
        document.removeEventListener('mouseup', handlersRef.current.onMouseUp)
      }
    }
  }, [])

  // Measure icon size so selection uses current dimensions
  useEffect(() => {
    const measure = () => {
      const el = desktopRef.current?.querySelector('.desktop-icon')
      if (el) {
        iconSizeRef.current = {
          width: el.offsetWidth,
          height: el.offsetHeight
        }
      }
    }

    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [icons.length])

  // Prevent native drag on the entire desktop
  const preventNativeDrag = (e) => {
    e.preventDefault()
    return false
  }

  return (
    <div
      ref={desktopRef}
      className="desktop-icons"
      onMouseDown={handleDesktopMouseDown}
      onClick={handleDesktopClick}
      onContextMenu={onContextMenu}
      onDragStart={preventNativeDrag}
      onDragOver={preventNativeDrag}
    >
      {icons.map(icon => {
        const pos = getDisplayPosition(icon.id)
        const isDragging = drag?.type === 'icons' && drag.iconIds.includes(icon.id)

        return (
          <DesktopIcon
            key={icon.id}
            icon={icon}
            isSelected={selectedIcons.includes(icon.id)}
            isDragging={isDragging}
            position={pos}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={() => onIconDoubleClick(icon.id)}
            onMouseDown={(e) => handleIconMouseDown(icon.id, e)}
          />
        )
      })}

      {drag?.type === 'icons' && drag.iconIds.map(iconId => {
        const pos = getDisplayPosition(iconId)
        const snapped = snapToGrid(pos.x, pos.y)
        return (
          <div
            key={`preview-${iconId}`}
            className="grid-preview"
            style={{ left: snapped.x, top: snapped.y }}
          />
        )
      })}

      {selectionBox && selectionBox.width > 0 && selectionBox.height > 0 && (
        <div
          className="selection-box"
          style={{
            left: selectionBox.left,
            top: selectionBox.top,
            width: selectionBox.width,
            height: selectionBox.height
          }}
        />
      )}
    </div>
  )
}

export default Desktop
