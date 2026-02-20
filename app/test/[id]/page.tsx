'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { getTestById, submitTestResponse } from '@/lib/tests';
import Navigation from '@/components/Navigation';

export default function TestPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.id as string;

  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'info' | 'taking' | 'complete'>('info');
  const [userName, setUserName] = useState('');
  const [userSurname, setUserSurname] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const foundTest = getTestById(testId);
    if (!foundTest) {
      setTest(null);
    } else {
      setTest(foundTest);
      const initialAnswers = {};
      foundTest.questions.forEach(q => {
        initialAnswers[q.id] = '';
      });
      setAnswers(initialAnswers);
    }
    setLoading(false);
  }, [testId]);

  const handleStartTest = () => {
    if (!userName.trim() || !userSurname.trim()) {
      alert('Iltimos, ismingiz va familyangizni kiriting');
      return;
    }
    setStep('taking');
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    const allAnswered = test.questions.every(q => answers[q.id]);
    if (!allAnswered) {
      alert('Barcha savollarni javob bering');
      return;
    }

    setSubmitting(true);
    try {
      const response = submitTestResponse(testId, userName, userSurname, answers);
      router.push(`/test/${testId}/results?responseId=${response.id}`);
    } catch (error) {
      alert('Test taqdim etishda xatolik: ' + error.message);
      setSubmitting(false);
    }
  };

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

  if (!test) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation user={null} />
        <div className="container mx-auto px-4 py-8">
          <Card className="max-w-md mx-auto">
            <CardContent className="pt-8 text-center space-y-4">
              <h2 className="text-2xl font-semibold text-foreground">Test topilmadi</h2>
              <p className="text-muted-foreground">
                Bu ID li test mavjud emas yoki o'chirilgan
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

  return (
    <div className="min-h-screen bg-background">
      <Navigation user={null} />

      <main className="container mx-auto px-4 py-8">
        {step === 'info' && (
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle>Testni Boshlash</CardTitle>
              <CardDescription>
                Avval o'zingizning ismi-familyangizni kiriting
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Ism</Label>
                <Input
                  id="name"
                  placeholder="Ismingizni kiriting"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="surname">Familya</Label>
                <Input
                  id="surname"
                  placeholder="Familyangizni kiriting"
                  value={userSurname}
                  onChange={(e) => setUserSurname(e.target.value)}
                />
              </div>

              <Button
                onClick={handleStartTest}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Testni Boshlash
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 'taking' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-foreground">
                Savol {currentQuestionIndex + 1} / {test.questions.length}
              </h1>
              <div className="text-sm text-muted-foreground">
                {Object.values(answers).filter(Boolean).length}/{test.questions.length} javob berildi
              </div>
            </div>

            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all"
                style={{
                  width: `${((currentQuestionIndex + 1) / test.questions.length) * 100}%`,
                }}
              />
            </div>

            <Card>
              <CardHeader>
                <CardTitle>{test.questions[currentQuestionIndex].text}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <RadioGroup
                  value={answers[test.questions[currentQuestionIndex].id] || ''}
                  onValueChange={(value) =>
                    handleAnswerChange(test.questions[currentQuestionIndex].id, value)
                  }
                >
                  {Object.entries(
                    test.questions[currentQuestionIndex].options
                  ).map(([key, value]) => (
                    <div key={key} className="flex items-center space-x-2 p-3 rounded border hover:bg-muted/50">
                      <RadioGroupItem value={key} id={`option-${key}`} />
                      <label
                        htmlFor={`option-${key}`}
                        className="flex-1 cursor-pointer text-foreground"
                      >
                        {value}
                      </label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>

            <div className="flex justify-between gap-4">
              <Button
                onClick={handlePrev}
                variant="outline"
                disabled={currentQuestionIndex === 0}
              >
                Oldingi
              </Button>

              {currentQuestionIndex < test.questions.length - 1 ? (
                <Button onClick={handleNext} className="bg-primary hover:bg-primary/90">
                  Keyingi
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  className="bg-accent hover:bg-accent/90"
                  disabled={submitting}
                >
                  {submitting ? 'Taqdim etilmoqda...' : 'Testni Taqdim Etish'}
                </Button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
