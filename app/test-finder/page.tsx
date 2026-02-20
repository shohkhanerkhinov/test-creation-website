'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getTestById } from '@/lib/tests';
import Navigation from '@/components/Navigation';

export default function TestFinderPage() {
  const [testId, setTestId] = useState('');
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);
  const router = useRouter();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSearching(true);

    if (!testId.trim()) {
      setError('Test ID ni kiriting');
      setSearching(false);
      return;
    }

    const test = getTestById(testId.trim());
    if (!test) {
      setError('Bu ID li test topilmadi');
      setSearching(false);
      return;
    }

    router.push(`/test/${testId.trim()}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation user={null} />

      <main className="container mx-auto px-4 py-12">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Test Topish</CardTitle>
            <CardDescription>
              Test ID orqali testni qidiring va yechib oling
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="testId">Test ID</Label>
                <Input
                  id="testId"
                  placeholder="Test IDni kiritib oling..."
                  value={testId}
                  onChange={(e) => setTestId(e.target.value)}
                  disabled={searching}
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
                disabled={searching}
              >
                {searching ? 'Qidirilmoqda...' : 'Qidirish'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
