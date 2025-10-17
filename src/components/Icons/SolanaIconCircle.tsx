import { useId } from 'react';

type Props = React.SVGAttributes<SVGElement>;

export function SolanaIconCircle(props: Props) {
  const id = useId();
  const uniqueId = `solana-gradient-${id}`;
  
  return (
    <svg
      {...props}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id={`${uniqueId}-a`} x1=".907" y1="-3.499" x2=".355" y2="1.923">
          <stop offset="0" stopColor="#00FFA3"/>
          <stop offset="1" stopColor="#DC1FFF"/>
        </linearGradient>
        <linearGradient id={`${uniqueId}-b`} x1=".666" y1="-1.129" x2=".114" y2="4.293">
          <stop offset="0" stopColor="#00FFA3"/>
          <stop offset="1" stopColor="#DC1FFF"/>
        </linearGradient>
        <linearGradient id={`${uniqueId}-c`} x1=".786" y1="-2.307" x2=".234" y2="3.115">
          <stop offset="0" stopColor="#00FFA3"/>
          <stop offset="1" stopColor="#DC1FFF"/>
        </linearGradient>
      </defs>
      <circle cy="20" cx="20" fill="#0d2121" r="20"/>
      <g transform="translate(5, 5) scale(0.75)">
        <path
          d="M10.97 25.44c0.16-0.16 0.38-0.25 0.61-0.25h21.16c0.39 0 0.58 0.47 0.31 0.74l-4.18 4.18c-0.16 0.16-0.38 0.25-0.61 0.25H7.1c-0.39 0-0.58-0.47-0.31-0.74l4.18-4.18z"
          fill={`url(#${uniqueId}-a)`}
        />
        <path
          d="M10.97 9.83c0.17-0.16 0.39-0.25 0.61-0.25h21.16c0.39 0 0.58 0.47 0.31 0.74l-4.18 4.18c-0.16 0.16-0.38 0.25-0.61 0.25H7.1c-0.39 0-0.58-0.47-0.31-0.74l4.18-4.18z"
          fill={`url(#${uniqueId}-b)`}
        />
        <path
          d="M28.87 17.59c-0.16-0.16-0.38-0.25-0.61-0.25H7.1c-0.39 0-0.58 0.47-0.31 0.74l4.18 4.18c0.16 0.16 0.38 0.25 0.61 0.25h21.16c0.39 0 0.58-0.47 0.31-0.74l-4.18-4.18z"
          fill={`url(#${uniqueId}-c)`}
        />
      </g>
    </svg>
  );
}
