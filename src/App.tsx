import { useState } from 'react'
import GeneratePage from './components/GeneratePage'
import BackgroundPage from './components/BackgroundPage'
import EditPage from './components/EditPage'
import TransformPage from './components/TransformPage'
import RestorePage from './components/RestorePage'
import ProductPage from './components/ProductPage'
import MaskPage from './components/MaskPage'
import BlendPage from './components/BlendPage'

type Page = 'generate' | 'background' | 'edit' | 'mask' | 'transform' | 'restore' | 'product' | 'blend'

const NAV = [
  { group: 'Create',     items: [{ id: 'generate'   as Page, icon: '✦',  label: 'Generate' }] },
  { group: 'Background', items: [{ id: 'background' as Page, icon: '⬡',  label: 'Background' }] },
  { group: 'Edit',       items: [
    { id: 'edit'  as Page, icon: '✎', label: 'Edit by Text' },
    { id: 'mask'  as Page, icon: '◈', label: 'Mask Editing' },
    { id: 'blend' as Page, icon: '⊕', label: 'Blend' },
  ]},
  { group: 'Transform',  items: [{ id: 'transform' as Page, icon: '⟳',  label: 'Transform' }] },
  { group: 'Restore',    items: [{ id: 'restore'   as Page, icon: '◎',  label: 'Restore' }] },
  { group: 'Product',    items: [{ id: 'product'   as Page, icon: '▣',  label: 'Product Shot' }] },
]

const PAGE_META: Record<Page, { icon: string; title: string; desc: string }> = {
  generate:   { icon: '✦', title: 'Generate Image',       desc: 'Create images from text using FIBO — Bria\'s state-of-the-art generation model' },
  background: { icon: '⬡', title: 'Background Operations', desc: 'Remove, replace, blur, or erase image backgrounds with one click' },
  edit:       { icon: '✎', title: 'Edit by Text',          desc: 'Edit images using natural language — add, replace, or erase objects without masks' },
  mask:       { icon: '◈', title: 'Mask Editing',          desc: 'Use a mask image to precisely inpaint or erase specific regions' },
  blend:      { icon: '⊕', title: 'Blend & Composite',     desc: 'Merge two images — apply textures, logos, or artwork onto products' },
  transform:  { icon: '⟳', title: 'Transform',             desc: 'Restyle, relight, change seasons, expand, enhance, or upscale images' },
  restore:    { icon: '◎', title: 'Restore & Convert',     desc: 'Restore old photos, colorize B&W images, or convert sketches to photos' },
  product:    { icon: '▣', title: 'Product Photography',   desc: 'Create professional lifestyle shots or integrate products into scenes' },
}

export default function App() {
  const [page, setPage] = useState<Page>('generate')

  const pages: Record<Page, React.ReactNode> = {
    generate: <GeneratePage />, background: <BackgroundPage />,
    edit: <EditPage />,         mask: <MaskPage />,
    transform: <TransformPage />, restore: <RestorePage />,
    product: <ProductPage />,   blend: <BlendPage />,
  }

  const meta = PAGE_META[page]

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-logo">
          <div className="logo-icon">✦</div>
          Bria AI Studio
          <span className="sub">/ powered by Bria</span>
        </div>
        <div className="status-dot ok">Connected</div>
      </header>

      <div className="body">
        {/* ── Sidebar ── */}
        <nav className="sidebar">
          {NAV.map(group => (
            <div key={group.group} className="nav-group">
              <div className="nav-group-label">{group.group}</div>
              {group.items.map(item => (
                <button
                  key={item.id}
                  className={`nav-item ${page === item.id ? 'active' : ''}`}
                  onClick={() => setPage(item.id)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          ))}

          <div className="sidebar-footer">
            <div className="sidebar-footer-text">
              <strong>24 API endpoints</strong><br />
              Generate · Edit · Background<br />
              Transform · Restore · Product
            </div>
          </div>
        </nav>

        {/* ── Content ── */}
        <main className="content">
          <div className="page-header">
            <div className="page-title">
              <div className="page-title-icon">{meta.icon}</div>
              {meta.title}
            </div>
            <div className="page-desc">{meta.desc}</div>
          </div>
          {pages[page]}
        </main>
      </div>
    </div>
  )
}
