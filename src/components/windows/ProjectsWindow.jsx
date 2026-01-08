import { useState } from 'react'
import MenuBar from '../MenuBar'
import folderIcon from '../../assets/icons/folder.svg'
import documentIcon from '../../assets/icons/document.svg'

const PROJECTS = [
  {
    id: 1,
    name: 'Project One',
    type: 'folder',
    description: 'A cool web application built with React',
    tech: ['React', 'Node.js', 'PostgreSQL'],
    link: 'https://github.com/yourusername/project-one'
  },
  {
    id: 2,
    name: 'Project Two',
    type: 'folder',
    description: 'Mobile-first responsive dashboard',
    tech: ['TypeScript', 'Next.js', 'Tailwind'],
    link: 'https://github.com/yourusername/project-two'
  },
  {
    id: 3,
    name: 'Project Three',
    type: 'folder',
    description: 'REST API with authentication',
    tech: ['Python', 'FastAPI', 'Redis'],
    link: 'https://github.com/yourusername/project-three'
  },
  {
    id: 4,
    name: 'README.txt',
    type: 'file',
    description: 'More projects coming soon! Check my GitHub for the latest.',
    link: 'https://github.com/yourusername'
  },
]

function ProjectsWindow() {
  const [selectedProject, setSelectedProject] = useState(null)
  const [viewMode, setViewMode] = useState('icons') // 'icons' or 'list'

  const handleProjectClick = (project) => {
    setSelectedProject(project)
  }

  const handleProjectDoubleClick = (project) => {
    if (project.link) {
      window.open(project.link, '_blank')
    }
  }

  const openSelected = () => {
    if (selectedProject?.link) {
      window.open(selectedProject.link, '_blank')
    }
  }

  const menus = [
    {
      label: 'File',
      items: [
        { label: 'Open', action: openSelected, disabled: !selectedProject },
        { separator: true },
        { label: 'Exit', disabled: true }
      ]
    },
    {
      label: 'Edit',
      items: [
        { label: 'Select All', shortcut: 'Ctrl+A', disabled: true }
      ]
    },
    {
      label: 'View',
      items: [
        { label: 'Large Icons', action: () => setViewMode('icons') },
        { label: 'List', action: () => setViewMode('list') },
        { separator: true },
        { label: 'Refresh', shortcut: 'F5', action: () => setSelectedProject(null) }
      ]
    },
    {
      label: 'Help',
      items: [
        { label: 'About Explorer', action: () => alert('My Projects\n\nDouble-click to open projects on GitHub.') }
      ]
    }
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MenuBar menus={menus} />

      {/* Address bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 6px',
        borderBottom: '1px solid #808080',
        backgroundColor: '#c0c0c0',
        flexShrink: 0
      }}>
        <span style={{ fontSize: '14px' }}>Address:</span>
        <input 
          type="text" 
          defaultValue="C:\Projects" 
          readOnly
          style={{ 
            flex: 1,
            fontSize: '14px',
            padding: '3px 6px',
            minWidth: 0
          }}
        />
      </div>
      
      {/* File listing */}
      <div style={{ 
        flex: 1, 
        backgroundColor: 'white',
        padding: '4px',
        overflow: 'auto',
        display: 'flex',
        flexDirection: viewMode === 'list' ? 'column' : 'row',
        flexWrap: viewMode === 'list' ? 'nowrap' : 'wrap',
        alignContent: 'flex-start',
        gap: viewMode === 'list' ? '0' : '4px'
      }}>
        {PROJECTS.map(project => (
          viewMode === 'list' ? (
            <div
              key={project.id}
              onClick={() => handleProjectClick(project)}
              onDoubleClick={() => handleProjectDoubleClick(project)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 6px',
                cursor: 'pointer',
                backgroundColor: selectedProject?.id === project.id ? '#000080' : 'transparent',
                color: selectedProject?.id === project.id ? 'white' : 'inherit'
              }}
            >
              <img 
                src={project.type === 'folder' ? folderIcon : documentIcon}
                alt=""
                style={{ width: '22px', height: '22px', imageRendering: 'pixelated' }}
                draggable={false}
              />
              <span style={{ fontSize: '14px' }}>{project.name}</span>
            </div>
          ) : (
            <div
              key={project.id}
              onClick={() => handleProjectClick(project)}
              onDoubleClick={() => handleProjectDoubleClick(project)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '80px',
                padding: '4px',
                cursor: 'pointer',
                backgroundColor: selectedProject?.id === project.id ? '#000080' : 'transparent',
                color: selectedProject?.id === project.id ? 'white' : 'inherit'
              }}
            >
              <img 
                src={project.type === 'folder' ? folderIcon : documentIcon}
                alt=""
                style={{ 
                  width: '48px', 
                  height: '48px',
                  imageRendering: 'pixelated'
                }}
                draggable={false}
              />
              <span style={{ 
                fontSize: '13px', 
                textAlign: 'center',
                wordBreak: 'break-word',
                lineHeight: 1.2
              }}>
                {project.name}
              </span>
            </div>
          )
        ))}
      </div>

      {/* Status bar */}
      <div className="status-bar" style={{ flexShrink: 0 }}>
        <p className="status-bar-field" style={{ 
          fontSize: '14px',
          padding: '4px 6px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {selectedProject 
            ? selectedProject.description
            : `${PROJECTS.length} object(s)`
          }
        </p>
      </div>
    </div>
  )
}

export default ProjectsWindow
