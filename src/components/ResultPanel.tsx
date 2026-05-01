interface Props {
  loading: boolean
  loadingMsg?: string
  error: string
  resultUrl: string
  originalUrl?: string
}

export default function ResultPanel({ loading, loadingMsg, error, resultUrl, originalUrl }: Props) {
  const download = () => {
    const a = document.createElement('a')
    a.href = resultUrl
    a.download = 'bria-result.png'
    a.target = '_blank'
    a.click()
  }

  return (
    <div className="result-area">
      {loading && (
        <div className="loading-wrap">
          <div className="spinner" />
          <span>{loadingMsg || 'Processing'}<span className="loading-dots" /></span>
        </div>
      )}
      {error && (
        <div className="error-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {error}
        </div>
      )}
      {resultUrl && !loading && (
        <div className="card" style={{ marginTop: 0 }}>
          <div className="card-title">Result</div>
          {originalUrl ? (
            <div className="compare">
              <div className="compare-item">
                <div className="img-frame" style={{ marginBottom: 0 }}>
                  <div className="img-frame-label">Original</div>
                  <img src={originalUrl} alt="original" />
                </div>
              </div>
              <div className="compare-item">
                <div className="img-frame" style={{ marginBottom: 0 }}>
                  <div className="img-frame-label">Result</div>
                  <img src={resultUrl} alt="result" />
                </div>
              </div>
            </div>
          ) : (
            <div className="img-frame">
              <img src={resultUrl} alt="result" />
            </div>
          )}
          <div className="result-actions" style={{ marginTop: 12 }}>
            <button className="btn btn-primary" onClick={download}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download
            </button>
            <a className="btn btn-secondary" href={resultUrl} target="_blank" rel="noreferrer">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              Open full size
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
