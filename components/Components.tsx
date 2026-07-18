import React from 'react';
import { Loader2, X } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// --- BUTTONS ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children, variant = 'primary', size = 'md', isLoading, className = '', ...props
}) => {
  const baseStyles = "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl font-semibold tracking-[-0.01em] transition-[transform,background-color,border-color,color,box-shadow] duration-200 focus:outline-none focus:ring-2 focus:ring-azure/35 focus:ring-offset-2 focus:ring-offset-paper active:translate-y-px disabled:pointer-events-none disabled:opacity-45 disabled:shadow-none";

  const variants = {
    primary: "border border-azure bg-azure text-white shadow-[0_10px_28px_rgba(36,87,214,0.2)] hover:border-azure-hover hover:bg-azure-hover",
    secondary: "surface-elevated border border-ink/10 text-ink hover:border-ink/20 hover:bg-paleslate/70",
    outline: "border border-ink/20 bg-transparent text-ink hover:border-azure/50 hover:bg-azure/5 hover:text-azure",
    ghost: "border border-transparent text-ink/70 hover:bg-ink/5 hover:text-ink",
    warning: "border border-highlight/30 bg-highlight-light text-highlight-dark hover:border-highlight/50",
  };

  const sizes = {
    sm: "h-9 px-3 text-xs",
    md: "h-11 px-5 text-sm",
    lg: "h-12 px-6 text-[15px]",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
};

// --- CARDS ---
export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`surface-elevated rounded-2xl border border-ink/10 ${className}`} {...props}>
    {children}
  </div>
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`border-b border-ink/8 px-6 py-5 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ children, className = '', ...props }) => (
  <h3 className={`text-lg font-semibold tracking-[-0.025em] text-ink ${className}`} {...props}>
    {children}
  </h3>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-6 ${className}`} {...props}>
    {children}
  </div>
);

// --- INPUTS ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input: React.FC<InputProps> = ({ label, className = '', ...props }) => (
  <div className="w-full space-y-2">
    {label && <label className="block text-sm font-semibold text-ink">{label}</label>}
    <input
      className={`surface-elevated flex h-11 w-full rounded-xl border border-ink/12 px-3.5 py-2 text-sm text-ink placeholder:text-ink/45 transition-[border-color,box-shadow,background-color] focus:border-azure focus:outline-none focus:ring-4 focus:ring-azure/10 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  </div>
);

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({ label, className = '', ...props }) => (
  <div className="w-full space-y-2">
    {label && <label className="block text-sm font-semibold text-ink">{label}</label>}
    <textarea
      className={`surface-elevated flex min-h-[96px] w-full rounded-xl border border-ink/12 px-3.5 py-3 text-sm text-ink placeholder:text-ink/45 transition-[border-color,box-shadow,background-color] focus:border-azure focus:outline-none focus:ring-4 focus:ring-azure/10 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  </div>
);

// --- CHIPS ---
export const Chip: React.FC<{ label: string; onRemove?: () => void }> = ({ label, onRemove }) => (
  <span className="inline-flex items-center gap-1.5 rounded-lg border border-azure/20 bg-azure/8 px-2.5 py-1.5 text-xs font-semibold text-azure">
    {label}
    {onRemove && (
      <button onClick={onRemove} className="ml-0.5 rounded-md p-0.5 text-azure hover:bg-azure/10 hover:text-azure-hover">
        <span className="sr-only">Remove</span>
        <X size={12} strokeWidth={2} />
      </button>
    )}
  </span>
);

// --- JSON VIEWER ---
export const JsonViewer: React.FC<{ data: string | object }> = ({ data }) => {
  const content = typeof data === 'string' ? data : JSON.stringify(data, null, 2);

  return (
    <SyntaxHighlighter
      language="json"
      style={vscDarkPlus}
      customStyle={{
        borderRadius: '0.75rem',
        padding: '1.25rem',
        fontSize: '0.75rem',
        border: '1px solid rgba(255,255,255,0.08)',
        margin: 0,
      }}
    >
      {content}
    </SyntaxHighlighter>
  );
};
