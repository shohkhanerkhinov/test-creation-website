'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth';
import Navigation from '@/components/Navigation';

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary via-background to-secondary flex items-center justify-center">
        <div className="text-2xl text-foreground">Yuklanmoqda...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-background to-secondary">
      <Navigation user={user} />
      
      <main className="container mx-auto px-4 py-16">
        {user ? (
          <div className="space-y-12">
            <div className="text-center space-y-4">
              <h1 className="text-5xl font-bold text-foreground">
                Xush kelibsiz, {user.name}!
              </h1>
              <p className="text-xl text-muted-foreground">
                Testlarni yaratib va yechib, ko'nikmaningizni sinovdan o'tkazing
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <Card className="border-2 border-primary/20 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <CardTitle className="text-2xl">Yangi Test Yaratish</CardTitle>
                  <CardDescription>O'z testingizni yasab, boshqalarga taklif qiling</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/dashboard/create">
                    <Button size="lg" className="w-full bg-primary hover:bg-primary/90">
                      Test Yaratish
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="border-2 border-accent/20 hover:border-accent/50 transition-colors">
                <CardHeader>
                  <CardTitle className="text-2xl">Testlarni Boshqarish</CardTitle>
                  <CardDescription>Yaratgan testlaringizni ko'ring va natijalari</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/dashboard">
                    <Button size="lg" variant="outline" className="w-full">
                      Dashboard
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>

            <Card className="max-w-2xl mx-auto bg-card/50 border-dashed">
              <CardHeader>
                <CardTitle>Test ID orqali yechish</CardTitle>
                <CardDescription>Agar sizga test ID berilgan bo'lsa, quyidagi havola orqali yechishingiz mumkin</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Test yechish uchun avval ro'yxatdan o'tmagansiz ham bo'lsa,faqat test ID lar kerak
                </p>
                <Link href="/test-finder">
                  <Button variant="secondary" className="w-full">
                    Test Topish
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-12">
            <div className="text-center space-y-6">
              <h1 className="text-5xl md:text-6xl font-bold text-foreground text-balance">
                Onlayn Test Platformasiga Xush Kelibsiz
              </h1>
              <p className="text-xl text-muted-foreground text-balance">
                Testlarni yarating, yechib oling va natijalaringizni ko'ring
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Card className="border-primary/20">
                <CardHeader>
                  <div className="text-3xl mb-2">✏️</div>
                  <CardTitle>Testlarni Yarating</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  Savollarni kiritib, o'z testingizni yasab oling va boshqalarga taklif qiling
                </CardContent>
              </Card>

              <Card className="border-accent/20">
                <CardHeader>
                  <div className="text-3xl mb-2">📝</div>
                  <CardTitle>Testlarni Yechib Oling</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  Test ID orqali boshqalarning testlarini yechib, natijalani qarang
                </CardContent>
              </Card>

              <Card className="border-secondary/20">
                <CardHeader>
                  <div className="text-3xl mb-2">📊</div>
                  <CardTitle>Natijalarni Kuzating</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  O'z testlaringizning natijalari va boshqalarning natijalarini ko'ring
                </CardContent>
              </Card>
            </div>

            <div className="flex gap-4 justify-center">
              <Link href="/auth/signup">
                <Button size="lg" className="bg-primary hover:bg-primary/90">
                  Ro'yxatdan O'tish
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button size="lg" variant="outline">
                  Kirish
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
