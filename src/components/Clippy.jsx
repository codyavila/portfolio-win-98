import { useEffect, useRef, useCallback, useState } from 'react'

// Contextual tips based on active window
const TIPS = {
  about: [
    "Ooh, you're reading about Cody! Between you and me, he's pretty cool. Don't tell him I said that.",
    "Fun fact: Cody built this whole retro portfolio just so I'd have somewhere to live. What a pal!",
    "It looks like you're learning about Cody! Spoiler: He's a developer who clearly has excellent taste in assistants.",
    "Psst... Cody's the real deal. Full-stack wizard. Makes great coffee too, probably.",
    "Reading Cody's bio? Plot twist: He's actually three raccoons in a trenchcoat. (Just kidding. Or am I?)",
  ],
  projects: [
    "Ooh, projects! It's like a museum of cool stuff Cody built. Touch everything!",
    "Look at all these shiny projects! Cody definitely didn't sleep while making these.",
    "It looks like you're browsing projects! Each one is a little piece of Cody's soul. Handle with care!",
    "Pro tip: Click on a project to see the magic behind the madness!",
    "These projects are powered by caffeine, determination, and probably some Stack Overflow.",
    "Fun fact: Cody talks to his code. It doesn't answer back. Usually.",
  ],
  resume: [
    "It looks like you're viewing a resume! Would you like me to print 500 copies? I've got time.",
    "Ah, the resume! The ancient scroll of professional achievements. Very impressive stuff!",
    "Hiring Cody = Big brain move. I'm just saying what everyone's thinking!",
    "This resume is certified fresh! 10/10, would recommend hiring.",
    "Fun fact: This resume was crafted with the same care as a fine artisanal cheese.",
    "Between us, Cody's available for hire. Just putting that out there. No pressure!",
  ],
  terminal: [
    "Ooh, a terminal! Type 'help' to see what tricks this thing can do!",
    "It looks like you're using the command prompt! Try typing 'matrix' for a surprise!",
    "Ah yes, the command line. Where the real magic happens. Beep boop!",
    "Pro tip: Real developers use the terminal. You're basically a hacker now!",
    "The terminal: Because sometimes clicking is just too mainstream.",
    "Type 'clear' if things get too chaotic. Trust me, I've been there.",
  ],
  contact: [
    "It looks like you're writing a message! Don't be shy, Cody doesn't bite!",
    "Ooh, sending a message? Cody loves hearing from humans!",
    "Composing a message? May I suggest starting with 'Dear Amazing Cody...'",
    "Pro tip: Messages that include compliments about Clippy get priority. (I made that up.)",
    "Go ahead, say hi! Cody's inbox is hungry for friendly messages!",
    "Need help writing? I was literally built for this! ...Wait, actually I wasn't.",
  ],
  browser: [
    "It looks like you're browsing the web! Try the Time Travel mode to visit 90s websites!",
    "Ah, the internet! A series of tubes full of cat pictures and knowledge!",
    "Surfing the web? Radical! (That's 90s speak for 'cool')",
    "The world wide web! Where every click is an adventure!",
    "Fun fact: This browser doesn't have pop-up ads. You're welcome!",
  ],
  default: [
    "Did you know you can drag me around? Go ahead, I don't mind! I like the view from everywhere.",
    "Double-click me for a fun animation! I've been practicing my moves.",
    "Right-click on the desktop for secret options! (They're not that secret, but it sounds cooler.)",
    "I'm here to help! Or just to hang out. I'm not picky.",
    "Try opening some folders! The About folder is a great place to start.",
    "Bored? Double-click me and watch me do something silly!",
    "Fun fact: I was Microsoft's most famous employee until that Excel spreadsheet came along.",
    "If you need me, I'm always here. If you don't need me, I'm still here. That's my whole thing.",
    "This portfolio runs on nostalgia and good vibes. And probably JavaScript.",
  ],
}

// Configuration
const CLIPPY_CONFIG = {
  scale: 1.0,           // Scale factor (1.0 = 100% original size)
  frameWidth: 124,      // Original frame width
  frameHeight: 93,      // Original frame height
  balloonMaxWidth: 200, // Max width of speech balloon
  balloonPadding: 12,   // Padding inside balloon
  hideDelay: 5000,      // How long to show speech balloon (ms)
  idleInterval: 30000,  // Interval between idle animations (ms)
  soundEnabled: true,   // Enable sound effects
  soundVolume: 0.3,     // Sound volume (0-1)
  moveSpeed: 150,       // Pixels per second for movement
}

// Context menu options
const CONTEXT_MENU_ITEMS = [
  { id: 'animate', label: 'Animate!' },
  { id: 'move', label: 'Move to Corner' },
  { id: 'hide', label: 'Hide Assistant' },
  { id: 'mute', label: 'Mute Sounds' },
]

// Simple Clippy Agent class
class ClippyAgent {
  constructor(element, data, path, config, container) {
    this.el = element
    this.data = data
    this.path = path
    this.config = config
    this.container = container
    this.currentAnimation = null
    this.currentFrame = 0
    this.animationTimer = null
    this.animationQueue = []
    this.balloon = null
    this.balloonTimer = null
    this.balloonHideTimer = null
    this.contextMenu = null
    this.isDragging = false
    this.dragOffset = { x: 0, y: 0 }
    this.isVisible = false
    this.isMuted = false
    this.sounds = {}
    this.onHide = null // Callback when hidden via context menu
    this.onMuteToggle = null // Callback when mute toggled
    
    this._createBalloon()
    this._createContextMenu()
    this._setupDrag()
    this._setupDoubleClick()
    this._setupRightClick()
    this._setupResize()
    this._loadSounds()
  }

  // Load sounds from the sounds file
  _loadSounds() {
    // Set up the sounds ready callback
    window.clippy = window.clippy || {}
    window.clippy.soundsReady = (name, sounds) => {
      this.sounds = {}
      for (const [id, dataUrl] of Object.entries(sounds)) {
        const audio = new Audio(dataUrl)
        audio.volume = this.config.soundVolume
        this.sounds[id] = audio
      }
    }
    
    // Load the sounds script
    const script = document.createElement('script')
    script.src = '/agents/Clippy/sounds-mp3.js'
    script.async = true
    document.head.appendChild(script)
  }

  // Play a sound by ID
  _playSound(soundId) {
    if (this.isMuted || !this.config.soundEnabled) return
    
    const sound = this.sounds[soundId]
    if (sound) {
      // Clone and play to allow overlapping sounds
      const clone = sound.cloneNode()
      clone.volume = this.config.soundVolume
      clone.play().catch(() => {}) // Ignore autoplay errors
    }
  }

  // Get the bounds of the container
  _getContainerBounds() {
    if (this.container) {
      const rect = this.container.getBoundingClientRect()
      return {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height
      }
    }
    return {
      left: 0,
      top: 0,
      right: window.innerWidth,
      bottom: window.innerHeight,
      width: window.innerWidth,
      height: window.innerHeight
    }
  }

  _createBalloon() {
    this.balloon = document.createElement('div')
    this.balloon.className = 'clippy-balloon'
    this.balloon.innerHTML = `
      <div class="clippy-balloon-content"></div>
      <div class="clippy-balloon-buttons"></div>
      <div class="clippy-balloon-tip"></div>
    `
    this.balloon.style.display = 'none'
    this.balloon.style.pointerEvents = 'auto'
    
    // Only dismiss when clicking content area (not buttons)
    const content = this.balloon.querySelector('.clippy-balloon-content')
    content.style.cursor = 'pointer'
    content.title = 'Click to dismiss'
    content.addEventListener('click', (e) => {
      e.stopPropagation()
      this._hideBalloon()
    })
    
    if (this.container) {
      this.container.appendChild(this.balloon)
    } else {
      document.body.appendChild(this.balloon)
    }
  }

  _createContextMenu() {
    this.contextMenu = document.createElement('div')
    this.contextMenu.className = 'clippy-context-menu'
    this.contextMenu.style.display = 'none'
    this.contextMenu.innerHTML = CONTEXT_MENU_ITEMS.map(item => 
      `<div class="clippy-context-menu-item" data-action="${item.id}">${item.label}</div>`
    ).join('')
    
    // Handle menu item clicks
    this.contextMenu.addEventListener('click', (e) => {
      const item = e.target.closest('.clippy-context-menu-item')
      if (item) {
        const action = item.dataset.action
        this._handleContextMenuAction(action)
      }
    })
    
    // Close menu on outside click
    this._closeContextMenuHandler = (e) => {
      if (!this.contextMenu.contains(e.target) && e.target !== this.el) {
        this._hideContextMenu()
      }
    }
    document.addEventListener('click', this._closeContextMenuHandler)
    
    if (this.container) {
      this.container.appendChild(this.contextMenu)
    } else {
      document.body.appendChild(this.contextMenu)
    }
  }

  _handleContextMenuAction(action) {
    this._hideContextMenu()
    
    switch (action) {
      case 'animate':
        this.animate()
        break
      case 'move':
        // Cycle through corners
        this._moveToNextCorner()
        break
      case 'hide':
        this.hide()
        if (this.onHide) this.onHide()
        break
      case 'mute':
        this.isMuted = !this.isMuted
        // Update menu item text
        const muteItem = this.contextMenu.querySelector('[data-action="mute"]')
        if (muteItem) {
          muteItem.textContent = this.isMuted ? 'Unmute Sounds' : 'Mute Sounds'
        }
        if (this.onMuteToggle) this.onMuteToggle(this.isMuted)
        break
    }
  }

  _moveToNextCorner() {
    if (!this.container) return
    
    const containerRect = this.container.getBoundingClientRect()
    const scaledWidth = this.config.frameWidth * this.config.scale
    const scaledHeight = this.config.frameHeight * this.config.scale
    const margin = 20
    const taskbarHeight = 30
    
    // Define corners
    const corners = [
      { x: containerRect.width - scaledWidth - margin, y: containerRect.height - scaledHeight - taskbarHeight - margin }, // Bottom right
      { x: margin, y: containerRect.height - scaledHeight - taskbarHeight - margin }, // Bottom left
      { x: margin, y: margin }, // Top left
      { x: containerRect.width - scaledWidth - margin, y: margin }, // Top right
    ]
    
    // Get current position and find nearest corner
    const pos = this.getPosition()
    let currentCornerIndex = 0
    let minDist = Infinity
    
    corners.forEach((corner, i) => {
      const dist = Math.sqrt(Math.pow(corner.x - pos.x, 2) + Math.pow(corner.y - pos.y, 2))
      if (dist < minDist) {
        minDist = dist
        currentCornerIndex = i
      }
    })
    
    // Move to next corner (cycle)
    const nextCornerIndex = (currentCornerIndex + 1) % corners.length
    const nextCorner = corners[nextCornerIndex]
    
    this.moveTo(nextCorner.x, nextCorner.y)
  }

  _showContextMenu(x, y) {
    const containerRect = this.container.getBoundingClientRect()
    
    // Position relative to container
    let menuX = x - containerRect.left
    let menuY = y - containerRect.top
    
    this.contextMenu.style.display = 'block'
    
    // Adjust if menu would go off screen
    const menuRect = this.contextMenu.getBoundingClientRect()
    if (menuX + menuRect.width > containerRect.width) {
      menuX = containerRect.width - menuRect.width - 5
    }
    if (menuY + menuRect.height > containerRect.height) {
      menuY = containerRect.height - menuRect.height - 5
    }
    
    this.contextMenu.style.left = `${menuX}px`
    this.contextMenu.style.top = `${menuY}px`
  }

  _hideContextMenu() {
    if (this.contextMenu) {
      this.contextMenu.style.display = 'none'
    }
  }

  _setupDrag() {
    const onMouseDown = (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      e.stopPropagation()
      
      // Stop any current movement
      this.stopMoving()
      
      this.isDragging = true
      
      const rect = this.el.getBoundingClientRect()
      this.dragOffset = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      }
      
      const containerRect = this.container.getBoundingClientRect()
      this.el.style.left = `${rect.left - containerRect.left}px`
      this.el.style.top = `${rect.top - containerRect.top}px`
      this.el.style.right = 'auto'
      this.el.style.bottom = 'auto'
      
      this.el.classList.add('clippy-dragging')
      // Keep balloon open while dragging - just hide context menu
      this._hideContextMenu()
    }

    const onMouseMove = (e) => {
      if (!this.isDragging) return
      
      const containerRect = this.container.getBoundingClientRect()
      const scaledWidth = this.config.frameWidth * this.config.scale
      const scaledHeight = this.config.frameHeight * this.config.scale
      
      let newLeft = e.clientX - this.dragOffset.x - containerRect.left
      let newTop = e.clientY - this.dragOffset.y - containerRect.top
      
      newLeft = Math.max(0, Math.min(containerRect.width - scaledWidth, newLeft))
      newTop = Math.max(0, Math.min(containerRect.height - scaledHeight - 30, newTop))
      
      this.el.style.left = `${newLeft}px`
      this.el.style.top = `${newTop}px`
      
      // Keep balloon following Clippy while dragging
      this._repositionBalloon()
    }

    const onMouseUp = () => {
      if (this.isDragging) {
        this.isDragging = false
        this.el.classList.remove('clippy-dragging')
      }
    }

    this.el.addEventListener('mousedown', onMouseDown)
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    
    this._dragCleanup = () => {
      this.el.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }
  }

  _setupDoubleClick() {
    this.el.addEventListener('dblclick', (e) => {
      e.preventDefault()
      this.animate()
    })
  }

  _setupRightClick() {
    this.el.addEventListener('contextmenu', (e) => {
      e.preventDefault()
      e.stopPropagation()
      this._showContextMenu(e.clientX, e.clientY)
    })
  }

  _setupResize() {
    this._resizeHandler = () => {
      this._repositionBalloon()
      this._keepInBounds()
      this._hideContextMenu()
    }
    window.addEventListener('resize', this._resizeHandler)
  }

  _keepInBounds() {
    if (!this.isVisible || !this.container) return
    
    const rect = this.el.getBoundingClientRect()
    const containerRect = this.container.getBoundingClientRect()
    const scaledWidth = this.config.frameWidth * this.config.scale
    const scaledHeight = this.config.frameHeight * this.config.scale
    
    let currentLeft = rect.left - containerRect.left
    let currentTop = rect.top - containerRect.top
    
    let needsUpdate = false
    let newLeft = currentLeft
    let newTop = currentTop
    
    if (currentLeft + scaledWidth > containerRect.width) {
      newLeft = containerRect.width - scaledWidth
      needsUpdate = true
    }
    if (currentLeft < 0) {
      newLeft = 0
      needsUpdate = true
    }
    if (currentTop + scaledHeight > containerRect.height - 30) {
      newTop = containerRect.height - scaledHeight - 30
      needsUpdate = true
    }
    if (currentTop < 0) {
      newTop = 0
      needsUpdate = true
    }
    
    if (needsUpdate) {
      this.el.style.left = `${newLeft}px`
      this.el.style.top = `${newTop}px`
      this.el.style.right = 'auto'
      this.el.style.bottom = 'auto'
    }
  }

  show() {
    this.el.style.display = 'block'
    this.isVisible = true
    this.play('Show')
  }

  hide() {
    this._hideBalloon()
    this._hideContextMenu()
    this.play('Hide')
    setTimeout(() => {
      this.el.style.display = 'none'
      this.isVisible = false
    }, 200)
  }

  play(animationName, callback) {
    const anim = this.data.animations[animationName]
    if (!anim) {
      if (callback) callback()
      return false
    }
    
    if (this.animationTimer) {
      clearTimeout(this.animationTimer)
      this.animationTimer = null
    }
    
    this.currentAnimation = anim
    this.currentFrame = 0
    this._animationCallback = callback
    this._playFrame()
    return true
  }

  _playFrame() {
    if (!this.currentAnimation || this.currentFrame >= this.currentAnimation.frames.length) {
      const callback = this._animationCallback
      this.currentAnimation = null
      this._animationCallback = null
      if (callback) callback()
      return
    }

    const frame = this.currentAnimation.frames[this.currentFrame]
    
    if (frame.images && frame.images[0]) {
      const [x, y] = frame.images[0]
      this.el.style.backgroundPosition = `${-x}px ${-y}px`
    }

    // Play sound if frame has one
    if (frame.sound) {
      this._playSound(frame.sound)
    }

    this.currentFrame++
    
    const duration = frame.duration || 100
    
    if (this.currentFrame < this.currentAnimation.frames.length) {
      this.animationTimer = setTimeout(() => this._playFrame(), duration)
    } else {
      this.animationTimer = setTimeout(() => {
        const callback = this._animationCallback
        this.currentAnimation = null
        this._animationCallback = null
        if (callback) callback()
      }, duration)
    }
  }

  // Speak with optional buttons
  // buttons: array of { label: string, onClick: function, primary?: boolean }
  speak(text, options = {}) {
    if (!this.balloon || !this.isVisible) return
    
    // Support old API: speak(text, hold)
    let hold = false
    let buttons = null
    
    if (typeof options === 'boolean') {
      hold = options
    } else if (typeof options === 'object') {
      hold = options.hold || false
      buttons = options.buttons || null
    }
    
    if (this.balloonTimer) clearTimeout(this.balloonTimer)
    if (this.balloonHideTimer) clearTimeout(this.balloonHideTimer)
    
    const content = this.balloon.querySelector('.clippy-balloon-content')
    const buttonsContainer = this.balloon.querySelector('.clippy-balloon-buttons')
    
    // Clear previous buttons
    buttonsContainer.innerHTML = ''
    buttonsContainer.style.display = 'none'
    
    content.textContent = text
    
    this.balloon.style.display = 'block'
    this.balloon.style.opacity = '0'
    
    requestAnimationFrame(() => {
      this._repositionBalloon()
      content.textContent = ''
      this.balloon.style.opacity = '1'
      
      let charIndex = 0
      const typeSpeed = 25
      
      const typeText = () => {
        if (charIndex < text.length) {
          content.textContent = text.substring(0, charIndex + 1)
          charIndex++
          this.balloonTimer = setTimeout(typeText, typeSpeed)
        } else {
          // Typing complete - add buttons if any
          if (buttons && buttons.length > 0) {
            this._addBalloonButtons(buttons)
          }
          
          this._repositionBalloon()
          
          // Auto-hide only if no buttons and not hold
          if (!hold && (!buttons || buttons.length === 0)) {
            const displayTime = Math.max(3000, text.length * 60)
            this.balloonHideTimer = setTimeout(() => {
              this._hideBalloon()
            }, displayTime)
          }
        }
      }
      
      typeText()
    })
  }

  _addBalloonButtons(buttons) {
    const buttonsContainer = this.balloon.querySelector('.clippy-balloon-buttons')
    buttonsContainer.innerHTML = ''
    buttonsContainer.style.display = 'flex'
    
    buttons.forEach((btn, index) => {
      const button = document.createElement('button')
      button.className = 'clippy-balloon-btn'
      if (btn.primary) {
        button.classList.add('clippy-balloon-btn-primary')
      }
      button.textContent = btn.label
      
      button.addEventListener('click', (e) => {
        e.stopPropagation()
        
        // Call the onClick handler if provided
        if (btn.onClick) {
          btn.onClick()
        }
        
        // Hide balloon after button click unless specified otherwise
        if (btn.keepOpen !== true) {
          this._hideBalloon()
        }
      })
      
      buttonsContainer.appendChild(button)
    })
  }

  _repositionBalloon() {
    if (!this.balloon || this.balloon.style.display === 'none' || !this.container) return
    
    const containerRect = this.container.getBoundingClientRect()
    const clippyRect = this.el.getBoundingClientRect()
    const balloonRect = this.balloon.getBoundingClientRect()
    
    const scaledWidth = this.config.frameWidth * this.config.scale
    const scaledHeight = this.config.frameHeight * this.config.scale
    
    const clippyLeft = clippyRect.left - containerRect.left
    const clippyTop = clippyRect.top - containerRect.top
    const clippyBottom = clippyTop + scaledHeight
    const clippyCenterX = clippyLeft + (scaledWidth / 2)
    
    const margin = 8
    const gap = 8
    
    let left = clippyCenterX - (balloonRect.width / 2)
    let top = clippyTop - balloonRect.height - gap
    let showBelow = false
    
    if (top < margin) {
      top = clippyBottom + gap
      showBelow = true
    }
    
    if (left < margin) {
      left = margin
    }
    if (left + balloonRect.width > containerRect.width - margin) {
      left = containerRect.width - balloonRect.width - margin
    }
    
    this.balloon.style.left = `${Math.round(left)}px`
    this.balloon.style.top = `${Math.round(top)}px`
    
    if (showBelow) {
      this.balloon.classList.add('clippy-balloon-bottom')
    } else {
      this.balloon.classList.remove('clippy-balloon-bottom')
    }
    
    const tip = this.balloon.querySelector('.clippy-balloon-tip')
    if (tip) {
      const tipTargetX = clippyCenterX - left
      const tipLeft = Math.max(12, Math.min(balloonRect.width - 20, tipTargetX - 8))
      tip.style.left = `${Math.round(tipLeft)}px`
    }
  }

  _hideBalloon() {
    if (this.balloonTimer) {
      clearTimeout(this.balloonTimer)
      this.balloonTimer = null
    }
    if (this.balloonHideTimer) {
      clearTimeout(this.balloonHideTimer)
      this.balloonHideTimer = null
    }
    if (this.balloon) {
      this.balloon.style.opacity = '0'
      setTimeout(() => {
        if (this.balloon && this.balloon.style.opacity === '0') {
          this.balloon.style.display = 'none'
          const content = this.balloon.querySelector('.clippy-balloon-content')
          if (content) content.textContent = ''
        }
      }, 150)
    }
  }

  animate() {
    const animations = Object.keys(this.data.animations).filter(
      name => !name.startsWith('Idle') && 
              !['Show', 'Hide', 'RestPose', 'LookUp', 'LookDown', 'LookLeft', 'LookRight',
                'LookUpLeft', 'LookUpRight', 'LookDownLeft', 'LookDownRight'].includes(name)
    )
    const randomAnim = animations[Math.floor(Math.random() * animations.length)]
    this.play(randomAnim)
  }

  // Move Clippy to a position with animation
  moveTo(targetX, targetY, callback) {
    if (!this.isVisible || !this.container || this.isMoving) {
      if (callback) callback()
      return
    }

    // Keep balloon open, just hide context menu
    this._hideContextMenu()
    
    // Ensure we're using left/top positioning
    const rect = this.el.getBoundingClientRect()
    const containerRect = this.container.getBoundingClientRect()
    const scaledWidth = this.config.frameWidth * this.config.scale
    const scaledHeight = this.config.frameHeight * this.config.scale
    
    // Current position
    let currentLeft = rect.left - containerRect.left
    let currentTop = rect.top - containerRect.top
    
    // Convert to left/top if using right/bottom
    this.el.style.left = `${currentLeft}px`
    this.el.style.top = `${currentTop}px`
    this.el.style.right = 'auto'
    this.el.style.bottom = 'auto'
    
    // Clamp target to bounds
    targetX = Math.max(0, Math.min(containerRect.width - scaledWidth, targetX))
    targetY = Math.max(0, Math.min(containerRect.height - scaledHeight - 30, targetY))
    
    const deltaX = targetX - currentLeft
    const deltaY = targetY - currentTop
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)
    
    if (distance < 10) {
      if (callback) callback()
      return
    }
    
    this.isMoving = true
    
    // Determine direction for animation
    const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI)
    let moveAnim = 'IdleSideToSide' // Default
    
    // Choose animation based on movement direction
    if (angle >= -45 && angle < 45) {
      // Moving right
      moveAnim = Math.random() > 0.5 ? 'LookRight' : 'GestureRight'
    } else if (angle >= 45 && angle < 135) {
      // Moving down
      moveAnim = Math.random() > 0.5 ? 'LookDown' : 'GestureDown'
    } else if (angle >= -135 && angle < -45) {
      // Moving up
      moveAnim = Math.random() > 0.5 ? 'LookUp' : 'GestureUp'
    } else {
      // Moving left
      moveAnim = Math.random() > 0.5 ? 'LookLeft' : 'GestureLeft'
    }
    
    // Calculate duration based on distance and speed
    const duration = (distance / this.config.moveSpeed) * 1000
    const startTime = performance.now()
    const startX = currentLeft
    const startY = currentTop
    
    // Add moving class for visual feedback
    this.el.classList.add('clippy-moving')
    
    // Play movement animation
    this.play(moveAnim)
    
    // Animate movement
    const animateStep = (currentTime) => {
      if (!this.isMoving) {
        this.el.classList.remove('clippy-moving')
        if (callback) callback()
        return
      }
      
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      // Ease in-out for smooth movement
      const easeProgress = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2
      
      // Add a slight bounce/float effect
      const bounce = Math.sin(progress * Math.PI * 3) * (1 - progress) * 5
      
      const newX = startX + deltaX * easeProgress
      const newY = startY + deltaY * easeProgress - bounce
      
      this.el.style.left = `${newX}px`
      this.el.style.top = `${newY}px`
      
      // Keep balloon following during movement
      this._repositionBalloon()
      
      if (progress < 1) {
        this._moveAnimFrame = requestAnimationFrame(animateStep)
      } else {
        // Movement complete
        this.isMoving = false
        this.el.classList.remove('clippy-moving')
        this.el.style.left = `${targetX}px`
        this.el.style.top = `${targetY}px`
        this._repositionBalloon()
        if (callback) callback()
      }
    }
    
    this._moveAnimFrame = requestAnimationFrame(animateStep)
  }

  // Stop any current movement
  stopMoving() {
    this.isMoving = false
    if (this._moveAnimFrame) {
      cancelAnimationFrame(this._moveAnimFrame)
      this._moveAnimFrame = null
    }
    this.el.classList.remove('clippy-moving')
  }

  // Gesture toward a target element or position
  gestureAt(target, callback) {
    if (!this.isVisible || !this.container) {
      if (callback) callback()
      return
    }

    const containerRect = this.container.getBoundingClientRect()
    const clippyRect = this.el.getBoundingClientRect()
    const scaledWidth = this.config.frameWidth * this.config.scale
    const scaledHeight = this.config.frameHeight * this.config.scale
    
    // Clippy's center position
    const clippyCenterX = clippyRect.left - containerRect.left + scaledWidth / 2
    const clippyCenterY = clippyRect.top - containerRect.top + scaledHeight / 2
    
    // Get target position
    let targetX, targetY
    
    if (target instanceof Element) {
      // Target is a DOM element
      const targetRect = target.getBoundingClientRect()
      targetX = targetRect.left - containerRect.left + targetRect.width / 2
      targetY = targetRect.top - containerRect.top + targetRect.height / 2
    } else if (typeof target === 'object' && target !== null) {
      // Target is {x, y} coordinates
      targetX = target.x
      targetY = target.y
    } else {
      if (callback) callback()
      return
    }
    
    // Calculate direction from Clippy to target
    const deltaX = targetX - clippyCenterX
    const deltaY = targetY - clippyCenterY
    const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI)
    
    // Choose the appropriate gesture animation based on direction
    let gestureAnim
    
    // 8-direction gesture selection
    if (angle >= -22.5 && angle < 22.5) {
      gestureAnim = 'GestureRight'
    } else if (angle >= 22.5 && angle < 67.5) {
      gestureAnim = 'LookDownRight'
    } else if (angle >= 67.5 && angle < 112.5) {
      gestureAnim = 'GestureDown'
    } else if (angle >= 112.5 && angle < 157.5) {
      gestureAnim = 'LookDownLeft'
    } else if (angle >= 157.5 || angle < -157.5) {
      gestureAnim = 'GestureLeft'
    } else if (angle >= -157.5 && angle < -112.5) {
      gestureAnim = 'LookUpLeft'
    } else if (angle >= -112.5 && angle < -67.5) {
      gestureAnim = 'GestureUp'
    } else {
      gestureAnim = 'LookUpRight'
    }
    
    this.play(gestureAnim, callback)
  }

  // Move to a target and then gesture at it (for tips)
  moveToAndGesture(targetElement, text, callback) {
    if (!this.isVisible || !this.container || !targetElement) {
      if (callback) callback()
      return
    }

    const containerRect = this.container.getBoundingClientRect()
    const targetRect = targetElement.getBoundingClientRect()
    const scaledWidth = this.config.frameWidth * this.config.scale
    const scaledHeight = this.config.frameHeight * this.config.scale
    
    // Calculate target's center relative to container
    const targetCenterX = targetRect.left - containerRect.left + targetRect.width / 2
    const targetCenterY = targetRect.top - containerRect.top + targetRect.height / 2
    
    // Position Clippy near the target but not overlapping
    // Try to position to the right of the target first
    let clippyX = targetCenterX + targetRect.width / 2 + 20
    let clippyY = targetCenterY - scaledHeight / 2
    
    // If that would go off screen, try left side
    if (clippyX + scaledWidth > containerRect.width - 10) {
      clippyX = targetCenterX - targetRect.width / 2 - scaledWidth - 20
    }
    
    // Keep within vertical bounds
    clippyY = Math.max(10, Math.min(containerRect.height - scaledHeight - 40, clippyY))
    
    // If still off screen horizontally, position below/above
    if (clippyX < 10) {
      clippyX = Math.max(10, targetCenterX - scaledWidth / 2)
      clippyY = targetCenterY + targetRect.height / 2 + 20
      
      if (clippyY + scaledHeight > containerRect.height - 40) {
        clippyY = targetCenterY - targetRect.height / 2 - scaledHeight - 20
      }
    }
    
    // Move to position, then gesture and speak
    this.moveTo(clippyX, clippyY, () => {
      this.gestureAt(targetElement, () => {
        if (text) {
          this.speak(text)
        }
        if (callback) callback()
      })
    })
  }

  // Get current position
  getPosition() {
    if (!this.container) return { x: 0, y: 0 }
    
    const rect = this.el.getBoundingClientRect()
    const containerRect = this.container.getBoundingClientRect()
    
    return {
      x: rect.left - containerRect.left,
      y: rect.top - containerRect.top
    }
  }

  // Ensure Clippy is positioned correctly within container bounds
  // Call this before show() to fix initial positioning issues
  ensureInBounds() {
    if (!this.container) return
    
    const containerRect = this.container.getBoundingClientRect()
    const scaledWidth = this.config.frameWidth * this.config.scale
    const scaledHeight = this.config.frameHeight * this.config.scale
    const taskbarHeight = 30
    const margin = 20
    
    // Position at bottom-right corner
    const targetLeft = containerRect.width - scaledWidth - margin
    const targetTop = containerRect.height - scaledHeight - taskbarHeight - margin
    
    // Clamp to valid bounds
    const left = Math.max(margin, Math.min(containerRect.width - scaledWidth - margin, targetLeft))
    const top = Math.max(margin, Math.min(containerRect.height - scaledHeight - taskbarHeight - margin, targetTop))
    
    this.el.style.left = `${left}px`
    this.el.style.top = `${top}px`
    this.el.style.right = 'auto'
    this.el.style.bottom = 'auto'
  }

  destroy() {
    this.stopMoving()
    if (this.animationTimer) clearTimeout(this.animationTimer)
    if (this.balloonTimer) clearTimeout(this.balloonTimer)
    if (this.balloonHideTimer) clearTimeout(this.balloonHideTimer)
    if (this._dragCleanup) this._dragCleanup()
    if (this._resizeHandler) window.removeEventListener('resize', this._resizeHandler)
    if (this._closeContextMenuHandler) document.removeEventListener('click', this._closeContextMenuHandler)
    if (this.balloon && this.balloon.parentNode) {
      this.balloon.parentNode.removeChild(this.balloon)
    }
    if (this.contextMenu && this.contextMenu.parentNode) {
      this.contextMenu.parentNode.removeChild(this.contextMenu)
    }
    if (this.el && this.el.parentNode) {
      this.el.parentNode.removeChild(this.el)
    }
  }
}

function ClippyAssistant({ activeWindowId, isBooting, containerRef }) {
  const [agent, setAgent] = useState(null)
  const [isHidden, setIsHidden] = useState(false)
  const lastWindowRef = useRef(null)
  const hasGreetedRef = useRef(false)
  const idleIntervalRef = useRef(null)
  const loadedRef = useRef(false)

  const getRandomTip = useCallback((windowId) => {
    const tips = TIPS[windowId] || TIPS.default
    return tips[Math.floor(Math.random() * tips.length)]
  }, [])

  // Load Clippy
  useEffect(() => {
    if (loadedRef.current || isBooting) return
    
    const container = containerRef?.current
    if (!container) return
    
    loadedRef.current = true

    const config = CLIPPY_CONFIG

    window.clippy = window.clippy || {}
    window.clippy.ready = (name, data) => {
      const el = document.createElement('div')
      el.className = 'clippy'
      
      // Calculate initial position using left/top based on actual container dimensions
      // This ensures Clippy is correctly positioned even if container layout isn't complete
      const containerRect = container.getBoundingClientRect()
      const scaledWidth = config.frameWidth * config.scale
      const scaledHeight = config.frameHeight * config.scale
      const taskbarHeight = 30
      const margin = 20
      
      // Position at bottom-right corner
      const initialLeft = containerRect.width - scaledWidth - margin
      const initialTop = containerRect.height - scaledHeight - taskbarHeight - margin
      
      el.style.cssText = `
        position: absolute;
        left: ${Math.max(margin, initialLeft)}px;
        top: ${Math.max(margin, initialTop)}px;
        width: ${config.frameWidth}px;
        height: ${config.frameHeight}px;
        background: url('/agents/Clippy/map.png') no-repeat;
        background-position: 0 0;
        z-index: 900;
        cursor: grab;
        display: none;
        transform: scale(${config.scale});
        transform-origin: top left;
      `
      container.appendChild(el)

      const clippyAgent = new ClippyAgent(el, data, '/agents/Clippy', config, container)
      
      // Set up hide callback
      clippyAgent.onHide = () => {
        setIsHidden(true)
      }
      
      setAgent(clippyAgent)
    }

    const script = document.createElement('script')
    script.src = '/agents/Clippy/agent.js'
    script.async = true
    document.head.appendChild(script)

    return () => {
      loadedRef.current = false
      if (idleIntervalRef.current) {
        clearInterval(idleIntervalRef.current)
      }
    }
  }, [isBooting, containerRef])

  // Initial greeting when Clippy loads
  useEffect(() => {
    if (!agent || isBooting || hasGreetedRef.current || isHidden) return

    hasGreetedRef.current = true

    // Wait for next animation frame to ensure container is fully laid out
    // This fixes the issue where Clippy could be positioned off-screen on initial load
    requestAnimationFrame(() => {
      // Reposition Clippy to ensure it's in the correct position before showing
      agent.ensureInBounds()
      agent.show()
    })

    setTimeout(() => {
      if (agent) {
        agent.play('Wave', () => {
          if (agent) {
            agent.speak("Hey there! I'm Clippy! Welcome to Cody's totally rad CodyOS 95 portfolio!", {
              buttons: [
                { 
                  label: "Who's Cody?", 
                  onClick: () => {
                    agent.play('Thinking', () => {
                      agent.speak("Cody's the genius who built this place! Full-stack developer, creative thinker, and my new best friend. Check out the About folder!", {
                        buttons: [
                          { 
                            label: "What can I do here?",
                            onClick: () => {
                              agent.play('GetAttention', () => {
                                agent.speak("Double-click the icons to explore! Try Projects for cool stuff, Terminal if you're feeling hacky, or Contact to say hi to Cody!", {
                                  buttons: [
                                    { label: "Awesome!", primary: true }
                                  ]
                                })
                              })
                            }
                          },
                          { label: "Thanks!", primary: true }
                        ]
                      })
                    })
                  }
                },
                { 
                  label: "Show me around!", 
                  onClick: () => {
                    agent.play('Explain', () => {
                      agent.speak("This whole portfolio is a love letter to the 90s! Try double-clicking folders, right-click for menus, and drag stuff around. It's like time travel!", {
                        buttons: [
                          { label: "Cool!", primary: true }
                        ]
                      })
                    })
                  }
                },
                { 
                  label: "I'm good!", 
                  primary: true 
                }
              ]
            })
          }
        })
      }
    }, 800)

    const idleAnimations = ['Idle1_1', 'IdleSideToSide', 'IdleFingerTap', 'IdleHeadScratch', 'IdleEyeBrowRaise', 'IdleAtom']
    idleIntervalRef.current = setInterval(() => {
      if (agent && !isHidden) {
        const anim = idleAnimations[Math.floor(Math.random() * idleAnimations.length)]
        agent.play(anim)
      }
    }, CLIPPY_CONFIG.idleInterval)

    return () => {
      if (idleIntervalRef.current) {
        clearInterval(idleIntervalRef.current)
      }
    }
  }, [agent, isBooting, isHidden])

  // React to window changes with contextual tips
  useEffect(() => {
    if (!agent || isBooting || isHidden) return

    if (activeWindowId && activeWindowId !== lastWindowRef.current) {
      lastWindowRef.current = activeWindowId

      const timer = setTimeout(() => {
        if (agent && !isHidden) {
          agent.play('GetAttention', () => {
            if (agent) {
              agent.speak(getRandomTip(activeWindowId))
            }
          })
        }
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [activeWindowId, agent, isBooting, getRandomTip, isHidden])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (agent) {
        agent.destroy()
      }
    }
  }, [agent])

  return null
}

export default ClippyAssistant
