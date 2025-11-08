// Type declarations for Google Maps API

declare global {
  interface Window {
    google?: {
      maps?: {
        places?: any;
        [key: string]: any;
      };
      [key: string]: any;
    };
  }
}

// Custom element for Google Maps contextual Places widget
declare namespace JSX {
  interface IntrinsicElements {
    'gmp-place-contextual': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
      'context-token'?: string;
    }, HTMLElement>;
  }
}

export {};

