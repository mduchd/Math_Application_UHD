import { AuthRoute, type AuthRouteParams } from '@/features/auth/components/AuthRoute';

export default function RegisterPage({ searchParams }: { searchParams: AuthRouteParams }) {
  return <AuthRoute mode="register" searchParams={searchParams} />;
}
