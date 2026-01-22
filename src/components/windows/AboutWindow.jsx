import MenuBar from '../MenuBar'

function AboutWindow() {
  const aboutText = `========================================
        WELCOME TO MY PORTFOLIO
========================================

Hi! I'm [Your Name]

I'm a Software Developer passionate about
building great software and solving
interesting problems.

----------------------------------------

WHAT I DO:
  * Full-Stack Development
  * Web Applications
  * Problem Solving
  * Learning New Technologies

PHILOSOPHY:
  Write clean code. Build cool things.
  Keep it simple. Ship often.

----------------------------------------

Location: [Your City]
Website:  yourwebsite.com
GitHub:   github.com/yourusername

----------------------------------------

Thanks for stopping by! Feel free to
explore the other windows on my desktop.

Double-click "My Projects" to see my work!
`

  const menus = [
    {
      label: 'File',
      items: [
        { label: 'New', shortcut: 'Ctrl+N', disabled: true },
        { label: 'Open...', shortcut: 'Ctrl+O', disabled: true },
        { label: 'Save', shortcut: 'Ctrl+S', disabled: true },
        { separator: true },
        { label: 'Print...', shortcut: 'Ctrl+P', action: () => window.print() },
        { separator: true },
        { label: 'Exit', disabled: true }
      ]
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z', disabled: true },
        { separator: true },
        { label: 'Cut', shortcut: 'Ctrl+X', disabled: true },
        { label: 'Copy', shortcut: 'Ctrl+C', disabled: true },
        { label: 'Paste', shortcut: 'Ctrl+V', disabled: true },
        { label: 'Delete', shortcut: 'Del', disabled: true },
        { separator: true },
        { label: 'Select All', shortcut: 'Ctrl+A', disabled: true }
      ]
    },
    {
      label: 'Search',
      items: [
        { label: 'Find...', shortcut: 'Ctrl+F', disabled: true },
        { label: 'Find Next', shortcut: 'F3', disabled: true }
      ]
    },
    {
      label: 'Help',
      items: [
        { label: 'Help Topics', disabled: true },
        { separator: true },
        { label: 'About Notepad', action: () => alert('About - Notepad\n\nA simple text viewer for your portfolio.') }
      ]
    }
  ]

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <MenuBar menus={menus} />
      <textarea 
        className="notepad-content"
        defaultValue={aboutText}
        readOnly
        style={{
          flex: 1,
          fontFamily: "'Lucida Console', 'Courier New', monospace",
          fontSize: '12px',
          lineHeight: '1.3',
          color: '#000000',
          backgroundColor: '#ffffff',
          padding: '4px'
        }}
      />
      <div className="status-bar" style={{ flexShrink: 0 }}>
        <p className="status-bar-field" style={{ fontSize: '11px', padding: '2px 4px' }}>
          About.txt
        </p>
      </div>
    </div>
  )
}

export default AboutWindow
