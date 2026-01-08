import { useState, useRef, useEffect, useCallback } from 'react'
import MenuBar from '../MenuBar'

const FILE_SYSTEM = {
  'C:\\': ['PORTFOLIO', 'WINDOWS', 'COMMAND.COM'],
  'C:\\PORTFOLIO': ['PROJECTS', 'ABOUT.TXT', 'README.TXT', 'SKILLS.TXT', 'CONTACT.TXT'],
  'C:\\PORTFOLIO\\PROJECTS': ['PROJECT1', 'PROJECT2', 'PROJECT3', 'README.TXT'],
}

const FILE_CONTENTS = {
  'ABOUT.TXT': `
========================================
        ABOUT ME
========================================

Hi! I'm a passionate software developer
who loves building things for the web.

I enjoy working across the full stack
and I'm always learning new technologies.

When I'm not coding, you can find me
exploring new tech, contributing to
open source, or drinking coffee.

========================================
`,
  'README.TXT': `
========================================
        WELCOME TO MY PORTFOLIO
========================================

Thanks for checking out my portfolio!

Navigate around using DOS commands:
  dir     - List files
  cd      - Change directory  
  type    - View file contents
  help    - See all commands

Or just explore the desktop icons!

========================================
`,
  'SKILLS.TXT': `
========================================
        TECHNICAL SKILLS
========================================

LANGUAGES
  JavaScript    ████████████████░░  90%
  TypeScript    ███████████████░░░  85%
  Python        ██████████████░░░░  80%
  SQL           █████████████░░░░░  75%

FRONTEND
  React         ████████████████░░  90%
  Vue.js        ████████████░░░░░░  70%
  HTML/CSS      ████████████████░░  90%

BACKEND
  Node.js       ███████████████░░░  85%
  Express       ██████████████░░░░  80%
  FastAPI       █████████████░░░░░  75%

DATABASES
  PostgreSQL    ██████████████░░░░  80%
  MongoDB       █████████████░░░░░  75%
  Redis         ████████████░░░░░░  70%

========================================
`,
  'CONTACT.TXT': `
========================================
        CONTACT INFORMATION
========================================

  Email:    your.email@example.com
  GitHub:   github.com/yourusername
  LinkedIn: linkedin.com/in/yourusername
  Twitter:  @yourusername
  Website:  yourwebsite.com

Feel free to reach out! I'm always
interested in new opportunities and
collaborations.

========================================
`,
}

const COMMANDS = {
  help: () => `
Available commands:
-------------------
  help          Show this help message
  about         About me
  skills        Technical skills (with bars!)
  contact       Contact information
  projects      List my projects
  
  dir           List directory contents
  cd <dir>      Change directory
  type <file>   View file contents
  cls           Clear screen
  
  ver           Show version
  date          Current date
  time          Current time
  echo <text>   Echo text back
  color <xx>    Change colors (e.g., 0A)
  
  whoami        Who am I?
  matrix        ???
  coffee        Essential developer fuel
`,
  
  about: () => FILE_CONTENTS['ABOUT.TXT'],
  skills: () => FILE_CONTENTS['SKILLS.TXT'],
  contact: () => FILE_CONTENTS['CONTACT.TXT'],
  
  projects: () => `
My Projects:
============

[1] PROJECT1 - React Web Application
    A cool web app built with React, Node.js
    and PostgreSQL. Features real-time updates
    and a modern responsive UI.
    
[2] PROJECT2 - Next.js Dashboard  
    Mobile-first responsive dashboard with
    TypeScript, Next.js, and Tailwind CSS.
    Includes charts and data visualization.

[3] PROJECT3 - Python REST API
    RESTful API with FastAPI, Redis caching,
    and comprehensive authentication system.

Type 'open <number>' to visit on GitHub
`,

  whoami: () => 'developer@portfolio',
  
  ver: () => `
Microsoft(R) Windows 95
   (C) Copyright Microsoft Corp 1981-1995.
`,
  
  date: () => {
    const now = new Date()
    return `Current date is ${now.toLocaleDateString('en-US', { weekday: 'short', month: '2-digit', day: '2-digit', year: 'numeric' })}`
  },
  
  time: () => {
    const now = new Date()
    return `Current time is ${now.toLocaleTimeString('en-US')}`
  },

  coffee: () => `
        ) )
       ( (
      ______
   .-"      "-.
  /    ____    \\
 |   .'    '.   |
 |  /   ()   \\  |
 | |          | |  COFFEE.EXE loaded!
 |  \\        /  |  
 |   '.____.'   |  Productivity increased
  \\            /   by mass. %, good
   '-.......-'     
`,

  matrix: () => 'MATRIX_MODE',

  crash: () => 'BSOD_MODE',
  bsod: () => 'BSOD_MODE',
}

function TerminalWindow() {
  const [history, setHistory] = useState([])
  const [currentInput, setCurrentInput] = useState('')
  const [commandHistory, setCommandHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [currentDir, setCurrentDir] = useState('C:\\PORTFOLIO')
  const [isBooting, setIsBooting] = useState(true)
  const [bootLines, setBootLines] = useState([])
  const [cursorVisible, setCursorVisible] = useState(true)
  const [colors, setColors] = useState({ bg: '#000000', fg: '#c0c0c0' })
  const [matrixMode, setMatrixMode] = useState(false)
  
  const inputRef = useRef(null)
  const terminalRef = useRef(null)

  // Boot sequence
  useEffect(() => {
    const bootSequence = [
      { text: 'Starting MS-DOS...', delay: 300 },
      { text: '', delay: 100 },
      { text: 'HIMEM is testing extended memory...done.', delay: 400 },
      { text: 'MOUSE driver installed.', delay: 200 },
      { text: '', delay: 100 },
      { text: 'C:\\>cd PORTFOLIO', delay: 300 },
      { text: '', delay: 100 },
      { text: 'Microsoft(R) Windows 95', delay: 200 },
      { text: '   (C) Copyright Microsoft Corp 1981-1995.', delay: 200 },
      { text: '', delay: 100 },
      { text: 'Welcome to the Portfolio Terminal!', delay: 200 },
      { text: 'Type "help" for available commands.', delay: 200 },
      { text: '', delay: 100 },
    ]

    let currentIndex = 0
    let totalDelay = 0

    bootSequence.forEach((line, index) => {
      totalDelay += line.delay
      setTimeout(() => {
        setBootLines(prev => [...prev, line.text])
        if (index === bootSequence.length - 1) {
          setTimeout(() => setIsBooting(false), 200)
        }
      }, totalDelay)
    })
  }, [])

  // Blinking cursor
  useEffect(() => {
    const interval = setInterval(() => {
      setCursorVisible(v => !v)
    }, 530)
    return () => clearInterval(interval)
  }, [])

  // Auto-scroll
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [history, bootLines])

  // Matrix effect
  useEffect(() => {
    if (!matrixMode) return
    
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*'
    const interval = setInterval(() => {
      const line = Array(50).fill(0).map(() => 
        chars[Math.floor(Math.random() * chars.length)]
      ).join('')
      setHistory(prev => [...prev.slice(-20), { type: 'matrix', content: line }])
    }, 100)

    const timeout = setTimeout(() => {
      setMatrixMode(false)
      clearInterval(interval)
      setHistory(prev => [...prev, { type: 'output', content: '\nMatrix mode deactivated. Welcome back to reality.\n' }])
    }, 5000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [matrixMode])

  const focusInput = () => {
    inputRef.current?.focus()
  }

  const clearTerminal = useCallback(() => {
    setHistory([])
  }, [])

  const parseColor = (code) => {
    const colorMap = {
      '0': '#000000', '1': '#000080', '2': '#008000', '3': '#008080',
      '4': '#800000', '5': '#800080', '6': '#808000', '7': '#c0c0c0',
      '8': '#808080', '9': '#0000ff', 'A': '#00ff00', 'B': '#00ffff',
      'C': '#ff0000', 'D': '#ff00ff', 'E': '#ffff00', 'F': '#ffffff',
    }
    return colorMap[code.toUpperCase()] || null
  }

  const processCommand = useCallback((cmd) => {
    const trimmedCmd = cmd.trim()
    const args = trimmedCmd.split(/\s+/)
    const command = args[0].toLowerCase()

    let output = ''

    if (command === '') {
      setHistory(prev => [...prev, { type: 'command', content: `${currentDir}>` }])
      return
    }

    if (command === 'cls' || command === 'clear') {
      clearTerminal()
      return
    }

    if (command === 'color' && args[1]) {
      const code = args[1].toUpperCase()
      if (code.length === 2) {
        const bg = parseColor(code[0])
        const fg = parseColor(code[1])
        if (bg && fg) {
          setColors({ bg, fg })
          output = ''
        } else {
          output = 'Invalid color code. Use two hex digits (0-F).'
        }
      } else {
        output = 'Usage: color <bg><fg> (e.g., color 0A for green on black)'
      }
    } else if (command === 'dir') {
      const contents = FILE_SYSTEM[currentDir]
      if (contents) {
        output = ` Volume in drive C is PORTFOLIO
 Volume Serial Number is 1337-C0DE

 Directory of ${currentDir}

.              <DIR>        01-01-95  12:00a
..             <DIR>        01-01-95  12:00a
${contents.map(item => {
  const isDir = FILE_SYSTEM[`${currentDir}\\${item}`]
  return `${item.padEnd(14)} ${isDir ? '<DIR>' : '     '}        01-01-95  12:00a`
}).join('\n')}
        ${contents.filter(c => !FILE_SYSTEM[`${currentDir}\\${c}`]).length} file(s)
        ${contents.filter(c => FILE_SYSTEM[`${currentDir}\\${c}`]).length} dir(s)`
      } else {
        output = 'Directory not found.'
      }
    } else if (command === 'cd') {
      if (!args[1]) {
        output = currentDir
      } else if (args[1] === '..') {
        const parts = currentDir.split('\\')
        if (parts.length > 1) {
          parts.pop()
          const newDir = parts.join('\\') || 'C:\\'
          if (FILE_SYSTEM[newDir] || newDir === 'C:\\') {
            setCurrentDir(newDir)
            output = ''
          }
        }
      } else if (args[1] === '\\' || args[1] === '/') {
        setCurrentDir('C:\\')
        output = ''
      } else {
        const newDir = `${currentDir}\\${args[1].toUpperCase()}`
        if (FILE_SYSTEM[newDir]) {
          setCurrentDir(newDir)
          output = ''
        } else {
          output = `The system cannot find the path specified.`
        }
      }
    } else if (command === 'type') {
      if (!args[1]) {
        output = 'Required parameter missing'
      } else {
        const fileName = args[1].toUpperCase()
        const content = FILE_CONTENTS[fileName]
        if (content) {
          output = content
        } else {
          output = `The system cannot find the file specified.`
        }
      }
    } else if (command === 'open' && args[1]) {
      const projectNum = parseInt(args[1])
      if (projectNum >= 1 && projectNum <= 3) {
        output = `Opening Project ${projectNum} on GitHub...`
        window.open('https://github.com/yourusername', '_blank')
      } else {
        output = `Project ${args[1]} not found. Type 'projects' to see available projects.`
      }
    } else if (command === 'echo') {
      output = args.slice(1).join(' ')
    } else if (command === 'matrix') {
      setMatrixMode(true)
      output = 'Entering the Matrix...'
    } else if (command === 'crash' || command === 'bsod') {
      output = 'Fatal exception in module PORTFOLIO.EXE at 0028:C0011E36...'
      // Trigger BSOD after a short delay for dramatic effect
      setTimeout(() => {
        window.dispatchEvent(new Event('triggerBSOD'))
      }, 500)
    } else if (COMMANDS[command]) {
      const result = typeof COMMANDS[command] === 'function' 
        ? COMMANDS[command]() 
        : COMMANDS[command]
      output = result
    } else {
      output = `'${command}' is not recognized as an internal or external command,
operable program or batch file.`
    }

    setHistory(prev => [
      ...prev,
      { type: 'command', content: `${currentDir}>${cmd}` },
      { type: 'output', content: output }
    ])
  }, [currentDir, clearTerminal])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      processCommand(currentInput)
      setCommandHistory(prev => currentInput ? [...prev, currentInput] : prev)
      setHistoryIndex(-1)
      setCurrentInput('')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 
          ? historyIndex + 1 
          : historyIndex
        setHistoryIndex(newIndex)
        setCurrentInput(commandHistory[commandHistory.length - 1 - newIndex] || '')
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1
        setHistoryIndex(newIndex)
        setCurrentInput(commandHistory[commandHistory.length - 1 - newIndex] || '')
      } else {
        setHistoryIndex(-1)
        setCurrentInput('')
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      // Simple tab completion for commands
      const cmds = ['help', 'about', 'skills', 'contact', 'projects', 'dir', 'cd', 'type', 'cls', 'clear', 'ver', 'date', 'time', 'echo', 'color', 'whoami', 'matrix', 'coffee', 'open', 'crash', 'bsod']
      const matches = cmds.filter(c => c.startsWith(currentInput.toLowerCase()))
      if (matches.length === 1) {
        setCurrentInput(matches[0])
      } else if (matches.length > 1 && currentInput) {
        setHistory(prev => [...prev, 
          { type: 'command', content: `${currentDir}>${currentInput}` },
          { type: 'output', content: matches.join('  ') }
        ])
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      clearTerminal()
    }
  }

  const menus = [
    {
      label: 'Edit',
      items: [
        { label: 'Clear Screen', shortcut: 'Ctrl+L', action: clearTerminal }
      ]
    },
    {
      label: 'View',
      items: [
        { label: 'Green on Black', action: () => setColors({ bg: '#000000', fg: '#00ff00' }) },
        { label: 'Amber on Black', action: () => setColors({ bg: '#000000', fg: '#ffb000' }) },
        { label: 'White on Blue', action: () => setColors({ bg: '#000080', fg: '#ffffff' }) },
        { label: 'Classic Gray', action: () => setColors({ bg: '#000000', fg: '#c0c0c0' }) }
      ]
    },
    {
      label: 'Help',
      items: [
        { label: 'Command List', action: () => processCommand('help') },
        { separator: true },
        { label: 'About', action: () => alert('MS-DOS Prompt\n\nA command-line interface.') }
      ]
    }
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MenuBar menus={menus} />
      <div 
        className="terminal-content" 
        onClick={focusInput}
        ref={terminalRef}
        style={{ 
          flex: 1,
          cursor: 'text', 
          overflow: 'auto',
          fontFamily: "'Lucida Console', 'Courier New', monospace",
          fontSize: '15px',
          lineHeight: '1.4',
          backgroundColor: colors.bg,
          color: colors.fg,
          padding: '12px',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all'
        }}
      >
        {/* Boot sequence */}
        {isBooting && bootLines.map((line, index) => (
          <div key={`boot-${index}`}>{line}</div>
        ))}
        
        {/* Command history */}
        {!isBooting && history.map((entry, index) => (
          <div 
            key={index} 
            style={{ 
              color: entry.type === 'matrix' 
                ? '#00ff00' 
                : colors.fg
            }}
          >
            {entry.content}
          </div>
        ))}
        
        {/* Input line with blinking cursor */}
        {!isBooting && !matrixMode && (
          <div style={{ color: colors.fg }}>
            <span>{currentDir}&gt;</span>
            <span>{currentInput}</span>
            <span 
              style={{ 
                backgroundColor: cursorVisible ? colors.fg : 'transparent',
                width: '7px',
                height: '13px',
                display: 'inline-block',
                verticalAlign: 'text-bottom'
              }}
            />
            {/* Hidden input for capturing keystrokes */}
            <input
              ref={inputRef}
              type="text"
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              style={{
                position: 'absolute',
                left: '-9999px',
                opacity: 0,
                width: '1px',
                height: '1px'
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default TerminalWindow
