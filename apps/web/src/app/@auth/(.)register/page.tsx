import { AuthRoute, type AuthRouteParams } from '@/features/auth/components/AuthRoute';

export default function RegisterPopup({ searchParams }: { searchParams: AuthRouteParams }) {
  return <AuthRoute mode="register" searchParams={searchParams} overlay />;
}
