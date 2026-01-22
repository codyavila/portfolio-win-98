import { useState, useRef } from 'react'

// Classic 90s websites that work well with Wayback Machine
const RETRO_BOOKMARKS = [
  { name: 'Yahoo! 1999', url: 'http://www.yahoo.com', year: 1999 },
  { name: 'AltaVista', url: 'http://www.altavista.com', year: 1998 },
  { name: 'GeoCities', url: 'http://www.geocities.com', year: 1999 },
  { name: 'Netscape', url: 'http://www.netscape.com', year: 1997 },
  { name: 'Apple 1997', url: 'http://www.apple.com', year: 1997 },
  { name: 'Microsoft', url: 'http://www.microsoft.com', year: 1998 },
  { name: 'Amazon', url: 'http://www.amazon.com', year: 1999 },
  { name: 'CNN', url: 'http://www.cnn.com', year: 1998 },
  { name: 'Space Jam', url: 'http://www.spacejam.com', year: 1996 },
  { name: 'IMDB', url: 'http://www.imdb.com', year: 1999 },
]

// Bookmarks for quick navigation  
const BOOKMARKS = [
  { name: 'My Portfolio', url: 'about:portfolio' },
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'LinkedIn', url: 'https://linkedin.com' },
]

// Fun fake websites for the browser
const FAKE_PAGES = {
  'about:blank': {
    title: 'Blank Page',
    content: null
  },
  'about:portfolio': {
    title: 'Welcome to My Portfolio',
    content: `
      <div style="font-family: 'Times New Roman', serif; padding: 20px; background: #fff;">
        <h1 style="color: #000080; border-bottom: 2px solid #000080; padding-bottom: 10px;">
          Welcome to My Portfolio!
        </h1>
        <p style="font-size: 14px; line-height: 1.6;">
          Thank you for visiting my portfolio website! This site works best with 
          <strong>Internet Explorer 4.0</strong> or higher.
        </p>
        <hr style="border: 1px inset #ccc; margin: 20px 0;" />
        <h2 style="color: #800000;">🕰️ Time Travel Mode 🕰️</h2>
        <div style="background: #ffffcc; padding: 10px; border: 2px inset #ccc; margin: 10px 0;">
          <p style="font-size: 13px; margin: 0 0 8px 0;">
            <strong>This is a REAL browser!</strong> With Time Travel enabled, you can browse 
            actual websites from the 1990s using the <a href="https://archive.org" target="_blank">Internet Archive's Wayback Machine</a>.
          </p>
          <p style="font-size: 12px; margin: 0;">
            <strong>Try it:</strong> Click "🕰️ 90s Sites" in the toolbar to explore classic websites 
            like Yahoo!, GeoCities, Netscape, and more as they appeared in the late 90s!
          </p>
        </div>
        <h2 style="color: #800000;">* Site Features *</h2>
        <ul style="font-size: 13px;">
          <li>Best viewed at 800x600 resolution</li>
          <li>Browse REAL archived 90s websites!</li>
          <li>Select year (1996-2001) to time travel</li>
          <li>Now with DHTML effects!</li>
        </ul>
        <hr style="border: 1px inset #ccc; margin: 20px 0;" />
        <center>
          <p style="font-size: 11px; color: #666;">
            * You are visitor #1,337 *<br/>
            Last updated: January 1999
          </p>
          <table border="1" cellpadding="4" style="margin-top: 10px;">
            <tr><td style="background: #000080; color: #fff; font-size: 10px;">Best viewed with Internet Explorer</td></tr>
          </table>
        </center>
      </div>
    `
  },
  'about:error': {
    title: 'Cannot find server',
    content: `
      <div style="font-family: Arial, sans-serif; padding: 40px; text-align: center;">
        <h1 style="color: #000;">The page cannot be displayed</h1>
        <hr style="border: 1px solid #ccc; margin: 20px auto; width: 80%;" />
        <p style="font-size: 12px; color: #333;">
          The page you are looking for is currently unavailable. The Web site might be 
          experiencing technical difficulties, or you may need to adjust your browser settings.
        </p>
        <br/>
        <p style="font-size: 11px; color: #666;">
          Please try the following:
        </p>
        <ul style="text-align: left; display: inline-block; font-size: 11px;">
          <li>Click the Refresh button, or try again later.</li>
          <li>If you typed the page address in the Address bar, make sure that it is spelled correctly.</li>
          <li>Check your Internet connection settings.</li>
        </ul>
        <br/><br/>
        <p style="font-size: 11px; color: #0000ff; text-decoration: underline; cursor: pointer;">
          Cannot find server or DNS Error<br/>
          Internet Explorer
        </p>
      </div>
    `
  },
  'about:404': {
    title: 'HTTP 404 Not Found',
    content: `
      <div style="font-family: Arial, sans-serif; padding: 40px; background: #fff;">
        <h1 style="color: #000; font-size: 18px;">HTTP 404 - File not found</h1>
        <hr style="border: 1px solid #ccc; margin: 15px 0;" />
        <div style="background: #ffffcc; border: 1px solid #ccc; padding: 15px; margin: 15px 0;">
          <p style="font-size: 12px; color: #333; margin: 0;">
            <strong>Internet Explorer</strong><br/><br/>
            The page you are looking for might have been removed, had its name changed, 
            or is temporarily unavailable.
          </p>
        </div>
        <p style="font-size: 11px; color: #666; margin-top: 20px;">
          Please try the following:
        </p>
        <ul style="font-size: 11px; color: #333;">
          <li>If you typed the page address in the Address bar, make sure that it is spelled correctly.</li>
          <li>Open the home page, and then look for links to the information you want.</li>
          <li>Click the Back button to try another link.</li>
        </ul>
        <hr style="border: 1px solid #ccc; margin: 20px 0;" />
        <p style="font-size: 10px; color: #808080;">
          HTTP 404 - File not found<br/>
          Internet Explorer
        </p>
      </div>
    `
  },
  'about:not-archived': {
    title: 'Page Not Archived',
    content: `
      <div style="font-family: Arial, sans-serif; padding: 40px; background: #fff;">
        <h1 style="color: #000080; font-size: 18px;">🕰️ Page Not Found in Archive</h1>
        <hr style="border: 1px solid #ccc; margin: 15px 0;" />
        <div style="background: #ffffcc; border: 2px inset #ccc; padding: 15px; margin: 15px 0;">
          <p style="font-size: 12px; color: #333; margin: 0;">
            <strong>Wayback Machine Error</strong><br/><br/>
            Sorry, this page was not archived during the selected time period. 
            The Internet Archive's Wayback Machine doesn't have a snapshot of this URL.
          </p>
        </div>
        <p style="font-size: 11px; color: #666; margin-top: 20px;">
          <strong>Suggestions:</strong>
        </p>
        <ul style="font-size: 11px; color: #333;">
          <li>Try a different year - the page may have been archived at another time.</li>
          <li>Check if the URL is spelled correctly.</li>
          <li>Try one of the classic 90s sites from the bookmarks - they're guaranteed to work!</li>
          <li>Some websites weren't popular enough to be archived in the 90s.</li>
        </ul>
        <hr style="border: 1px solid #ccc; margin: 20px 0;" />
        <p style="font-size: 10px; color: #808080;">
          The Wayback Machine has been archiving websites since 1996.<br/>
          <a href="https://archive.org/about/" target="_blank" style="color: #0000ff;">Learn more about the Internet Archive</a>
        </p>
      </div>
    `
  }
}

function BrowserWindow() {
  const [currentUrl, setCurrentUrl] = useState('about:portfolio')
  const [addressBarValue, setAddressBarValue] = useState('http://www.myportfolio.com/')
  const [isLoading, setIsLoading] = useState(false)
  const [history, setHistory] = useState(['about:portfolio'])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [timeTravelMode, setTimeTravelMode] = useState(true) // Enable by default for 90s vibes
  const [selectedYear, setSelectedYear] = useState(1999)
  const [showRetroBookmarks, setShowRetroBookmarks] = useState(false)
  const [waybackStatus, setWaybackStatus] = useState(null) // 'checking', 'available', 'unavailable'
  const iframeRef = useRef(null)

  // Build Wayback Machine URL
  const getWaybackUrl = (url, year) => {
    // Format: https://web.archive.org/web/YYYYMMDD/url
    // Using January 1st of the selected year
    const timestamp = `${year}0101000000`
    // Remove any existing wayback prefix
    let cleanUrl = url
    if (url.includes('web.archive.org/web/')) {
      cleanUrl = url.replace(/https?:\/\/web\.archive\.org\/web\/\d+\//, '')
    }
    // Make sure URL has protocol
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = 'http://' + cleanUrl
    }
    return `https://web.archive.org/web/${timestamp}/${cleanUrl}`
  }

  // Check if URL is available on Wayback Machine and return the result
  const checkWaybackAvailability = async (url, year) => {
    if (!url || url.startsWith('about:')) return { available: false, url: null }
    
    setWaybackStatus('checking')
    try {
      let cleanUrl = url
      if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
        cleanUrl = 'http://' + cleanUrl
      }
      const response = await fetch(
        `https://archive.org/wayback/available?url=${encodeURIComponent(cleanUrl)}&timestamp=${year}0101`
      )
      const data = await response.json()
      if (data.archived_snapshots?.closest) {
        setWaybackStatus('available')
        // Return the actual archived URL from the API (more accurate than our constructed one)
        return { 
          available: true, 
          url: data.archived_snapshots.closest.url,
          timestamp: data.archived_snapshots.closest.timestamp
        }
      } else {
        setWaybackStatus('unavailable')
        return { available: false, url: null }
      }
    } catch (e) {
      setWaybackStatus('unavailable')
      return { available: false, url: null }
    }
  }

  const navigate = async (url, customYear = null) => {
    setIsLoading(true)
    setWaybackStatus(null)
    
    const year = customYear || selectedYear
    
    // Check if it's a fake page (no loading delay needed)
    if (url.startsWith('about:') || FAKE_PAGES[url]) {
      setCurrentUrl(url)
      // Add to history
      const newHistory = history.slice(0, historyIndex + 1)
      newHistory.push(url)
      setHistory(newHistory)
      setHistoryIndex(newHistory.length - 1)
      setIsLoading(false)
      return
    }
    
    // Normalize URL
    let fullUrl = url
    if (!fullUrl.startsWith('http://') && !fullUrl.startsWith('https://')) {
      fullUrl = 'http://' + fullUrl
    }
    
    // For time travel mode, check if the page is archived first
    if (timeTravelMode && !url.includes('web.archive.org')) {
      // Check availability with the Wayback Machine API
      const result = await checkWaybackAvailability(fullUrl, year)
      
      // Simulate 90s loading delay after API check
      await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200))
      
      if (result.available && result.url) {
        // Use the actual archived URL from the API (more accurate)
        setCurrentUrl(result.url)
      } else {
        // Show the "not archived" error page
        setCurrentUrl('about:not-archived')
      }
    } else {
      // Modern mode - just load directly (with short delay)
      await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500))
      setCurrentUrl(fullUrl)
    }
    
    // Add to history
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(url)
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
    
    setIsLoading(false)
  }

  const handleAddressSubmit = (e) => {
    e.preventDefault()
    navigate(addressBarValue)
  }

  const goBack = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      setCurrentUrl(history[newIndex])
      setAddressBarValue(history[newIndex])
    }
  }

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      setCurrentUrl(history[newIndex])
      setAddressBarValue(history[newIndex])
    }
  }

  const refresh = () => {
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 500)
  }

  const goHome = () => {
    setAddressBarValue('http://www.myportfolio.com/')
    navigate('about:portfolio')
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100%',
          backgroundColor: '#fff',
          fontFamily: 'Arial, sans-serif'
        }}>
          {timeTravelMode && (
            <div style={{ fontSize: '16px', marginBottom: '8px', color: '#000080' }}>
              🕰️ Traveling back to {selectedYear}...
            </div>
          )}
          <div style={{ fontSize: '14px', marginBottom: '10px' }}>
            {timeTravelMode ? 'Connecting to Wayback Machine...' : 'Opening page...'}
          </div>
          <div style={{ 
            width: '200px', 
            height: '20px', 
            border: '2px inset #ccc',
            backgroundColor: '#fff',
            overflow: 'hidden'
          }}>
            <div className="ie-loading-bar" />
          </div>
          {timeTravelMode && (
            <div style={{ fontSize: '10px', marginTop: '15px', color: '#666', textAlign: 'center' }}>
              <div>📞 Simulating 56k dial-up connection...</div>
              <div style={{ marginTop: '4px' }}>🎵 *modem noises* 🎵</div>
            </div>
          )}
        </div>
      )
    }

    const fakePage = FAKE_PAGES[currentUrl]
    if (fakePage) {
      if (fakePage.content) {
        return (
          <div 
            style={{ height: '100%', overflow: 'auto', backgroundColor: '#fff' }}
            dangerouslySetInnerHTML={{ __html: fakePage.content }}
          />
        )
      }
      return <div style={{ height: '100%', backgroundColor: '#fff' }} />
    }

    // For real URLs, try to show in iframe
    // Wayback Machine URLs typically work better than direct URLs
    if (currentUrl.startsWith('http')) {
      const isWaybackUrl = currentUrl.includes('web.archive.org')
      return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          {isWaybackUrl && (
            <div style={{
              backgroundColor: '#ffffcc',
              padding: '4px 8px',
              fontSize: '10px',
              borderBottom: '1px solid #ccc',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>🕰️ Viewing archived page from the Wayback Machine ({selectedYear})</span>
              <a 
                href={currentUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ color: '#0000ff', textDecoration: 'underline' }}
              >
                Open in new tab ↗
              </a>
            </div>
          )}
          <iframe
            ref={iframeRef}
            src={currentUrl}
            style={{ 
              width: '100%', 
              flex: 1,
              border: 'none',
              backgroundColor: '#fff'
            }}
            title="Browser Content"
            // Less restrictive sandbox for Wayback Machine
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            onError={() => setCurrentUrl('about:error')}
            referrerPolicy="no-referrer"
          />
        </div>
      )
    }

    return (
      <div 
        style={{ height: '100%', overflow: 'auto', backgroundColor: '#fff' }}
        dangerouslySetInnerHTML={{ __html: FAKE_PAGES['about:error'].content }}
      />
    )
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#c0c0c0' }}>
      {/* Menu Bar */}
      <div className="win98-menubar">
        <div className="win98-menu-item">
          <span className="win98-menu-label"><u>F</u>ile</span>
        </div>
        <div className="win98-menu-item">
          <span className="win98-menu-label"><u>E</u>dit</span>
        </div>
        <div className="win98-menu-item">
          <span className="win98-menu-label"><u>V</u>iew</span>
        </div>
        <div className="win98-menu-item">
          <span className="win98-menu-label"><u>G</u>o</span>
        </div>
        <div className="win98-menu-item">
          <span className="win98-menu-label">F<u>a</u>vorites</span>
        </div>
        <div className="win98-menu-item">
          <span className="win98-menu-label"><u>H</u>elp</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="ie-toolbar">
        <button className="ie-toolbar-btn" onClick={goBack} disabled={historyIndex === 0}>
          Back
        </button>
        <button className="ie-toolbar-btn" onClick={goForward} disabled={historyIndex >= history.length - 1}>
          Forward
        </button>
        <button className="ie-toolbar-btn" onClick={() => setCurrentUrl('about:blank')}>
          Stop
        </button>
        <button className="ie-toolbar-btn" onClick={refresh}>
          Refresh
        </button>
        <button className="ie-toolbar-btn" onClick={goHome}>
          Home
        </button>
        <div className="ie-toolbar-separator" />
        <button 
          className="ie-toolbar-btn" 
          onClick={() => setShowRetroBookmarks(!showRetroBookmarks)}
          style={{ 
            backgroundColor: showRetroBookmarks ? '#000080' : undefined,
            color: showRetroBookmarks ? '#fff' : undefined
          }}
        >
          🕰️ 90s Sites
        </button>
        <button className="ie-toolbar-btn">
          Favorites
        </button>
        <div className="ie-toolbar-separator" />
        {/* Time Travel Mode Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '0 4px' }}>
          <input
            type="checkbox"
            id="timeTravelMode"
            checked={timeTravelMode}
            onChange={(e) => setTimeTravelMode(e.target.checked)}
            style={{ margin: 0 }}
          />
          <label htmlFor="timeTravelMode" style={{ fontSize: '11px', whiteSpace: 'nowrap', cursor: 'pointer', color: '#000' }}>
            Time Travel
          </label>
          {timeTravelMode && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            >
              <option value={1996}>1996</option>
              <option value={1997}>1997</option>
              <option value={1998}>1998</option>
              <option value={1999}>1999</option>
              <option value={2000}>2000</option>
              <option value={2001}>2001</option>
            </select>
          )}
        </div>
      </div>

      {/* Address Bar */}
      <div className="ie-address-bar">
        <span className="ie-address-label">Address</span>
        <form onSubmit={handleAddressSubmit} style={{ flex: 1, display: 'flex' }}>
          <input
            type="text"
            value={addressBarValue}
            onChange={(e) => setAddressBarValue(e.target.value)}
            className="ie-address-input"
          />
        </form>
        <button className="ie-toolbar-btn" onClick={() => navigate(addressBarValue)}>
          Go
        </button>
      </div>

      {/* Links Bar / Bookmarks */}
      <div className="ie-links-bar">
        <span>Links</span>
        {BOOKMARKS.map((bookmark, i) => (
          <span
            key={i}
            onClick={() => {
              setAddressBarValue(bookmark.url)
              navigate(bookmark.url)
            }}
            className="ie-link"
          >
            {bookmark.name}
          </span>
        ))}
      </div>

      {/* Retro 90s Bookmarks Dropdown */}
      {showRetroBookmarks && (
        <div style={{
            backgroundColor: '#ffffcc',
            border: '2px inset #ccc',
            padding: '8px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '4px',
            fontSize: '11px'
          }}>
          <span style={{ fontWeight: 'bold', marginRight: '8px' }}>🕰️ Classic 90s Sites:</span>
          {RETRO_BOOKMARKS.map((site, i) => (
            <span
              key={i}
              onClick={() => {
                setAddressBarValue(site.url)
                setSelectedYear(site.year)
                navigate(site.url, site.year)
                setShowRetroBookmarks(false)
              }}
              style={{
                color: '#0000ff',
                textDecoration: 'underline',
                cursor: 'pointer',
                padding: '2px 6px',
                backgroundColor: '#fff',
                border: '1px outset #ccc'
              }}
              title={`View ${site.url} from ${site.year}`}
            >
              {site.name}
            </span>
          ))}
        </div>
      )}

      {/* Content Area */}
      <div className="ie-content-area">
        {renderContent()}
      </div>

      {/* Status Bar */}
      <div className="status-bar" style={{ flexShrink: 0 }}>
        <p className="status-bar-field" style={{ flex: 1 }}>
          {isLoading ? 'Opening page... (simulating 56k modem)' : 'Done'}
        </p>
        {timeTravelMode && (
          <p className="status-bar-field" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            🕰️ {selectedYear}
            {waybackStatus === 'checking' && ' ⏳'}
            {waybackStatus === 'available' && ' ✓'}
            {waybackStatus === 'unavailable' && ' ⚠️'}
          </p>
        )}
        <p className="status-bar-field">
          {timeTravelMode ? 'Wayback Machine' : 'Internet'}
        </p>
      </div>
    </div>
  )
}

export default BrowserWindow
