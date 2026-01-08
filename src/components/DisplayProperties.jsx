import { useState } from 'react'

const WALLPAPERS = [
  { id: 'teal', name: '(None)', color: '#008080', type: 'solid' },
  { id: 'clouds', name: 'Clouds', gradient: 'linear-gradient(180deg, #87CEEB 0%, #E0F6FF 50%, #87CEEB 100%)', type: 'gradient' },
  { id: 'forest', name: 'Forest', gradient: 'linear-gradient(180deg, #2d5a27 0%, #1a3518 50%, #0d1f0a 100%)', type: 'gradient' },
  { id: 'sunset', name: 'Sunset', gradient: 'linear-gradient(180deg, #ff7e5f 0%, #feb47b 50%, #ffcc70 100%)', type: 'gradient' },
  { id: 'ocean', name: 'Ocean', gradient: 'linear-gradient(180deg, #1a3a5c 0%, #2d6187 50%, #4a8db7 100%)', type: 'gradient' },
  { id: 'purple', name: 'Purple Haze', gradient: 'linear-gradient(180deg, #2d1b4e 0%, #4a2c7a 50%, #6b3fa0 100%)', type: 'gradient' },
  { id: 'matrix', name: 'Matrix', color: '#001100', type: 'solid' },
  { id: 'black', name: 'Black', color: '#000000', type: 'solid' },
  { id: 'blue', name: 'Blue', color: '#000080', type: 'solid' },
  { id: 'silver', name: 'Silver', color: '#c0c0c0', type: 'solid' },
  { 
    id: 'pattern1', 
    name: 'Bricks', 
    pattern: `repeating-linear-gradient(
      90deg,
      #8b4513 0px,
      #8b4513 30px,
      #654321 30px,
      #654321 32px
    ),
    repeating-linear-gradient(
      0deg,
      #8b4513 0px,
      #8b4513 15px,
      #654321 15px,
      #654321 17px
    )`,
    type: 'pattern' 
  },
  { 
    id: 'pattern2', 
    name: 'Tiles', 
    pattern: `repeating-conic-gradient(
      #c0c0c0 0deg 90deg,
      #a0a0a0 90deg 180deg
    )`,
    patternSize: '20px 20px',
    type: 'pattern' 
  },
]

function DisplayProperties({ currentWallpaper, onWallpaperChange, onClose }) {
  const [selectedWallpaper, setSelectedWallpaper] = useState(currentWallpaper)
  const [activeTab, setActiveTab] = useState('background')

  const handleApply = () => {
    onWallpaperChange(selectedWallpaper)
  }

  const handleOK = () => {
    onWallpaperChange(selectedWallpaper)
    onClose()
  }

  const getPreviewStyle = (wallpaper) => {
    const wp = WALLPAPERS.find(w => w.id === wallpaper) || WALLPAPERS[0]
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

  return (
    <div style={{ 
      padding: '12px', 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      fontFamily: "'W95FA', 'MS Sans Serif', Arial, sans-serif",
    }}>
      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        borderBottom: '1px solid #808080',
        marginBottom: '-1px',
      }}>
        {['Background', 'Screen Saver', 'Appearance'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab.toLowerCase().replace(' ', '-'))}
            style={{
              padding: '6px 16px',
              border: '2px solid',
              borderColor: activeTab === tab.toLowerCase().replace(' ', '-') 
                ? '#ffffff #808080 #c0c0c0 #ffffff' 
                : '#c0c0c0 #c0c0c0 #808080 #c0c0c0',
              backgroundColor: activeTab === tab.toLowerCase().replace(' ', '-') 
                ? '#c0c0c0' 
                : '#b0b0b0',
              marginRight: '2px',
              marginBottom: activeTab === tab.toLowerCase().replace(' ', '-') ? '-2px' : '0',
              zIndex: activeTab === tab.toLowerCase().replace(' ', '-') ? 1 : 0,
              position: 'relative',
              fontFamily: 'inherit',
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ 
        flex: 1, 
        border: '2px solid',
        borderColor: '#ffffff #808080 #808080 #ffffff',
        padding: '16px',
        backgroundColor: '#c0c0c0',
      }}>
        {activeTab === 'background' && (
          <div style={{ display: 'flex', gap: '20px', height: '100%' }}>
            {/* Preview Monitor */}
            <div style={{ 
              flex: '0 0 200px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}>
              <div style={{
                width: '160px',
                height: '120px',
                border: '8px solid #2a2a2a',
                borderRadius: '4px',
                boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)',
                ...getPreviewStyle(selectedWallpaper),
              }}>
                {/* Mini window preview */}
                <div style={{
                  width: '60px',
                  height: '40px',
                  margin: '30px auto',
                  backgroundColor: '#c0c0c0',
                  border: '2px solid',
                  borderColor: '#ffffff #808080 #808080 #ffffff',
                }}>
                  <div style={{
                    height: '12px',
                    background: 'linear-gradient(90deg, #000080, #1084d0)',
                  }}></div>
                </div>
              </div>
              <div style={{
                width: '180px',
                height: '15px',
                backgroundColor: '#2a2a2a',
                borderRadius: '0 0 4px 4px',
                marginTop: '-2px',
              }}></div>
              <span style={{ marginTop: '8px', fontSize: '12px' }}>Monitor</span>
            </div>

            {/* Wallpaper Selection */}
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                Wallpaper:
              </label>
              <div style={{
                height: '180px',
                border: '2px solid',
                borderColor: '#808080 #ffffff #ffffff #808080',
                backgroundColor: '#ffffff',
                overflow: 'auto',
              }}>
                {WALLPAPERS.map((wp) => (
                  <div
                    key={wp.id}
                    onClick={() => setSelectedWallpaper(wp.id)}
                    style={{
                      padding: '4px 8px',
                      backgroundColor: selectedWallpaper === wp.id ? '#000080' : 'transparent',
                      color: selectedWallpaper === wp.id ? '#ffffff' : '#000000',
                      cursor: 'pointer',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <div style={{
                      width: '16px',
                      height: '16px',
                      border: '1px solid #808080',
                      ...getPreviewStyle(wp.id),
                    }}></div>
                    {wp.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'screen-saver' && (
          <div style={{ textAlign: 'center', paddingTop: '40px', color: '#808080' }}>
            <p>Screen saver settings are not available.</p>
            <p style={{ marginTop: '10px', fontSize: '12px' }}>(Your screen doesn't need saving in 2024!)</p>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div style={{ textAlign: 'center', paddingTop: '40px', color: '#808080' }}>
            <p>Appearance settings are not available.</p>
            <p style={{ marginTop: '10px', fontSize: '12px' }}>(The classic Windows 95 look is perfect as-is!)</p>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'flex-end', 
        gap: '8px', 
        marginTop: '12px',
      }}>
        <button
          onClick={handleOK}
          style={{
            padding: '6px 20px',
            border: '2px solid',
            borderColor: '#ffffff #808080 #808080 #ffffff',
            backgroundColor: '#c0c0c0',
            fontFamily: 'inherit',
            fontSize: '14px',
            cursor: 'pointer',
            minWidth: '80px',
          }}
        >
          OK
        </button>
        <button
          onClick={onClose}
          style={{
            padding: '6px 20px',
            border: '2px solid',
            borderColor: '#ffffff #808080 #808080 #ffffff',
            backgroundColor: '#c0c0c0',
            fontFamily: 'inherit',
            fontSize: '14px',
            cursor: 'pointer',
            minWidth: '80px',
          }}
        >
          Cancel
        </button>
        <button
          onClick={handleApply}
          style={{
            padding: '6px 20px',
            border: '2px solid',
            borderColor: '#ffffff #808080 #808080 #ffffff',
            backgroundColor: '#c0c0c0',
            fontFamily: 'inherit',
            fontSize: '14px',
            cursor: 'pointer',
            minWidth: '80px',
          }}
        >
          Apply
        </button>
      </div>
    </div>
  )
}

// Export wallpapers for use in App.jsx
export { WALLPAPERS }
export default DisplayProperties
