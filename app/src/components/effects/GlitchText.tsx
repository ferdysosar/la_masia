import { useEffect, useState } from 'react';

interface GlitchTextProps {
  text: string;
  className?: string;
}

export function GlitchText({ text, className = '' }: GlitchTextProps) {
  const [isGlitching, setIsGlitching] = useState(true);

  useEffect(() => {
    // Stop glitching after 2 seconds
    const timer = setTimeout(() => {
      setIsGlitching(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (!isGlitching) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`glitch ${className}`} data-text={text}>
      {text}
    </span>
  );
}
