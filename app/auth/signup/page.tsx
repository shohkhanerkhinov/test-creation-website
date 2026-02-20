'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createUser } from '@/lib/auth';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password || !name || !surname) {
      setError('Barcha maydonlarni to\'ldiring');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Parol minimal 6 ta belgidan iborat bo\'lishi kerak');
      setLoading(false);
      return;
    }

    const user = createUser(email, password, name, surname);
    if (!user) {
      setError('Bu email bilan ro\'yxatdan o\'tgan foydalanuvchi allaqachon mavjud');
      setLoading(false);
      return;
    }

    router.push('/auth/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-background to-secondary flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Ro'yxatdan O'tish</CardTitle>
          <CardDescription>
            Yangi akkaunt yaratish uchun ma'lumotlarni kiritib oling
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Ism</Label>
              <Input
                id="name"
                placeholder="Alisher"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="surname">Familya</Label>
              <Input
                id="surname"
                placeholder="Navoiy"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Parol</Label>
              <Input
                id="password"
                type="password"
                placeholder="Minimal 6 ta belgi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-2 rounded-md text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90"
              disabled={loading}
            >
              {loading ? 'Yuklanmoqda...' : 'Ro\'yxatdan O\'tish'}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              Allaqachon akkaunt bor?{' '}
              <Link href="/auth/login" className="text-primary hover:underline font-semibold">
                Kirish
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
