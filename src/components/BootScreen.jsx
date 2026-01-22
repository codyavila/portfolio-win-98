import { useState, useEffect, useRef } from 'react'

function BootScreen({ onBootComplete, onPhaseChange }) {
  const [phase, setPhase] = useState('bios') // 'bios', 'loading', 'starting', 'done'
  const [biosLines, setBiosLines] = useState([])
  const [progress, setProgress] = useState(0)
  const [memoryCount, setMemoryCount] = useState(0)
  const [showMemory, setShowMemory] = useState(false)
  
  // Notify parent of phase changes
  useEffect(() => {
    onPhaseChange?.(phase)
  }, [phase, onPhaseChange])

  // BIOS Phase - The classic POST sequence
  useEffect(() => {
    let isMounted = true
    const timeouts = []
    const intervals = []

    const biosSequence = async () => {
      const addLine = (text) => {
        return new Promise(resolve => {
          if (!isMounted) return resolve()
          setBiosLines(prev => [...prev, text])
          const t = setTimeout(resolve, 70)
          timeouts.push(t)
        })
      }

      const wait = (ms) => {
        return new Promise(resolve => {
          const t = setTimeout(resolve, ms)
          timeouts.push(t)
        })
      }

      // Award BIOS header
      await addLine('Award Modular BIOS v4.51PG, An Energy Star Ally')
      if (!isMounted) return
      await addLine('Copyright (C) 1984-95, Award Software, Inc.')
      if (!isMounted) return
      await addLine('')
      
      // Custom BIOS identification
      await addLine('PORTFOLIO-PC BIOS v1.0')
      if (!isMounted) return
      await addLine('Copyright (C) 2024 Carlos Avila')
      if (!isMounted) return
      await addLine('')
      
      // CPU Detection
      await addLine('Main Processor: Intel Pentium 133MHz')
      if (!isMounted) return
      await addLine('')
      
      // Memory count (animated)
      if (isMounted) setShowMemory(true)
      const targetMemory = 640
      const memoryInterval = setInterval(() => {
        if (!isMounted) return
        setMemoryCount(prev => {
          if (prev >= targetMemory) {
            clearInterval(memoryInterval)
            return targetMemory
          }
          return prev + 64
        })
      }, 25)
      intervals.push(memoryInterval)
      
      await wait(300)
      if (!isMounted) return
      setShowMemory(false)
      await addLine(`Memory Test: ${targetMemory}K OK`)
      if (!isMounted) return
      await addLine('')
      
      // Hardware detection
      await addLine('Detecting Primary Master... HDD')
      if (!isMounted) return
      await addLine('Detecting Primary Slave... CD-ROM')
      if (!isMounted) return
      await addLine('')
      
      // Plug and Play
      await addLine('PnP BIOS Extension v1.0A')
      if (!isMounted) return
      await addLine('Detecting PnP devices... done')
      if (!isMounted) return
      await addLine('')
      
      // Final BIOS message
      await addLine('Press DEL to enter SETUP')
      if (!isMounted) return
      await wait(400)
      if (!isMounted) return
      await addLine('')
      await addLine('Starting CodyOS 95...')
      
      // Transition to loading phase
      await wait(600)
      if (isMounted) setPhase('loading')
    }

    biosSequence()

    return () => {
      isMounted = false
      timeouts.forEach(t => clearTimeout(t))
      intervals.forEach(i => clearInterval(i))
    }
  }, [])

  // Loading Phase - CodyOS 95 splash with progress bar
  useEffect(() => {
    if (phase !== 'loading') return

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          setTimeout(() => setPhase('starting'), 300)
          return 100
        }
        // Realistic loading with variable speed
        const increment = Math.random() * 10 + 4
        return Math.min(prev + increment, 100)
      })
    }, 100)

    return () => clearInterval(progressInterval)
  }, [phase])

  // Starting Phase - Final transition
  useEffect(() => {
    if (phase !== 'starting') return
    
    const t = setTimeout(() => {
      setPhase('done')
      onBootComplete()
    }, 1500)

    return () => clearTimeout(t)
  }, [phase, onBootComplete])

  // BIOS Screen
  if (phase === 'bios') {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#000000',
        color: '#aaaaaa',
        fontFamily: "'Lucida Console', 'Courier New', monospace",
        fontSize: '14px',
        lineHeight: '1.4',
        padding: '16px 24px',
        zIndex: 99999,
        overflow: 'hidden'
      }}>
        {biosLines.map((line, index) => (
          <div key={index} style={{
            color: line.includes('Copyright') ? '#888888' 
                 : line.includes('OK') ? '#55ff55'
                 : line.includes('PORTFOLIO') ? '#55ffff'
                 : line.includes('Starting CodyOS') ? '#ffffff'
                 : '#aaaaaa',
            whiteSpace: 'pre'
          }}>
            {line || '\u00A0'}
          </div>
        ))}
        
        {/* Animated memory counter */}
        {showMemory && (
          <div style={{ color: '#55ff55' }}>
            Memory Test: {memoryCount}K
            <span style={{ marginLeft: '4px' }}>|</span>
          </div>
        )}
        
        {/* Blinking cursor */}
        <span style={{ 
          display: 'inline-block',
          width: '8px',
          height: '14px',
          backgroundColor: '#aaaaaa',
          animation: 'blink 1s step-end infinite',
          verticalAlign: 'bottom'
        }} />
      </div>
    )
  }

  // CodyOS 95 Loading Screen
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
        {/* CodyOS 95 Logo */}
        <div style={{ marginBottom: '50px' }}>
          {/* CodyOS flag - clean 2x2 grid */}
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 52px)',
            gap: '4px',
            marginBottom: '20px',
            justifyContent: 'center',
          }}>
            <div style={{ 
              width: '52px', 
              height: '52px', 
              background: 'linear-gradient(135deg, #FF0000 0%, #CC0000 100%)',
              boxShadow: '3px 3px 0 rgba(0,0,0,0.3)',
            }} />
            <div style={{ 
              width: '52px', 
              height: '52px', 
              background: 'linear-gradient(135deg, #00BB00 0%, #008800 100%)',
              boxShadow: '3px 3px 0 rgba(0,0,0,0.3)',
            }} />
            <div style={{ 
              width: '52px', 
              height: '52px', 
              background: 'linear-gradient(135deg, #0066FF 0%, #0044CC 100%)',
              boxShadow: '3px 3px 0 rgba(0,0,0,0.3)',
            }} />
            <div style={{ 
              width: '52px', 
              height: '52px', 
              background: 'linear-gradient(135deg, #FFCC00 0%, #CC9900 100%)',
              boxShadow: '3px 3px 0 rgba(0,0,0,0.3)',
            }} />
          </div>
          
          {/* CodyOS 95 text */}
          <div style={{
            fontFamily: "'Times New Roman', Georgia, serif",
            fontSize: '48px',
            fontWeight: 'bold',
            fontStyle: 'italic',
            color: '#ffffff',
            textShadow: '3px 3px 0 #000000',
            textAlign: 'center',
          }}>
            <span>CodyOS</span>
            <sup style={{ fontSize: '14px', verticalAlign: 'super' }}>™</sup>
            {' '}
            <span style={{ fontWeight: 'normal' }}>95</span>
          </div>
        </div>

        {/* Progress bar - chunky Win95 style */}
        <div style={{
          width: '340px',
          height: '24px',
          backgroundColor: '#c0c0c0',
          border: '2px solid',
          borderColor: '#808080 #ffffff #ffffff #808080',
          padding: '3px',
          display: 'flex',
          gap: '2px'
        }}>
          {Array.from({ length: Math.floor(progress / 5) }).map((_, i) => (
            <div key={i} style={{
              width: '14px',
              height: '100%',
              backgroundColor: '#000080',
              flexShrink: 0
            }} />
          ))}
        </div>

        {/* Loading text */}
        <div style={{
          marginTop: '24px',
          color: '#ffffff',
          fontFamily: "'W95FA', 'MS Sans Serif', Arial, sans-serif",
          fontSize: '14px',
          textAlign: 'center'
        }}>
          {phase === 'starting' ? 'Welcome!' : 'Loading...'}
        </div>
      </div>
    )
  }

  return null
}

export default BootScreen
