import { useState, useEffect } from 'react'

function BlueScreenOfDeath({ onDismiss }) {
  const [showCursor, setShowCursor] = useState(true)

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev)
    }, 530)

    const handleKeyPress = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        onDismiss()
      }
    }

    const handleClick = () => {
      onDismiss()
    }

    document.addEventListener('keydown', handleKeyPress)
    document.addEventListener('click', handleClick)

    return () => {
      clearInterval(cursorInterval)
      document.removeEventListener('keydown', handleKeyPress)
      document.removeEventListener('click', handleClick)
    }
  }, [onDismiss])

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#0000AA',
        color: '#ffffff',
        fontFamily: "'Fixedsys', 'Lucida Console', 'Courier New', monospace",
        fontSize: '16px',
        lineHeight: '1.5',
        padding: '40px',
        zIndex: 994, /* Below CRT effects (1001+) so it receives the CRT treatment */
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        WebkitFontSmoothing: 'none',
        imageRendering: 'pixelated',
      }}
    >
      <div
        style={{
          backgroundColor: '#A8A8A8',
          color: '#0000AA',
          padding: '2px 12px',
          marginBottom: '24px',
          fontWeight: 'bold',
        }}
      >
        CodyOS
      </div>

      <div style={{ maxWidth: '700px', textAlign: 'left' }}>
        <p style={{ marginBottom: '16px' }}>
          A fatal exception 0E has occurred at 0028:C0011E36 in VXD VMM(01) +
        </p>
        <p style={{ marginBottom: '16px' }}>
          00010E36. The current application will be terminated.
        </p>
        <p style={{ marginBottom: '24px' }}>
          *  Press any key to terminate the current application.
        </p>
        <p style={{ marginBottom: '16px' }}>
          *  Press CTRL+ALT+DEL again to restart your computer. You will
        </p>
        <p style={{ marginBottom: '24px' }}>
             lose any unsaved information in all applications.
        </p>
        <p style={{ marginBottom: '24px', textAlign: 'center' }}>
          Press any key to continue {showCursor ? '_' : ' '}
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '40px',
          fontSize: '12px',
          opacity: 0.7,
        }}
      >
        (This is just an easter egg - click anywhere or press any key to dismiss)
      </div>
    </div>
  )
}

export default BlueScreenOfDeath
