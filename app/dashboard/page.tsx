'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth';
import { getUserTests, Test, getTestResponses } from '@/lib/tests';
import Navigation from '@/components/Navigation';

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push('/auth/login');
    } else {
      setUser(currentUser);
      const userTests = getUserTests(currentUser.id);
      setTests(userTests);
    }
    setLoading(false);
  }, [router]);

  const copyTestId = (testId: string) => {
    navigator.clipboard.writeText(testId);
    alert('Test ID nusxalandi!');
  };

  const getTestStats = (testId: string) => {
    const responses = getTestResponses(testId);
    return {
      totalResponses: responses.length,
      averageScore: responses.length > 0
        ? Math.round(responses.reduce((sum, r) => {
            const correct = Object.values(r.answers).filter(ans => ans).length;
            return sum + correct;
          }, 0) / responses.length)
        : 0,
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation user={user} />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-2xl text-foreground">Yuklanmoqda...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-foreground">Dashboard</h1>
          <Link href="/dashboard/create">
            <Button className="bg-primary hover:bg-primary/90">
              Yangi Test Yaratish
            </Button>
          </Link>
        </div>

        {tests.length === 0 ? (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="pt-8 text-center space-y-4">
              <div className="text-5xl">📋</div>
              <h2 className="text-2xl font-semibold text-foreground">Hozircha test yo'q</h2>
              <p className="text-muted-foreground">
                Birinchi testingizni yaratish uchun pastdagi tugmani bosing
              </p>
              <Link href="/dashboard/create">
                <Button className="bg-primary hover:bg-primary/90">
                  Yangi Test Yaratish
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map((test) => {
              const stats = getTestStats(test.id);
              return (
                <Card key={test.id} className="flex flex-col hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg truncate">
                      {test.title || `Test - ${test.questions.length} savol`}
                    </CardTitle>
                    <CardDescription>
                      {new Date(test.createdAt).toLocaleDateString('uz-UZ')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="bg-accent/10 rounded p-3">
                        <p className="text-muted-foreground">Savollar</p>
                        <p className="text-2xl font-bold text-primary">
                          {test.questions.length}
                        </p>
                      </div>
                      <div className="bg-secondary/10 rounded p-3">
                        <p className="text-muted-foreground">Javob berdi</p>
                        <p className="text-2xl font-bold text-accent">
                          {stats.totalResponses}
                        </p>
                      </div>
                    </div>

                    <div className="bg-muted/30 rounded p-3 text-center">
                      <p className="text-xs text-muted-foreground mb-1">Test ID</p>
                      <p className="font-mono text-sm break-all text-foreground">
                        {test.id}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button
                        onClick={() => copyTestId(test.id)}
                        variant="outline"
                        className="w-full text-xs"
                      >
                        ID ni Nusxalash
                      </Button>
                      <Link href={`/dashboard/test/${test.id}`} className="w-full">
                        <Button className="w-full bg-primary hover:bg-primary/90 text-xs">
                          Natijalari Ko'rish
                        </Button>
                      </Link>
                      <Link href={`/test/${test.id}`} className="w-full">
                        <Button variant="secondary" className="w-full text-xs">
                          Testni Yechish
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
