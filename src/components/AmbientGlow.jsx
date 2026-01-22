import { useState, useEffect, useRef, useCallback } from 'react'

// Fallback colors when no sampling is available
const FALLBACK_TEAL = { r: 0, g: 128, b: 128 }
const BLACK = { r: 0, g: 0, b: 0 }

function AmbientGlow({ 
  isBooting = false, 
  bootPhase = 'bios',
  containerRef = null 
}) {
  // Store sampled colors for each region
  const [colors, setColors] = useState({
    primary: FALLBACK_TEAL,
    secondary: FALLBACK_TEAL,
    accent: FALLBACK_TEAL,
  })
  
  const [isReady, setIsReady] = useState(false)
  
  // Show glow when we reach the Windows loading screen (teal background)
  const showGlow = !isBooting || bootPhase === 'loading' || bootPhase === 'starting'

  // Reference to the container element
  const containerElement = useRef(null)
  
  // Check for container readiness
  useEffect(() => {
    if (isBooting) {
      setIsReady(false)
      containerElement.current = null
      return
    }
    
    const checkContainer = () => {
      if (containerRef?.current) {
        containerElement.current = containerRef.current
        setIsReady(true)
        return true
      }
      
      const found = document.querySelector('.crt-container')
      if (found) {
        containerElement.current = found
        setIsReady(true)
        return true
      }
      
      return false
    }
    
    if (checkContainer()) return
    
    const pollInterval = setInterval(() => {
      if (checkContainer()) {
        clearInterval(pollInterval)
      }
    }, 200)
    
    return () => clearInterval(pollInterval)
  }, [isBooting, containerRef])

  // Parse RGB from various formats
  const parseColor = useCallback((colorStr) => {
    if (!colorStr) return null
    
    // Handle rgb(r, g, b) format
    const rgbMatch = colorStr.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/)
    if (rgbMatch) {
      return {
        r: parseInt(rgbMatch[1]),
        g: parseInt(rgbMatch[2]),
        b: parseInt(rgbMatch[3]),
      }
    }
    
    // Handle rgba(r, g, b, a) format
    const rgbaMatch = colorStr.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*[\d.]+\)/)
    if (rgbaMatch) {
      return {
        r: parseInt(rgbaMatch[1]),
        g: parseInt(rgbaMatch[2]),
        b: parseInt(rgbaMatch[3]),
      }
    }
    
    // Handle hex format
    const hexMatch = colorStr.match(/#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i)
    if (hexMatch) {
      return {
        r: parseInt(hexMatch[1], 16),
        g: parseInt(hexMatch[2], 16),
        b: parseInt(hexMatch[3], 16),
      }
    }
    
    return null
  }, [])

  // Extract colors from gradient string
  const parseGradient = useCallback((gradientStr) => {
    if (!gradientStr) return []
    
    const colors = []
    // Match rgb() or rgba() patterns in the gradient
    const rgbMatches = gradientStr.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/g)
    
    for (const match of rgbMatches) {
      colors.push({
        r: parseInt(match[1]),
        g: parseInt(match[2]),
        b: parseInt(match[3]),
      })
    }
    
    return colors
  }, [])

  // Boost color saturation and vibrancy
  const boostColor = useCallback((color, saturationFactor = 1.3, brightnessFactor = 1.2) => {
    const max = Math.max(color.r, color.g, color.b)
    const min = Math.min(color.r, color.g, color.b)
    const mid = (max + min) / 2
    
    // Enhance saturation
    let r = mid + (color.r - mid) * saturationFactor
    let g = mid + (color.g - mid) * saturationFactor
    let b = mid + (color.b - mid) * saturationFactor
    
    // Apply brightness boost
    r = r * brightnessFactor
    g = g * brightnessFactor
    b = b * brightnessFactor
    
    return {
      r: Math.min(255, Math.max(0, Math.round(r))),
      g: Math.min(255, Math.max(0, Math.round(g))),
      b: Math.min(255, Math.max(0, Math.round(b))),
    }
  }, [])

  // Blend two colors
  const blendColors = useCallback((c1, c2, ratio = 0.5) => {
    return {
      r: Math.round(c1.r * (1 - ratio) + c2.r * ratio),
      g: Math.round(c1.g * (1 - ratio) + c2.g * ratio),
      b: Math.round(c1.b * (1 - ratio) + c2.b * ratio),
    }
  }, [])

  // Sample colors directly from DOM computed styles
  const sampleColors = useCallback(() => {
    const container = containerElement.current
    if (!container) return
    
    const desktop = container.querySelector('.desktop')
    if (!desktop) return
    
    const computedStyle = window.getComputedStyle(desktop)
    const bgColor = computedStyle.backgroundColor
    const bgImage = computedStyle.backgroundImage
    
    let extractedColors = []
    
    // First try to parse background-image (gradients)
    if (bgImage && bgImage !== 'none') {
      extractedColors = parseGradient(bgImage)
    }
    
    // If no gradient colors, try background-color
    if (extractedColors.length === 0) {
      const solidColor = parseColor(bgColor)
      if (solidColor && (solidColor.r !== 0 || solidColor.g !== 0 || solidColor.b !== 0 || 
          // Accept black only if it's not rgba(0,0,0,0)
          !bgColor.includes('rgba(0, 0, 0, 0)'))) {
        extractedColors.push(solidColor)
      }
    }
    
    // Fallback to teal if no colors found
    if (extractedColors.length === 0) {
      extractedColors.push(FALLBACK_TEAL)
    }
    
    // Generate primary, secondary, accent from extracted colors
    let primary, secondary, accent
    
    if (extractedColors.length >= 3) {
      primary = boostColor(extractedColors[0], 1.4, 1.25)
      secondary = boostColor(extractedColors[Math.floor(extractedColors.length / 2)], 1.3, 1.2)
      accent = boostColor(extractedColors[extractedColors.length - 1], 1.4, 1.25)
    } else if (extractedColors.length === 2) {
      primary = boostColor(extractedColors[0], 1.4, 1.25)
      secondary = boostColor(blendColors(extractedColors[0], extractedColors[1], 0.5), 1.3, 1.2)
      accent = boostColor(extractedColors[1], 1.4, 1.25)
    } else {
      // Single color - create subtle variations
      const base = extractedColors[0]
      primary = boostColor(base, 1.4, 1.25)
      secondary = boostColor(base, 1.25, 1.15)
      accent = boostColor({
        r: Math.min(255, base.r + 15),
        g: base.g,
        b: Math.max(0, base.b - 15),
      }, 1.3, 1.2)
    }
    
    setColors({ primary, secondary, accent })
  }, [parseColor, parseGradient, boostColor, blendColors])

  // Set up periodic color sampling
  useEffect(() => {
    if (!isReady || isBooting) return
    
    // Initial sample
    sampleColors()
    
    // Sample every 2 seconds - transitions take 3-4 seconds so this is smooth
    const intervalId = setInterval(sampleColors, 2000)
    
    return () => clearInterval(intervalId)
  }, [isReady, isBooting, sampleColors])

  // During boot, use black
  const displayColors = isBooting && bootPhase === 'bios' ? {
    primary: BLACK,
    secondary: BLACK,
    accent: BLACK,
  } : colors

  const formatRGB = (color) => `rgb(${color.r}, ${color.g}, ${color.b})`
  
  // Set CSS variables on crt-wrapper for liquid glass border to use
  useEffect(() => {
    const { primary, secondary, accent } = displayColors
    
    // Find the crt-wrapper element and set colors directly on it
    const wrapper = document.querySelector('.crt-wrapper')
    if (wrapper) {
      wrapper.style.setProperty('--glass-primary', formatRGB(primary))
      wrapper.style.setProperty('--glass-secondary', formatRGB(secondary))
      wrapper.style.setProperty('--glass-accent', formatRGB(accent))
    }
    
    // Set on root for glass controls to use
    const root = document.documentElement
    root.style.setProperty('--glass-primary', formatRGB(primary))
    root.style.setProperty('--glass-secondary', formatRGB(secondary))
    root.style.setProperty('--glass-accent', formatRGB(accent))
    // RGB values for use in rgba() and color effects
    root.style.setProperty('--glass-glow-rgb', `${primary.r}, ${primary.g}, ${primary.b}`)
  }, [displayColors])

  // Determine CSS classes - start hidden, fade in when ready
  const wrapperClasses = [
    'ambient-glow-wrapper',
    !showGlow ? 'booting' : '',
    isReady && showGlow ? 'ready' : ''
  ].filter(Boolean).join(' ')

  return (
    <div className={wrapperClasses}>
      {/* Base diffuse layer - ultra soft background wash */}
      <div className="ambient-base-layer" 
        style={{ 
          '--color-primary': formatRGB(displayColors.primary),
          '--color-secondary': formatRGB(displayColors.secondary),
          '--color-top': formatRGB(displayColors.accent),
          '--color-left': formatRGB(displayColors.primary),
          '--color-right': formatRGB(displayColors.secondary),
        }} 
      />
      
      {/* Corner liquid blobs */}
      <div className="ambient-blob ambient-blob-tl" 
        style={{ '--color': formatRGB(displayColors.accent) }} 
      />
      <div className="ambient-blob ambient-blob-tr" 
        style={{ '--color': formatRGB(displayColors.primary) }} 
      />
      <div className="ambient-blob ambient-blob-bl" 
        style={{ '--color': formatRGB(displayColors.secondary) }} 
      />
      <div className="ambient-blob ambient-blob-br" 
        style={{ '--color': formatRGB(displayColors.accent) }} 
      />
      
      {/* Edge glow layers */}
      <div className="ambient-edge ambient-edge-top" 
        style={{ '--color': formatRGB(displayColors.accent) }} 
      />
      <div className="ambient-edge ambient-edge-bottom" 
        style={{ '--color': formatRGB(displayColors.secondary) }} 
      />
      <div className="ambient-edge ambient-edge-left" 
        style={{ '--color': formatRGB(displayColors.primary) }} 
      />
      <div className="ambient-edge ambient-edge-right" 
        style={{ '--color': formatRGB(displayColors.secondary) }} 
      />
      
      {/* Center glow */}
      <div className="ambient-center-glow" 
        style={{ '--color': formatRGB(displayColors.primary) }} 
      />
    </div>
  )
}

export default AmbientGlow
