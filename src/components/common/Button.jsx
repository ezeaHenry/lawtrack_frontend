import { cn } from '../../utils/cn';

const Button = ({ children, variant = 'primary', className, disabled, ...props }) => {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
  };

  return (
    <button
      className={cn(variants[variant], 'disabled:opacity-50 disabled:cursor-not-allowed', className)}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
