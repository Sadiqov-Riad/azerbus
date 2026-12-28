import { Link, type LinkProps } from 'react-router-dom';
import { buttonClasses, type ButtonSize, type ButtonVariant } from './button-styles';

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export default function LinkButton({ variant, size, fullWidth, className, ...rest }: LinkButtonProps) {
  return <Link viewTransition className={buttonClasses({ variant, size, fullWidth, className })} {...rest} />;
}
