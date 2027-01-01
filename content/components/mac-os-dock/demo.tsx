"use client";

import React, { useState } from 'react';
import MacOSDock from '@/components/ui/mac-os-dock';

// Simple stand-in app icons, drawn inline so the demo needs no image files.
const DOCK_GLYPHS: Record<string, [string, string]> = {
  files: ['#3b82f6', '<path d="M18 22h10l4 4h14v18H18z" fill="#fff"/>'],
  calculator: ['#f97316', '<rect x="21" y="16" width="22" height="32" rx="4" fill="#fff"/><rect x="25" y="20" width="14" height="7" rx="1.5" fill="#f97316"/><circle cx="27" cy="34" r="2" fill="#f97316"/><circle cx="37" cy="34" r="2" fill="#f97316"/><circle cx="27" cy="42" r="2" fill="#f97316"/><circle cx="37" cy="42" r="2" fill="#f97316"/>'],
  terminal: ['#18181b', '<path d="M20 24l8 8-8 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 42h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'],
  mail: ['#0ea5e9', '<rect x="16" y="21" width="32" height="22" rx="4" fill="#fff"/><path d="M18 24l14 11 14-11" fill="none" stroke="#0ea5e9" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'],
  notes: ['#facc15', '<rect x="19" y="16" width="26" height="32" rx="4" fill="#fff"/><path d="M24 25h16M24 32h16M24 39h10" stroke="#ca8a04" stroke-width="3" stroke-linecap="round"/>'],
  browser: ['#6366f1', '<circle cx="32" cy="32" r="15" fill="none" stroke="#fff" stroke-width="4"/><path d="M38 26l-3 9-9 3 3-9z" fill="#fff"/>'],
  photos: ['#ec4899', '<rect x="16" y="19" width="32" height="26" rx="4" fill="#fff"/><circle cx="25" cy="28" r="3" fill="#ec4899"/><path d="M19 42l9-9 6 6 4-4 7 7z" fill="#ec4899"/>'],
  music: ['#ef4444', '<path d="M27 42V22l16-4v20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="23" cy="42" r="5" fill="#fff"/><circle cx="39" cy="38" r="5" fill="#fff"/>'],
  calendar: ['#10b981', '<rect x="17" y="19" width="30" height="28" rx="4" fill="#fff"/><rect x="17" y="19" width="30" height="8" rx="4" fill="#065f46"/><circle cx="26" cy="35" r="2.5" fill="#10b981"/><circle cx="34" cy="35" r="2.5" fill="#10b981"/><circle cx="26" cy="42" r="2.5" fill="#10b981"/>'],
};
const dockIcon = (name: string) => {
  const [color, glyph] = DOCK_GLYPHS[name];
  return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="' + color + '"/>' + glyph + '</svg>');
};

// Sample apps
const sampleApps = [
  { id: 'finder', name: 'Files', icon: dockIcon('files') },
  { id: 'calculator', name: 'Calculator', icon: dockIcon('calculator') },
  { id: 'terminal', name: 'Terminal', icon: dockIcon('terminal') },
  { id: 'mail', name: 'Mail', icon: dockIcon('mail') },
  { id: 'notes', name: 'Notes', icon: dockIcon('notes') },
  { id: 'safari', name: 'Browser', icon: dockIcon('browser') },
  { id: 'photos', name: 'Photos', icon: dockIcon('photos') },
  { id: 'music', name: 'Music', icon: dockIcon('music') },
  { id: 'calendar', name: 'Calendar', icon: dockIcon('calendar') },
];

const DockDemo: React.FC = () => {
  const [openApps, setOpenApps] = useState<string[]>(['finder', 'safari']);

  const handleAppClick = (appId: string) => {
    console.log('App clicked:', appId);
    
    // Toggle app in openApps array
    setOpenApps(prev => 
      prev.includes(appId) 
        ? prev.filter(id => id !== appId)
        : [...prev, appId]
    );
  };

  return (
    <div style={{ 
      height: '100vh', 
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden'
    }}>
      {/* The Dock Component */}
      <MacOSDock
        apps={sampleApps}
        onAppClick={handleAppClick}
        openApps={openApps}
      />
    </div>
  );
};

export default DockDemo;
