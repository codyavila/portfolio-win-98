import { useState, useRef, useEffect } from 'react'

function MenuBar({ menus }) {
  const [openMenu, setOpenMenu] = useState(null)
  const [hoveredMenu, setHoveredMenu] = useState(null)
  const menuBarRef = useRef(null)

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target)) {
        setOpenMenu(null)
      }
    }

    if (openMenu !== null) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [openMenu])

  const handleMenuClick = (index) => {
    setOpenMenu(openMenu === index ? null : index)
  }

  const handleItemClick = (action) => {
    setOpenMenu(null)
    if (action) {
      action()
    }
  }

  return (
    <div 
      ref={menuBarRef}
      role="menubar" 
      className="win98-menubar"
    >
      {menus.map((menu, index) => (
        <div key={menu.label} className="win98-menu-item">
          <span 
            onClick={() => handleMenuClick(index)}
            onMouseEnter={() => {
              setHoveredMenu(index)
              // If another menu is open, switch to this one on hover
              if (openMenu !== null && openMenu !== index) {
                setOpenMenu(index)
              }
            }}
            onMouseLeave={() => setHoveredMenu(null)}
            className={`win98-menu-label ${openMenu === index ? 'active' : ''} ${hoveredMenu === index ? 'hovered' : ''}`}
          >
            <u>{menu.label[0]}</u>{menu.label.slice(1)}
          </span>
          
          {openMenu === index && menu.items && (
            <div className="win98-dropdown">
              {menu.items.map((item, itemIndex) => (
                item.separator ? (
                  <div key={itemIndex} className="win98-menu-separator" />
                ) : (
                  <MenuItem 
                    key={itemIndex}
                    item={item}
                    onClick={() => handleItemClick(item.action)}
                  />
                )
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// Separate component for menu items to handle hover state properly
function MenuItem({ item, onClick }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      onClick={item.disabled ? undefined : onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`win98-dropdown-item ${item.disabled ? 'disabled' : ''} ${!item.disabled && isHovered ? 'hovered' : ''}`}
    >
      <span>{item.label}</span>
      {item.shortcut && (
        <span className="win98-shortcut">{item.shortcut}</span>
      )}
    </div>
  )
}

export default MenuBar
