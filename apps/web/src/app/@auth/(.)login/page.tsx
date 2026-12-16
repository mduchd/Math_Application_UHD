import { AuthRoute, type AuthRouteParams } from '@/features/auth/components/AuthRoute';

export default function LoginPopup({ searchParams }: { searchParams: AuthRouteParams }) {
  return <AuthRoute mode="login" searchParams={searchParams} overlay />;
}
