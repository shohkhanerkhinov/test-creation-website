'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  getTestById,
  getAllResponses,
  calculateTestScore,
  getTestAnswerDetails,
} from '@/lib/tests';
import Navigation from '@/components/Navigation';

export default function ResultsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const testId = params.id as string;
  const responseId = searchParams.get('responseId');

  const [test, setTest] = useState(null);
  const [response, setResponse] = useState(null);
  const [score, setScore] = useState(null);
  const [details, setDetails] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const foundTest = getTestById(testId);
    if (!foundTest) {
      setLoading(false);
      return;
    }

    setTest(foundTest);

    if (responseId) {
      const allResponses = getAllResponses();
      const foundResponse = allResponses.find(
        r => r.id === responseId && r.testId === testId
      );

      if (foundResponse) {
        setResponse(foundResponse);
        const calculatedScore = calculateTestScore(foundTest, foundResponse.answers);
        setScore(calculatedScore);
        const answerDetails = getTestAnswerDetails(foundTest, foundResponse.answers);
        setDetails(answerDetails);
      }
    }

    setLoading(false);
  }, [testId, responseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation user={null} />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-2xl text-foreground">Yuklanmoqda...</div>
        </div>
      </div>
    );
  }

  if (!test || !response || !score) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation user={null} />
        <div className="container mx-auto px-4 py-8">
          <Card className="max-w-md mx-auto">
            <CardContent className="pt-8 text-center space-y-4">
              <h2 className="text-2xl font-semibold text-foreground">Natija topilmadi</h2>
              <p className="text-muted-foreground">
                Kechirasiz, bu natija topilmadi
              </p>
              <Button
                onClick={() => router.push('/')}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Bosh Sahifaga Qaytish
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation user={null} />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl">Test Natijalari</CardTitle>
              <CardDescription>
                {response.userName} {response.userSurname}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-card rounded-lg p-6 text-center">
                  <p className="text-sm text-muted-foreground mb-2">Umumiy Natija</p>
                  <p className={`text-5xl font-bold ${getScoreColor(score.percentage)}`}>
                    {score.percentage}%
                  </p>
                </div>

                <div className="bg-card rounded-lg p-6 text-center">
                  <p className="text-sm text-muted-foreground mb-2">To'g'ri Javoblar</p>
                  <p className="text-5xl font-bold text-accent">
                    {score.correct}/{score.total}
                  </p>
                </div>
              </div>

              <div className="w-full bg-muted rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    score.percentage >= 80
                      ? 'bg-green-600'
                      : score.percentage >= 60
                      ? 'bg-yellow-600'
                      : 'bg-red-600'
                  }`}
                  style={{
                    width: `${score.percentage}%`,
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-foreground">Savollar va Javoblar</h2>

            {details.map((detail, index) => (
              <Card key={index} className={`border-2 ${detail.isCorrect ? 'border-green-500/50' : 'border-red-500/50'}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Savol {index + 1}</CardTitle>
                    <span
                      className={`text-sm font-semibold px-3 py-1 rounded ${
                        detail.isCorrect
                          ? 'bg-green-500/20 text-green-700'
                          : 'bg-red-500/20 text-red-700'
                      }`}
                    >
                      {detail.isCorrect ? 'To\'g\'ri' : 'Noto\'g\'ri'}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="font-semibold text-foreground mb-2">
                      {detail.question.text}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Sizning Javobingiz:</p>
                    <div className="bg-muted rounded p-3">
                      <p className="text-foreground font-medium">
                        {detail.userAnswer.toUpperCase()}: {detail.question.options[detail.userAnswer as keyof typeof detail.question.options]}
                      </p>
                    </div>
                  </div>

                  {!detail.isCorrect && (
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">To'g'ri Javob:</p>
                      <div className="bg-green-50 dark:bg-green-950/20 rounded p-3 border border-green-500/50">
                        <p className="text-foreground font-medium">
                          {detail.correctAnswer.toUpperCase()}: {detail.question.options[detail.correctAnswer as keyof typeof detail.question.options]}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex gap-4">
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full">
                Bosh Sahifaga
              </Button>
            </Link>
            <Link href="/test-finder" className="flex-1">
              <Button className="w-full bg-primary hover:bg-primary/90">
                Boshqa Test Topish
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
