import { useState, useEffect, useLayoutEffect, useRef } from 'react'

function ContextMenu({ x, y, items, onClose }) {
  const menuRef = useRef(null)
  const [submenuOpen, setSubmenuOpen] = useState(null)
  const [adjustedPosition, setAdjustedPosition] = useState(null) // Start with null to hide initially
  const [isPositioned, setIsPositioned] = useState(false)

  // Use useLayoutEffect to calculate position BEFORE browser paints (prevents jump)
  useLayoutEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect()
      
      // Get the parent element bounds (the .desktop div where this is rendered)
      const parent = menuRef.current.parentElement
      const parentRect = parent?.getBoundingClientRect() || { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
      
      // Calculate position relative to parent for absolute positioning
      let newX = x - parentRect.left
      let newY = y - parentRect.top

      // Keep menu within parent bounds
      if (newX + rect.width > parentRect.width) {
        newX = parentRect.width - rect.width - 5
      }
      if (newY + rect.height > parentRect.height - 28) { // Account for taskbar
        newY = parentRect.height - rect.height - 33
      }
      
      // Ensure menu doesn't go off the left/top edge
      if (newX < 0) newX = 5
      if (newY < 0) newY = 5

      setAdjustedPosition({ x: newX, y: newY })
      setIsPositioned(true)
    }
  }, [x, y])

  // Close on click outside
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose()
      }
    }

    // Delay adding the listener to prevent immediate close
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClick)
    }, 0)
    
    return () => {
      clearTimeout(timer)
      document.removeEventListener('mousedown', handleClick)
    }
  }, [onClose])

  const handleItemClick = (item, e) => {
    e.stopPropagation()
    if (item.disabled) return
    if (item.action) {
      item.action()
    }
    onClose()
  }

  return (
    <div
      ref={menuRef}
      style={{
        position: 'absolute',
        left: adjustedPosition?.x ?? 0,
        top: adjustedPosition?.y ?? 0,
        backgroundColor: '#c0c0c0',
        border: '2px solid',
        borderColor: '#ffffff #808080 #808080 #ffffff',
        boxShadow: '2px 2px 0 #000000',
        zIndex: 900, // Below CRT effects (995+) so it receives CRT treatment
        minWidth: '150px',
        padding: '2px 0',
        // Hide until position is calculated to prevent jump
        visibility: isPositioned ? 'visible' : 'hidden'
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {items.map((item, index) => (
        item.separator ? (
          <div 
            key={index}
            style={{
              height: '1px',
              backgroundColor: '#808080',
              margin: '3px 2px',
              borderBottom: '1px solid #ffffff'
            }}
          />
        ) : (
          <ContextMenuItem
            key={index}
            item={item}
            onClick={(e) => handleItemClick(item, e)}
            onSubmenuOpen={() => setSubmenuOpen(index)}
            onSubmenuClose={() => setSubmenuOpen(null)}
            isSubmenuOpen={submenuOpen === index}
          />
        )
      ))}
    </div>
  )
}

function ContextMenuItem({ item, onClick, onSubmenuOpen, onSubmenuClose, isSubmenuOpen }) {
  const [isHovered, setIsHovered] = useState(false)
  const itemRef = useRef(null)
  const submenuRef = useRef(null)
  const [submenuPosition, setSubmenuPosition] = useState({ left: '100%', right: 'auto' })
  const [isSubmenuPositioned, setIsSubmenuPositioned] = useState(false)

  const handleMouseEnter = () => {
    setIsHovered(true)
    if (item.submenu) {
      onSubmenuOpen()
    }
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    if (item.submenu) {
      onSubmenuClose()
      // Reset positioning state when submenu closes
      setIsSubmenuPositioned(false)
      setSubmenuPosition({ left: '100%', right: 'auto' })
    }
  }

  // Check if submenu overflows and flip to other side if needed
  useLayoutEffect(() => {
    if (isSubmenuOpen && submenuRef.current && itemRef.current) {
      const submenuRect = submenuRef.current.getBoundingClientRect()
      const itemRect = itemRef.current.getBoundingClientRect()
      
      // Check if submenu overflows right edge of viewport
      if (submenuRect.right > window.innerWidth) {
        // Position to the left of the parent menu
        setSubmenuPosition({ left: 'auto', right: '100%' })
      } else {
        setSubmenuPosition({ left: '100%', right: 'auto' })
      }
      setIsSubmenuPositioned(true)
    }
  }, [isSubmenuOpen])

  return (
    <div
      ref={itemRef}
      style={{ position: 'relative' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        onClick={item.submenu ? undefined : onClick}
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '4px 20px 4px 20px',
          fontSize: '11px',
          cursor: item.disabled ? 'default' : 'pointer',
          color: item.disabled ? '#808080' : isHovered ? '#ffffff' : '#000000',
          backgroundColor: isHovered && !item.disabled ? '#000080' : 'transparent',
          whiteSpace: 'nowrap',
        }}
      >
        {item.checked && (
          <span style={{ position: 'absolute', left: '6px' }}>✓</span>
        )}
        <span style={{ flex: 1 }}>{item.label}</span>
        {item.shortcut && (
          <span style={{ marginLeft: '16px', color: item.disabled ? '#808080' : 'inherit' }}>
            {item.shortcut}
          </span>
        )}
        {item.submenu && (
          <span style={{ marginLeft: '8px', fontSize: '8px' }}>▶</span>
        )}
      </div>

      {/* Submenu */}
      {isSubmenuOpen && item.submenu && (
        <div
          ref={submenuRef}
          style={{
            position: 'absolute',
            left: submenuPosition.left,
            right: submenuPosition.right,
            top: '-2px',
            backgroundColor: '#c0c0c0',
            border: '2px solid',
            borderColor: '#ffffff #808080 #808080 #ffffff',
            boxShadow: '2px 2px 0 #000000',
            minWidth: '130px',
            padding: '2px 0',
            zIndex: 901, // Just above parent menu, still below CRT effects
            visibility: isSubmenuPositioned ? 'visible' : 'hidden'
          }}
        >
          {item.submenu.map((subitem, subindex) => (
            subitem.separator ? (
              <div 
                key={subindex}
                style={{
                  height: '1px',
                  backgroundColor: '#808080',
                  margin: '3px 2px',
                  borderBottom: '1px solid #ffffff'
                }}
              />
            ) : (
              <SubmenuItem key={subindex} item={subitem} />
            )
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
      onClick={item.disabled ? undefined : item.action}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '4px 20px 4px 20px',
        fontSize: '11px',
        cursor: item.disabled ? 'default' : 'pointer',
        color: item.disabled ? '#808080' : isHovered ? '#ffffff' : '#000000',
        backgroundColor: isHovered && !item.disabled ? '#000080' : 'transparent',
        whiteSpace: 'nowrap',
      }}
    >
      {item.label}
    </div>
  )
}

export default ContextMenu
