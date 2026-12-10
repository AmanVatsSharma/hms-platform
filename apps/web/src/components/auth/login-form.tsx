'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function LoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  // Demo only: no credential check. Real auth arrives with the API (M0).
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    router.push('/dashboard');
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate={false}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="identifier">Email or staff ID</Label>
        <Input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          placeholder="rohan.mehta@sunrise.example"
          required
          className="h-11 bg-card"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11 bg-card"
        />
      </div>
      <Button type="submit" size="lg" disabled={pending} className="mt-1 h-11 text-[15px]">
        {pending ? <Loader2 className="animate-spin" /> : null}
        {pending ? 'Signing in…' : 'Sign in'}
        {pending ? null : <ArrowRight />}
      </Button>
    </form>
  );
}
