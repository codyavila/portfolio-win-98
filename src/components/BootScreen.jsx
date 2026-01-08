import { useState, useEffect } from 'react'

function BootScreen({ onBootComplete, onPhaseChange }) {
  const [phase, setPhase] = useState('bios') // 'bios', 'loading', 'starting', 'done'
  
  // Notify parent of phase changes
  useEffect(() => {
    onPhaseChange?.(phase)
  }, [phase, onPhaseChange])
  const [biosLines, setBiosLines] = useState([])
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // BIOS phase
    const biosText = [
      'Award Modular BIOS v4.51PG',
      'Copyright (C) 1984-95, Award Software, Inc.',
      '',
      'Portfolio PC BIOS - Version 1.0',
      'CPU: Developer Edition @ Mass GHz',
      'Memory Test: 640K OK',
      '',
      'Starting Windows 95...',
    ]

    let lineIndex = 0
    const biosInterval = setInterval(() => {
      if (lineIndex < biosText.length) {
        setBiosLines(prev => [...prev, biosText[lineIndex]])
        lineIndex++
      } else {
        clearInterval(biosInterval)
        setTimeout(() => setPhase('loading'), 300)
      }
    }, 150)

    return () => clearInterval(biosInterval)
  }, [])

  useEffect(() => {
    if (phase === 'loading') {
      // Progress bar phase
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval)
            setTimeout(() => setPhase('starting'), 200)
            return 100
          }
          return prev + Math.random() * 15 + 5
        })
      }, 150)

      return () => clearInterval(progressInterval)
    }
  }, [phase])

  useEffect(() => {
    if (phase === 'starting') {
      // Final transition
      setTimeout(() => {
        setPhase('done')
        onBootComplete()
      }, 1500)
    }
  }, [phase, onBootComplete])

  if (phase === 'bios') {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#000000',
        color: '#c0c0c0',
        fontFamily: "'Lucida Console', 'Courier New', monospace",
        fontSize: '16px',
        lineHeight: '1.5',
        padding: '24px',
        zIndex: 99999,
        overflow: 'hidden'
      }}>
        {biosLines.map((line, index) => (
          <div key={index}>{line}</div>
        ))}
        <span style={{ 
          display: 'inline-block',
          width: '10px',
          height: '16px',
          backgroundColor: '#c0c0c0',
          animation: 'blink 1s infinite'
        }} />
      </div>
    )
  }

  if (phase === 'loading' || phase === 'starting') {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#008080',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
      }}>
        {/* Windows 95 Logo */}
        <div style={{ marginBottom: '50px' }}>
          {/* Clouds/Flag effect */}
          <div style={{ 
            display: 'flex', 
            gap: '6px',
            marginBottom: '24px',
            justifyContent: 'center'
          }}>
            {/* Windows flag squares */}
            <div style={{ 
              width: '72px', 
              height: '72px', 
              backgroundColor: '#FF0000',
              boxShadow: '5px 5px 0 #800000'
            }} />
            <div style={{ 
              width: '72px', 
              height: '72px', 
              backgroundColor: '#00FF00',
              boxShadow: '5px 5px 0 #008000'
            }} />
            <div style={{ 
              width: '72px', 
              height: '72px', 
              backgroundColor: '#0000FF',
              boxShadow: '5px 5px 0 #000080'
            }} />
            <div style={{ 
              width: '72px', 
              height: '72px', 
              backgroundColor: '#FFFF00',
              boxShadow: '5px 5px 0 #808000'
            }} />
          </div>
          
          {/* Windows 95 text */}
          <div style={{
            fontFamily: 'Times New Roman, serif',
            fontSize: '56px',
            fontWeight: 'bold',
            fontStyle: 'italic',
            color: '#ffffff',
            textShadow: '4px 4px 0 #000000',
            textAlign: 'center'
          }}>
            Microsoft<sup style={{ fontSize: '18px' }}>®</sup> Windows<sup style={{ fontSize: '18px' }}>®</sup> 95
          </div>
        </div>

        {/* Progress bar */}
        <div style={{
          width: '360px',
          height: '26px',
          backgroundColor: '#c0c0c0',
          border: '2px solid',
          borderColor: '#808080 #ffffff #ffffff #808080',
          padding: '3px'
        }}>
          <div style={{
            width: `${Math.min(progress, 100)}%`,
            height: '100%',
            backgroundColor: '#000080',
            transition: 'width 0.1s'
          }} />
        </div>

        {/* Loading text */}
        <div style={{
          marginTop: '24px',
          color: '#ffffff',
          fontFamily: "'W95FA', 'MS Sans Serif', Arial, sans-serif",
          fontSize: '16px'
        }}>
          {phase === 'starting' ? 'Welcome!' : 'Loading...'}
        </div>
      </div>
    )
  }

  return null
}

export default BootScreen
