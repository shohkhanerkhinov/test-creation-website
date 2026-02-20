'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getCurrentUser } from '@/lib/auth';
import { createTest, Question } from '@/lib/tests';
import Navigation from '@/components/Navigation';
import QuestionForm from '@/components/QuestionForm';

export default function CreateTestPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [questionCount, setQuestionCount] = useState('');
  const [questionsCreated, setQuestionsCreated] = useState<Question[]>([]);
  const [step, setStep] = useState<'count' | 'questions' | 'complete'>('count');
  const [testId, setTestId] = useState('');
  const [testCreating, setTestCreating] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push('/auth/login');
    } else {
      setUser(currentUser);
    }
    setLoading(false);
  }, [router]);

  const handleStartTest = () => {
    const count = parseInt(questionCount);
    if (isNaN(count) || count < 1 || count > 50) {
      alert('Iltimos, 1 dan 50 gacha sonni kiritib oling');
      return;
    }
    setQuestionsCreated(Array(count).fill(null).map((_, i) => ({
      id: `q-${i}`,
      text: '',
      options: { a: '', b: '', c: '', d: '' },
      correctAnswer: 'a' as const,
      order: i,
    })));
    setStep('questions');
  };

  const handleQuestionChange = (index: number, question: Question) => {
    const updated = [...questionsCreated];
    updated[index] = question;
    setQuestionsCreated(updated);
  };

  const handleCompleteTest = async () => {
    const allValid = questionsCreated.every(q =>
      q.text && q.options.a && q.options.b && q.options.c && q.options.d
    );

    if (!allValid) {
      alert('Barcha savollarni va variantlarni to\'ldiring');
      return;
    }

    setTestCreating(true);
    try {
      const newTest = createTest(user.id, questionsCreated);
      setTestId(newTest.id);
      setStep('complete');
    } catch (error) {
      alert('Test yaratishda xatolik: ' + error.message);
    } finally {
      setTestCreating(false);
    }
  };

  const copyTestId = () => {
    navigator.clipboard.writeText(testId);
    alert('Test ID nusxalandi!');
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
        {step === 'count' && (
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle>Yangi Test Yaratish</CardTitle>
              <CardDescription>Avval nechta savol bo'lishini kiriting</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="count">Savollar soni (1-50)</Label>
                <Input
                  id="count"
                  type="number"
                  placeholder="Masalan: 5"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(e.target.value)}
                  min="1"
                  max="50"
                />
              </div>
              <Button
                onClick={handleStartTest}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Davom Etish
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 'questions' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-foreground">
                Savollarni Kiritib Oling
              </h1>
              <div className="text-sm text-muted-foreground">
                {questionsCreated.filter(q => q.text && q.options.a && q.options.b && q.options.c && q.options.d).length}/{questionsCreated.length}
              </div>
            </div>

            <div className="space-y-4">
              {questionsCreated.map((question, index) => (
                <QuestionForm
                  key={index}
                  index={index + 1}
                  question={question}
                  onChange={(q) => handleQuestionChange(index, q)}
                />
              ))}
            </div>

            <div className="flex gap-4 justify-between sticky bottom-4">
              <Button
                variant="outline"
                onClick={() => {
                  setStep('count');
                  setQuestionsCreated([]);
                }}
              >
                Orqaga
              </Button>
              <Button
                onClick={handleCompleteTest}
                className="bg-accent hover:bg-accent/90"
                disabled={testCreating}
              >
                {testCreating ? 'Yaratilmoqda...' : 'Test Tayyorlash'}
              </Button>
            </div>
          </div>
        )}

        {step === 'complete' && (
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="text-center">Test Muvaffaqiyatli Yaratildi!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-accent/10 border border-accent/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-2">Test ID:</p>
                <p className="text-2xl font-bold text-foreground font-mono break-all">{testId}</p>
              </div>

              <p className="text-sm text-muted-foreground text-center">
                Bu ID ni boshqalarga bering va ular testingizni yechishlari mumkin bo'ladi
              </p>

              <div className="flex gap-2">
                <Button
                  onClick={copyTestId}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  ID ni Nusxalash
                </Button>
              </div>

              <Button
                onClick={() => router.push('/dashboard')}
                variant="outline"
                className="w-full"
              >
                Dashboard ga Qaytish
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
