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
      style={{ 
        display: 'flex',
        flexDirection: 'row',
        padding: '2px 0', 
        borderBottom: '1px solid #808080',
        backgroundColor: '#c0c0c0',
        flexShrink: 0,
        position: 'relative'
      }}
    >
      {menus.map((menu, index) => (
        <div key={menu.label} style={{ position: 'relative' }}>
          <span 
            onClick={() => handleMenuClick(index)}
            onMouseEnter={() => setHoveredMenu(index)}
            onMouseLeave={() => setHoveredMenu(null)}
            style={{ 
              padding: '4px 10px', 
              fontSize: '14px', 
              cursor: 'default',
              backgroundColor: openMenu === index 
                ? '#000080' 
                : hoveredMenu === index 
                  ? '#000080' 
                  : 'transparent',
              color: (openMenu === index || hoveredMenu === index) ? '#ffffff' : '#000000',
              display: 'inline-block'
            }}
          >
            <u>{menu.label[0]}</u>{menu.label.slice(1)}
          </span>
          
          {openMenu === index && menu.items && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              backgroundColor: '#c0c0c0',
              border: '2px solid',
              borderColor: '#ffffff #808080 #808080 #ffffff',
              boxShadow: '2px 2px 0 #000000',
              zIndex: 1000,
              minWidth: '180px'
            }}>
              {menu.items.map((item, itemIndex) => (
                item.separator ? (
                  <div 
                    key={itemIndex}
                    style={{
                      height: '1px',
                      backgroundColor: '#808080',
                      margin: '4px 2px',
                      borderBottom: '1px solid #ffffff'
                    }}
                  />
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
      style={{
        padding: '6px 24px',
        fontSize: '14px',
        cursor: item.disabled ? 'default' : 'pointer',
        color: item.disabled 
          ? '#808080' 
          : isHovered 
            ? '#ffffff' 
            : '#000000',
        backgroundColor: (!item.disabled && isHovered) ? '#000080' : 'transparent',
        whiteSpace: 'nowrap',
        display: 'flex',
        justifyContent: 'space-between'
      }}
    >
      <span>{item.label}</span>
      {item.shortcut && (
        <span style={{ marginLeft: '20px' }}>
          {item.shortcut}
        </span>
      )}
    </div>
  )
}

export default MenuBar
