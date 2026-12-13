'use client';

export function TechOrbitIcon({ id }) {
  switch (id) {
    case 'react':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#2DD4BF" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#2DD4BF" strokeWidth="1.4" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            stroke="#2DD4BF"
            strokeWidth="1.4"
            transform="rotate(60 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            stroke="#2DD4BF"
            strokeWidth="1.4"
            transform="rotate(120 12 12)"
          />
        </svg>
      );
    case 'nextjs':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="#F2F2F5" strokeWidth="1.4" />
          <path
            d="M8.5 16V8L16.5 18.2"
            stroke="#F2F2F5"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M15.2 8V12.5" stroke="#F2F2F5" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'python':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M11.9 3.5C8.9 3.5 9.1 4.8 9.1 4.8V6.8H14.8V7.6H7.4C7.4 7.6 4.5 7.3 4.5 11.4C4.5 15.5 7 15.2 7 15.2H8.6V13.1C8.6 13.1 8.5 10.6 11 10.6H14.5C14.5 10.6 16.7 10.6 16.7 8.4V5.6C16.7 5.6 17 3.5 11.9 3.5Z"
            stroke="#2DD4BF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M12.1 20.5C15.1 20.5 14.9 19.2 14.9 19.2V17.2H9.2V16.4H16.6C16.6 16.4 19.5 16.7 19.5 12.6C19.5 8.5 17 8.8 17 8.8H15.4V10.9C15.4 10.9 15.5 13.4 13 13.4H9.5C9.5 13.4 7.3 13.4 7.3 15.6V18.4C7.3 18.4 7 20.5 12.1 20.5Z"
            stroke="#8B5CF6"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'aws':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M6.5 12.5H17.2C19 12.5 20.2 11.4 20.2 9.8C20.2 8.4 19.2 7.3 17.8 7.1C17.2 5.1 15.3 3.8 13.1 3.8C10.5 3.8 8.4 5.7 8.1 8.2C6.1 8.3 4.6 9.8 4.6 11.6C4.6 12.1 5.4 12.5 6.5 12.5Z"
            stroke="#2DD4BF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M5 16.5C8.8 19.2 14.9 19.3 19 16.5"
            stroke="#8B5CF6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M16.8 15.8L19.4 16.3L18.4 18.7"
            stroke="#8B5CF6"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'nodejs':
    default:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M12 3.2L19.6 7.6V16.4L12 20.8L4.4 16.4V7.6L12 3.2Z"
            stroke="#8B5CF6"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 14.4V9.6L14.5 14.4V9.6"
            stroke="#2DD4BF"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
