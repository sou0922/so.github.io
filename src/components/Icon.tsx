const icons = {
  mail: <g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="3" />
    <path d="m3 6 9 7 9-7" />
  </g>,
  github: <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.19 1.78 1.19 1.03 1.78 2.72 1.27 3.38.97.1-.75.4-1.26.73-1.55-2.58-.3-5.29-1.29-5.29-5.73 0-1.27.45-2.3 1.19-3.12-.12-.29-.52-1.47.11-3.07 0 0 .98-.31 3.2 1.19a11.1 11.1 0 0 1 5.81 0c2.21-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.78.12 3.07.74.82 1.19 1.85 1.19 3.12 0 4.45-2.72 5.43-5.31 5.72.42.36.79 1.07.79 2.16v3.18c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7Z" />,
  linkedin: <path fillRule="evenodd" d="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2ZM4.4 9.3v10.4h3.2V9.3Zm1.6-5.2a1.86 1.86 0 1 0 0 3.72 1.86 1.86 0 0 0 0-3.72ZM9.8 9.3v10.4H13v-5.15c0-1.36.26-2.68 1.95-2.68 1.68 0 1.7 1.56 1.7 2.77v5.06h3.2V14c0-2.8-.6-4.95-3.86-4.95a3.4 3.4 0 0 0-3.07 1.68V9.3Z" />,
  sun: <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="4.5" fill="#ffbd46" />
    <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5" />
  </g>,
  moon: <path d="M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z" />,
  chat: <g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
    <path d="M21.5 11.5c0 5-4 8.5-9.5 8.5a11 11 0 0 1-4-.7L3 21l1.4-4.4a8 8 0 0 1-2-5.1C2.4 6.7 6.6 3 12 3s9.5 3.7 9.5 8.5Z" />
    <path d="M8 11.5h.1m3.9 0h.1m3.9 0h.1" />
  </g>,
};

export default function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">{icons[name]}</svg>;
}
