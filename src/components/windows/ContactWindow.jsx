import { useState } from 'react'
import MenuBar from '../MenuBar'

function ContactWindow() {
  const [formData, setFormData] = useState({
    from: '',
    subject: '',
    message: ''
  })
  const [sent, setSent] = useState(false)

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSend = () => {
    const mailtoLink = `mailto:your.email@example.com?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(formData.message)}`
    window.location.href = mailtoLink
    setSent(true)
  }

  const handleClear = () => {
    setFormData({ from: '', subject: '', message: '' })
  }

  const menus = [
    {
      label: 'File',
      items: [
        { label: 'Send', shortcut: 'Ctrl+Enter', action: handleSend },
        { separator: true },
        { label: 'Save Draft', shortcut: 'Ctrl+S', disabled: true },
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
        { separator: true },
        { label: 'Clear All', action: handleClear }
      ]
    },
    {
      label: 'View',
      items: [
        { label: 'Formatting Toolbar', disabled: true },
        { label: 'Status Bar', disabled: true }
      ]
    },
    {
      label: 'Help',
      items: [
        { label: 'About Mail', action: () => alert('New Message\n\nSend me an email!') }
      ]
    }
  ]

  if (sent) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center',
        height: '100%',
        padding: '20px',
        backgroundColor: '#c0c0c0',
        textAlign: 'center'
      }}>
        <div style={{ 
          fontSize: '14px',
          marginBottom: '10px',
          padding: '10px 20px',
          border: '2px solid',
          borderColor: '#808080 #ffffff #ffffff #808080',
          backgroundColor: '#c0c0c0'
        }}>
          Opening email client...
        </div>
        <p style={{ fontSize: '14px', marginBottom: '16px' }}>
          Or email: your.email@example.com
        </p>
        <button 
          onClick={() => setSent(false)}
          style={{ fontSize: '14px', padding: '6px 16px' }}
        >
          New Message
        </button>
      </div>
    )
  }

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      backgroundColor: '#c0c0c0'
    }}>
      <MenuBar menus={menus} />
      
      {/* Email fields */}
      <div style={{ padding: '8px 12px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
          <label style={{ width: '60px', fontSize: '14px' }}>To:</label>
          <input 
            type="text" 
            value="your.email@example.com" 
            readOnly 
            style={{ 
              flex: 1,
              backgroundColor: '#e0e0e0',
              fontSize: '14px',
              padding: '4px 6px',
              minWidth: 0
            }}
          />
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
          <label style={{ width: '60px', fontSize: '14px' }}>From:</label>
          <input 
            type="email" 
            name="from"
            placeholder="your@email.com"
            value={formData.from}
            onChange={handleChange}
            style={{ 
              flex: 1,
              fontSize: '14px',
              padding: '4px 6px',
              minWidth: 0
            }}
          />
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <label style={{ width: '60px', fontSize: '14px' }}>Subject:</label>
          <input 
            type="text" 
            name="subject"
            placeholder="Hello!"
            value={formData.subject}
            onChange={handleChange}
            style={{ 
              flex: 1,
              fontSize: '14px',
              padding: '4px 6px',
              minWidth: 0
            }}
          />
        </div>
      </div>
      
      {/* Message body */}
      <div style={{ flex: 1, padding: '6px 12px', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <textarea
          name="message"
          placeholder="Write your message here..."
          value={formData.message}
          onChange={handleChange}
          style={{ 
            flex: 1,
            fontSize: '14px',
            padding: '6px',
            resize: 'none',
            minHeight: '80px'
          }}
        />
      </div>

      {/* Button bar */}
      <div style={{ 
        padding: '8px 12px', 
        display: 'flex', 
        gap: '6px',
        borderTop: '1px solid #808080',
        flexShrink: 0
      }}>
        <button 
          onClick={handleSend}
          style={{ fontSize: '14px', padding: '4px 16px' }}
        >
          Send
        </button>
        <button 
          onClick={handleClear}
          style={{ fontSize: '14px', padding: '4px 16px' }}
        >
          Clear
        </button>
      </div>
    </div>
  )
}

export default ContactWindow
