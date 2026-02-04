import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLogin } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/authStore';
import { loginSchema, LoginInput } from '@/lib/validators';
import { GoogleIcon, MicrosoftIcon } from '@/components/auth/OAuthIcons';
import NorthStarLogo from '@/public/northstarwhite.png';
import NorthStarLogoDark from '@/public/northstardark.png';

export default function LoginPage() {
  const { isAuthenticated } = useAuthStore();
  const { mutate: login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = (data: LoginInput) => {
    login(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8 space-y-3">
          <div className="flex justify-center">
            <img src={NorthStarLogo} alt="NorthStar logo" className="h-10 w-10 object-contain dark:hidden" />
            <img src={NorthStarLogoDark} alt="NorthStar logo" className="h-10 w-10 object-contain hidden dark:block" />
          </div>
          <span className="text-2xl font-semibold text-foreground tracking-tight">NorthStar</span>
        </div>
        <Card className="border-0 shadow-none bg-transparent">
          <CardHeader className="text-center px-0 pt-0">
            <CardTitle className="text-xl font-medium">Welcome back</CardTitle>
            <CardDescription>Sign in to your account to continue</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-sm text-red-500">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">or</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => toast.info('Sign in with Google — coming soon')}
              >
                <GoogleIcon className="h-4 w-4 mr-2" />
                Google
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => toast.info('Sign in with Microsoft — coming soon')}
              >
                <MicrosoftIcon className="h-4 w-4 mr-2" />
                Microsoft
              </Button>
            </div>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              <span className="font-medium">No backend?</span> Use{' '}
              <span className="font-mono">offline@demo.app</span> / <span className="font-mono">demo123</span>
            </p>
            <p className="mt-1 text-center text-xs text-muted-foreground">
              With backend: <span className="font-mono">demo@goliath.app</span> / <span className="font-mono">password123</span>
            </p>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/register" className="text-foreground hover:underline font-medium">
                Create one
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
