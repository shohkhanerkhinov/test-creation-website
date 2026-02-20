'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  getTestById,
  getTestResponses,
  calculateTestScore,
} from '@/lib/tests';
import { getCurrentUser } from '@/lib/auth';
import Navigation from '@/components/Navigation';

export default function DashboardTestPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.id as string;

  const [user, setUser] = useState(null);
  const [test, setTest] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
    setUser(currentUser);

    const foundTest = getTestById(testId);
    if (!foundTest || foundTest.userId !== currentUser.id) {
      setTest(null);
    } else {
      setTest(foundTest);
      const testResponses = getTestResponses(testId);
      setResponses(testResponses);
    }
    setLoading(false);
  }, [testId, router]);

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

  if (!test) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation user={user} />
        <div className="container mx-auto px-4 py-8">
          <Card className="max-w-md mx-auto">
            <CardContent className="pt-8 text-center space-y-4">
              <h2 className="text-2xl font-semibold text-foreground">Test topilmadi</h2>
              <p className="text-muted-foreground">
                Bu ID li test mavjud emas yoki siz bu testning egasi emassiz
              </p>
              <Link href="/dashboard">
                <Button className="w-full bg-primary hover:bg-primary/90">
                  Dashboardga Qaytish
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-500/20 text-green-700';
    if (percentage >= 60) return 'bg-yellow-500/20 text-yellow-700';
    return 'bg-red-500/20 text-red-700';
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation user={user} />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                {test.title || `Test - ${test.questions.length} savol`}
              </h1>
              <p className="text-muted-foreground">
                {new Date(test.createdAt).toLocaleDateString('uz-UZ')}
              </p>
            </div>
            <Link href="/dashboard">
              <Button variant="outline">Orqaga</Button>
            </Link>
          </div>

          {responses.length === 0 ? (
            <Card>
              <CardContent className="pt-8 text-center space-y-4">
                <div className="text-5xl">📊</div>
                <h2 className="text-2xl font-semibold text-foreground">Hozircha javoblar yo'q</h2>
                <p className="text-muted-foreground">
                  Hali hech kim bu testni yechmagani
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="grid md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Jami Javob</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-primary">
                      {responses.length}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Avg. Foiz</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-accent">
                      {Math.round(
                        responses.reduce((sum, r) => {
                          const score = calculateTestScore(test, r.answers);
                          return sum + score.percentage;
                        }, 0) / responses.length
                      )}%
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Eng Yuqori</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">
                      {Math.max(
                        ...responses.map(r => calculateTestScore(test, r.answers).percentage)
                      )}%
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Eng Pastki</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-red-600">
                      {Math.min(
                        ...responses.map(r => calculateTestScore(test, r.answers).percentage)
                      )}%
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-3">
                {responses.map((response, index) => {
                  const score = calculateTestScore(test, response.answers);
                  return (
                    <Card key={response.id} className="border-l-4 border-l-primary">
                      <CardContent className="pt-6 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-foreground">
                            {response.userName} {response.userSurname}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(response.submittedAt).toLocaleDateString('uz-UZ')}
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className={`text-center px-4 py-2 rounded ${getScoreColor(score.percentage)}`}>
                            <p className="text-sm font-semibold">{score.percentage}%</p>
                            <p className="text-xs">{score.correct}/{score.total}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
