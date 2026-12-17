import { Link } from 'react-router-dom';
import { useStore } from '../lib/store';

export default function Toast() {
  const { toast } = useStore();
  return (
    <div className={`toast ${toast ? 'show' : ''}`} role="status">
      <span>{toast?.msg}</span>
      {toast?.action && (
        <Link to={toast.action.to} viewTransition>
          {toast.action.label}
        </Link>
      )}
    </div>
  );
}
