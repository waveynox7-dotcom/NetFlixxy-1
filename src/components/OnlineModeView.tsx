import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { ArrowLeft, ArrowRight, RotateCw, CloudOff, Bookmark, Globe, Lock } from 'lucide-react';
import { normalizeUrl } from './OnlineModeModal';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      webview: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        allowpopups?: string;
        partition?: string;
      };
    }
  }
}

interface OnlineModeViewProps {
  url: string;
  savedUrls: string[];
  onChangeUrl: (url: string) => void;
  onToggleSaveUrl: (url: string) => void;
  onExitOnlineMode: () => void;
}

function isDirectVideoStream(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return /\.(m3u8|mp4|mkv|webm|mov)$/i.test(pathname);
  } catch {
    return /\.(m3u8|mp4|mkv|webm|mov)(\?|$)/i.test(url);
  }
}

export const OnlineModeView: React.FC<OnlineModeViewProps> = ({
  url,
  savedUrls,
  onChangeUrl,
  onToggleSaveUrl,
  onExitOnlineMode
}) => {
  const webviewRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [addressInput, setAddressInput] = useState(url);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  const isElectron = typeof window !== 'undefined' && Boolean((window as any).electronAPI);
  const directStream = isDirectVideoStream(url);
  const isSaved = savedUrls.includes(url);

  useEffect(() => {
    setAddressInput(url);
    setLoadError(null);
  }, [url]);

  // Direct stream playback via hls.js or native video
  useEffect(() => {
    if (!directStream || !videoRef.current) return;
    const video = videoRef.current;
    let hls: Hls | null = null;

    if (url.toLowerCase().includes('.m3u8') && Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setLoadError('Unable to load HLS stream. Check the URL or try opening the site directly.');
        }
      });
    } else {
      video.src = url;
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [url, directStream]);

  // Electron <webview> event listeners
  useEffect(() => {
    if (directStream || !isElectron) return;
    const wv = webviewRef.current;
    if (!wv) return;

    const handleStart = () => {
      setIsLoading(true);
      setLoadError(null);
    };
    const handleStop = () => {
      setIsLoading(false);
      try {
        setCanGoBack(wv.canGoBack());
        setCanGoForward(wv.canGoForward());
      } catch {}
    };
    const handleNavigate = (e: any) => {
      if (e?.url) {
        setAddressInput(e.url);
      }
      try {
        setCanGoBack(wv.canGoBack());
        setCanGoForward(wv.canGoForward());
      } catch {}
    };
    const handleFail = (e: any) => {
      // -3 is ERR_ABORTED (normal on redirects)
      if (e?.errorCode && e.errorCode !== -3) {
        setIsLoading(false);
        setLoadError(e.errorDescription || 'Failed to load website.');
      }
    };

    wv.addEventListener('did-start-loading', handleStart);
    wv.addEventListener('did-stop-loading', handleStop);
    wv.addEventListener('did-navigate', handleNavigate);
    wv.addEventListener('did-navigate-in-page', handleNavigate);
    wv.addEventListener('did-fail-load', handleFail);

    return () => {
      wv.removeEventListener('did-start-loading', handleStart);
      wv.removeEventListener('did-stop-loading', handleStop);
      wv.removeEventListener('did-navigate', handleNavigate);
      wv.removeEventListener('did-navigate-in-page', handleNavigate);
      wv.removeEventListener('did-fail-load', handleFail);
    };
  }, [url, directStream, isElectron]);

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeUrl(addressInput);
    if (!normalized) return;
    onChangeUrl(normalized);
  };

  return (
    <div
      style={{
        paddingTop: '68px',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0e0e0e'
      }}
    >
      {/* Online Browser Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 20px',
          backgroundColor: '#161616',
          borderBottom: '1px solid rgba(255,255,255,0.08)'
        }}
      >
        {/* Navigation Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            onClick={() => webviewRef.current?.goBack?.()}
            disabled={directStream || !canGoBack}
            title="Back"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: 'none',
              borderRadius: '6px',
              color: !directStream && canGoBack ? '#fff' : '#555',
              padding: '6px 8px',
              cursor: !directStream && canGoBack ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <ArrowLeft size={16} />
          </button>
          <button
            onClick={() => webviewRef.current?.goForward?.()}
            disabled={directStream || !canGoForward}
            title="Forward"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: 'none',
              borderRadius: '6px',
              color: !directStream && canGoForward ? '#fff' : '#555',
              padding: '6px 8px',
              cursor: !directStream && canGoForward ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() => {
              if (directStream && videoRef.current) {
                videoRef.current.load();
              } else {
                webviewRef.current?.reload?.();
              }
            }}
            title="Reload"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              padding: '6px 8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <RotateCw size={15} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Address Bar */}
        <form
          onSubmit={handleAddressSubmit}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#0b0b0b',
            border: '1px solid rgba(255,255,255,0.14)',
            borderRadius: '6px',
            padding: '6px 12px'
          }}
        >
          {url.startsWith('https://') ? (
            <Lock size={14} color="#22c55e" />
          ) : (
            <Globe size={14} color="#888" />
          )}
          <input
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            placeholder="Enter website or stream URL..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#e5e5e5',
              fontSize: '13px'
            }}
          />
        </form>

        {/* Save URL */}
        <button
          onClick={() => onToggleSaveUrl(url)}
          title={isSaved ? 'Remove from saved URLs' : 'Save this URL'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: isSaved ? 'rgba(229, 9, 20, 0.18)' : 'rgba(255,255,255,0.06)',
            border: isSaved ? '1px solid rgba(229, 9, 20, 0.5)' : '1px solid transparent',
            borderRadius: '6px',
            color: isSaved ? '#ff4d57' : '#d4d4d4',
            padding: '6px 10px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          <Bookmark size={14} fill={isSaved ? '#ff4d57' : 'none'} />
          {isSaved ? 'Saved' : 'Save'}
        </button>

        {/* Switch back to Offline Mode */}
        <button
          onClick={onExitOnlineMode}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#E50914',
            border: 'none',
            borderRadius: '6px',
            color: '#fff',
            padding: '6px 12px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <CloudOff size={14} />
          Offline Mode
        </button>
      </div>

      {/* Content Area */}
      <div style={{ flex: 1, position: 'relative', backgroundColor: '#000' }}>
        {loadError && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#111',
              color: '#fff',
              padding: '24px',
              textAlign: 'center'
            }}
          >
            <p style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>Could not load URL</p>
            <p style={{ fontSize: '13px', color: '#a3a3a3', maxWidth: '420px', marginBottom: '16px' }}>{loadError}</p>
            <button
              onClick={() => {
                setLoadError(null);
                webviewRef.current?.reload?.();
              }}
              style={{
                background: '#E50914',
                border: 'none',
                borderRadius: '6px',
                color: '#fff',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Try Again
            </button>
          </div>
        )}

        {directStream ? (
          <video
            ref={videoRef}
            controls
            autoPlay
            style={{ width: '100%', height: '100%', backgroundColor: '#000' }}
          />
        ) : isElectron ? (
          <webview
            ref={webviewRef}
            src={url}
            partition="persist:netflixxy-online"
            style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#000' }}
          />
        ) : (
          <iframe
            src={url}
            title="Online Mode"
            style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#000' }}
          />
        )}
      </div>
    </div>
  );
};
