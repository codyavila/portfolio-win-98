import MenuBar from '../MenuBar'

function ResumeWindow() {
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
        { label: 'Paste', shortcut: 'Ctrl+V', disabled: true }
      ]
    },
    {
      label: 'View',
      items: [
        { label: 'Zoom In', disabled: true },
        { label: 'Zoom Out', disabled: true },
        { separator: true },
        { label: 'Page Layout', disabled: true }
      ]
    },
    {
      label: 'Help',
      items: [
        { label: 'Help Topics', disabled: true },
        { separator: true },
        { label: 'About Resume', action: () => alert('Resume.doc\n\nMy professional resume.') }
      ]
    }
  ]

  return (
    <div style={{ 
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: '#c0c0c0'
    }}>
      <MenuBar menus={menus} />

      {/* Document area */}
      <div style={{ 
        flex: 1,
        padding: '12px', 
        backgroundColor: 'white', 
        overflow: 'auto',
        fontFamily: 'Times New Roman, Georgia, serif',
        fontSize: '11px',
        lineHeight: 1.4
      }}>
        <div style={{ maxWidth: '100%' }}>
          <h1 style={{ 
            textAlign: 'center', 
            fontSize: '16px', 
            marginBottom: '3px',
            fontWeight: 'bold'
          }}>
            YOUR NAME
          </h1>
          <p style={{ 
            textAlign: 'center', 
            fontSize: '10px', 
            marginBottom: '12px',
            color: '#444'
          }}>
            your.email@example.com | github.com/yourusername | Your City
          </p>

          <hr style={{ border: 'none', borderTop: '1px solid black', marginBottom: '8px' }} />

          <section style={{ marginBottom: '12px' }}>
            <h2 style={{ 
              fontSize: '11px', 
              fontWeight: 'bold', 
              textTransform: 'uppercase',
              marginBottom: '4px',
              borderBottom: '1px solid #999',
              paddingBottom: '2px'
            }}>
              Summary
            </h2>
            <p>
              Passionate software developer with experience in full-stack 
              development. Love building user-friendly applications and 
              solving complex problems with clean, maintainable code.
            </p>
          </section>

          <section style={{ marginBottom: '12px' }}>
            <h2 style={{ 
              fontSize: '11px', 
              fontWeight: 'bold', 
              textTransform: 'uppercase',
              marginBottom: '4px',
              borderBottom: '1px solid #999',
              paddingBottom: '2px'
            }}>
              Technical Skills
            </h2>
            <p><strong>Languages:</strong> JavaScript, TypeScript, Python, SQL</p>
            <p><strong>Frontend:</strong> React, Vue.js, HTML5, CSS3, Tailwind</p>
            <p><strong>Backend:</strong> Node.js, Express, FastAPI, REST APIs</p>
            <p><strong>Databases:</strong> PostgreSQL, MongoDB, Redis</p>
            <p><strong>Tools:</strong> Git, Docker, AWS, Linux, CI/CD</p>
          </section>

          <section style={{ marginBottom: '12px' }}>
            <h2 style={{ 
              fontSize: '11px', 
              fontWeight: 'bold', 
              textTransform: 'uppercase',
              marginBottom: '4px',
              borderBottom: '1px solid #999',
              paddingBottom: '2px'
            }}>
              Experience
            </h2>
            <div style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>Software Developer</strong>
                <span>2022 - Present</span>
              </div>
              <div style={{ fontStyle: 'italic', marginBottom: '4px' }}>
                Company Name, City
              </div>
              <ul style={{ paddingLeft: '16px', margin: 0 }}>
                <li>Built and maintained web applications using React and Node.js</li>
                <li>Collaborated with team to implement new features</li>
                <li>Improved application performance and user experience</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 style={{ 
              fontSize: '11px', 
              fontWeight: 'bold', 
              textTransform: 'uppercase',
              marginBottom: '4px',
              borderBottom: '1px solid #999',
              paddingBottom: '2px'
            }}>
              Education
            </h2>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>B.S. Computer Science</strong>
              <span>2018 - 2022</span>
            </div>
            <div style={{ fontStyle: 'italic' }}>
              University Name
            </div>
          </section>
        </div>
      </div>

      {/* Status bar */}
      <div className="status-bar" style={{ flexShrink: 0 }}>
        <p className="status-bar-field" style={{ fontSize: '11px', padding: '2px 4px' }}>
          Resume.doc
        </p>
      </div>
    </div>
  )
}

export default ResumeWindow
