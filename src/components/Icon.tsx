import React from 'react';

export const RobomaestroIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    width="48" height="48"
    {...props}
  >
    <defs>
      <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#4F46E5', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#10B981', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    <path
      d="M50,10 C27.9,10 10,27.9 10,50 C10,72.1 27.9,90 50,90 C72.1,90 90,72.1 90,50 C90,27.9 72.1,10 50,10 Z"
      fill="url(#grad1)"
    />
    <path
      d="M40,35 L60,35 M50,35 L50,65 M42,65 L58,65"
      stroke="#FFFFFF"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M35,30 C40,25 60,25 65,30"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeLinecap="round"
    />
     <path
      d="M35,70 C40,75 60,75 65,70"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);
