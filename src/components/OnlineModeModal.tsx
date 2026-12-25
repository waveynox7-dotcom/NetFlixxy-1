import React, { useState, useEffect } from 'react';
import { Cloud, CloudOff, Globe, X, Trash2, ArrowRight } from 'lucide-react';

interface OnlineModeModalProps {
  isOpen: boolean;
  isOnlineMode: boolean;
  currentUrl: string;
  savedUrls: string[];
  onClose: () => void;
  onSwitchToOnline: (url: string) => void;
  onSwitchToOffline: () => void;
  onRemoveSavedUrl: (url: string) => void;
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export const OnlineModeModal: React.FC<OnlineModeModalProps> = ({
  isOpen,
  isOnlineMode,
  currentUrl,
  savedUrls,
  onClose,
  onSwitchToOnline,
  onSwitchToOffline,
  onRemoveSavedUrl
}) => {
  const [urlInput, setUrlInput] = useState(currentUrl || '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setUrlInput(currentUrl || '');
      setError('');
    }
  }, [isOpen, currentUrl]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeUrl(urlInput);
    if (!normalized) {
      setError('Please enter a valid website or stream URL.');
      return;
    }
    try {
      new URL(normalized);
    } catch {
      setError('Invalid URL format. Example: https://example.com');
      return;
    }
    onSwitchToOnline(normalized);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        backgroundColor: 'rgba(0, 0, 0, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '500px',
          background: '#181818',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '12px',
          padding: '26px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.85)',
          color: '#fff'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'rgba(229, 9, 20, 0.16)',
                border: '1px solid rgba(229, 9, 20, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#E50914'
              }}
            >
              <Cloud size={20} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
                {isOnlineMode ? 'Online Mode' : 'Switch to Online Mode'}
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#a3a3a3' }}>
                {isOnlineMode
                  ? 'Load another URL or switch back to your offline library'
                  : 'Browse & stream movies or series from a website URL inside NetFlixxy'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ccc',
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#d4d4d4', marginBottom: '8px' }}>
            Website or Stream URL (.m3u8 / .mp4 / site)
          </label>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#101010',
              border: error ? '1px solid #ef4444' : '1px solid rgba(255,255,255,0.18)',
              borderRadius: '8px',
              padding: '10px 12px'
            }}
          >
            <Globe size={16} color="#888" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="https://example.com"
              autoFocus
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#fff',
                fontSize: '14px'
              }}
            />
          </div>
          {error && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '6px', marginBottom: 0 }}>{error}</p>}

          {/* Saved / Recent URLs */}
          {savedUrls.length > 0 && (
            <div style={{ marginTop: '16px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#888', marginBottom: '8px' }}>
                Saved & Recent URLs
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '150px', overflowY: 'auto' }}>
                {savedUrls.map((url) => (
                  <div
                    key={url}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'rgba(255,255,255,0.05)',
                      borderRadius: '6px',
                      padding: '7px 10px',
                      gap: '8px'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onSwitchToOnline(url)}
                      style={{
                        flex: 1,
                        background: 'none',
                        border: 'none',
                        color: '#e5e5e5',
                        fontSize: '13px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {url}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSavedUrl(url)}
                      title="Remove URL"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#737373',
                        cursor: 'pointer',
                        padding: '2px',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '22px', gap: '10px' }}>
            {isOnlineMode ? (
              <button
                type="button"
                onClick={onSwitchToOffline}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '6px',
                  color: '#fff',
                  padding: '9px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <CloudOff size={15} />
                Back to Offline Mode
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: 'none',
                  borderRadius: '6px',
                  color: '#ccc',
                  padding: '9px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#E50914',
                border: 'none',
                borderRadius: '6px',
                color: '#fff',
                padding: '9px 18px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                marginLeft: 'auto'
              }}
            >
              {isOnlineMode ? 'Open URL' : 'Switch to Online Mode'}
              <ArrowRight size={15} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
