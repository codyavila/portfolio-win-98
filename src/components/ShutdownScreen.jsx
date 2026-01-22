import { useState, useEffect } from 'react'

function ShutdownScreen({ onRestart }) {
  const [phase, setPhase] = useState('saving') // 'saving', 'shutting', 'off'
  const [progress, setProgress] = useState(0)
  const [showFlicker, setShowFlicker] = useState(false)

  // Saving phase - "CodyOS is shutting down" with progress
  useEffect(() => {
    if (phase !== 'saving') return

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          setTimeout(() => setPhase('shutting'), 200)
          return 100
        }
        return prev + Math.random() * 8 + 4
      })
    }, 80)

    return () => clearInterval(progressInterval)
  }, [phase])

  // Shutting phase - quick flash/flicker effect
  useEffect(() => {
    if (phase === 'shutting') {
      setShowFlicker(true)
      setTimeout(() => setShowFlicker(false), 80)
      setTimeout(() => setShowFlicker(true), 160)
      setTimeout(() => setShowFlicker(false), 200)
      setTimeout(() => setPhase('off'), 400)
    }
  }, [phase])

  const handleClick = () => {
    if (phase === 'off') {
      onRestart()
    }
  }

  // "Please wait while CodyOS shuts down" screen
  if (phase === 'saving') {
    return (
      <div className="shutdown-saving-screen">
        <div className="shutdown-saving-logo">
          <div className="codyos-flag">
            <div className="flag-row">
              <div className="flag-square red" />
              <div className="flag-square green" />
            </div>
            <div className="flag-row">
              <div className="flag-square blue" />
              <div className="flag-square yellow" />
            </div>
          </div>
        </div>

        <div className="shutdown-saving-title">
          CodyOS is shutting down...
        </div>

        <div className="shutdown-progress-container">
          <div className="shutdown-progress-bar">
            {Array.from({ length: Math.floor(progress / 5) }).map((_, i) => (
              <div key={i} className="shutdown-progress-block" />
            ))}
          </div>
        </div>

        <div className="shutdown-saving-footer">
          Please wait while your settings are saved.
        </div>
      </div>
    )
  }

  // Flicker transition
  if (phase === 'shutting') {
    return (
      <div 
        className="shutdown-screen" 
        style={{ 
          backgroundColor: showFlicker ? '#000' : '#111',
          transition: 'none'
        }}
      />
    )
  }

  // Final "safe to turn off" screen
  if (phase === 'off') {
    return (
      <div 
        className="shutdown-screen shutdown-final"
        onClick={handleClick}
        style={{ cursor: 'pointer' }}
      >
        <div className="shutdown-logo">
          <svg width="80" height="80" viewBox="0 0 80 80">
            {/* CodyOS 2x2 flag */}
            <rect x="8" y="8" width="30" height="30" fill="#cc0000" opacity="0.8" />
            <rect x="42" y="8" width="30" height="30" fill="#00aa00" opacity="0.8" />
            <rect x="8" y="42" width="30" height="30" fill="#0055cc" opacity="0.8" />
            <rect x="42" y="42" width="30" height="30" fill="#ccaa00" opacity="0.8" />
          </svg>
        </div>
        
        <div className="shutdown-text">
          It's now safe to turn off<br />your computer.
        </div>
        
        <div className="shutdown-hint">
          Click anywhere to restart
        </div>
      </div>
    )
  }

  return null
}

export default ShutdownScreen
