import { AuthContainer, type AuthMode } from './AuthContainer';
import { localRedirect } from '../utils/redirect';

export interface AuthRouteParams {
  role?: string | string[];
  redirect?: string | string[];
}

interface AuthRouteProps {
  mode: AuthMode;
  searchParams: AuthRouteParams;
  overlay?: boolean;
}

export function AuthRoute({ mode, searchParams, overlay }: AuthRouteProps) {
  return (
    <AuthContainer
      mode={mode}
      initialRole={searchParams.role === 'teacher' ? 'teacher' : 'student'}
      redirectPath={localRedirect(typeof searchParams.redirect === 'string' ? searchParams.redirect : null)}
      overlay={overlay}
    />
  );
}
