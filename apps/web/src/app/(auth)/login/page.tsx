import { AuthRoute, type AuthRouteParams } from '@/features/auth/components/AuthRoute';

export default function LoginPage({ searchParams }: { searchParams: AuthRouteParams }) {
  return <AuthRoute mode="login" searchParams={searchParams} />;
}
