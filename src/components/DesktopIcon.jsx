function DesktopIcon({ icon, isSelected, isDragging, position, onClick, onDoubleClick, onMouseDown }) {
  // Check if icon is a path/URL (SVG) or an emoji
  const isImageIcon = icon.icon && (icon.icon.includes('/') || icon.icon.includes('.svg'))
  
  // Prevent native drag behavior
  const preventDrag = (e) => {
    e.preventDefault()
    return false
  }
  
  return (
    <div 
      className={`desktop-icon ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
      data-icon-id={icon.id}
      style={{
        position: 'absolute',
        left: position?.x || 0,
        top: position?.y || 0
      }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onMouseDown={onMouseDown}
      onDragStart={preventDrag}
      draggable={false}
    >
      {isImageIcon ? (
        <img 
          src={icon.icon} 
          alt={icon.label}
          className="icon-image"
          draggable={false}
          onDragStart={preventDrag}
        />
      ) : (
        <div className="icon-image" style={{ fontSize: '32px', lineHeight: 1 }}>
          {icon.icon}
        </div>
      )}
      <span className="icon-label">{icon.label}</span>
    </div>
  )
}

export default DesktopIcon
