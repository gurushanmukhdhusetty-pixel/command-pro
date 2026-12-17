import { Link } from 'react-router-dom';
import { useMeta } from '../lib/motion';

export default function NotFound() {
  useMeta('Not found');
  return (
    <div className="page nf">
      <div className="wrap">
        <p className="eyebrow">404</p>
        <h1 className="display">
          This piece has left <em>the vault</em>
        </h1>
        <Link to="/" viewTransition className="btn btn-dark">
          Back home
        </Link>
      </div>
    </div>
  );
}
