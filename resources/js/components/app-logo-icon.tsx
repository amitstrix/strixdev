import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M20 3.5 36.5 13v14L20 36.5 3.5 27V13L20 3.5Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
            />
            <path
                d="m20 12.2 7.8 4.5v6.6L20 27.8l-7.8-4.5v-6.6l7.8-4.5Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
            />
            <path
                d="M20 3.5v8.7m16.5.8-8.7 3.7M36.5 27l-8.7-3.7M20 36.5v-8.7M3.5 27l8.7-3.7M3.5 13l8.7 3.7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                opacity=".72"
            />
        </svg>
    );
}
