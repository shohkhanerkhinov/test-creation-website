'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Question } from '@/lib/tests';

interface QuestionFormProps {
  index: number;
  question: Question;
  onChange: (question: Question) => void;
}

export default function QuestionForm({ index, question, onChange }: QuestionFormProps) {
  const handleTextChange = (text: string) => {
    onChange({ ...question, text });
  };

  const handleOptionChange = (key: 'a' | 'b' | 'c' | 'd', value: string) => {
    onChange({
      ...question,
      options: { ...question.options, [key]: value },
    });
  };

  const handleCorrectAnswerChange = (answer: 'a' | 'b' | 'c' | 'd') => {
    onChange({ ...question, correctAnswer: answer });
  };

  const isComplete = question.text && question.options.a && question.options.b && question.options.c && question.options.d;

  return (
    <Card className={`border-2 ${isComplete ? 'border-accent/50' : 'border-border'}`}>
      <CardHeader>
        <CardTitle className="text-lg">Savol {index}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={`question-${index}`}>Savol Matni</Label>
          <Input
            id={`question-${index}`}
            placeholder="Savolni kiriting..."
            value={question.text}
            onChange={(e) => handleTextChange(e.target.value)}
          />
        </div>

        <div className="space-y-3">
          <Label>Variantlar</Label>

          <div className="space-y-2">
            <div className="flex items-start gap-3">
              <RadioGroup value={question.correctAnswer} onValueChange={handleCorrectAnswerChange}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="a" id={`a-${index}`} />
                  <Input
                    placeholder="A variantini kiriting"
                    value={question.options.a}
                    onChange={(e) => handleOptionChange('a', e.target.value)}
                    className="flex-1"
                  />
                </div>
              </RadioGroup>
            </div>

            <div className="flex items-start gap-3">
              <RadioGroup value={question.correctAnswer} onValueChange={handleCorrectAnswerChange}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="b" id={`b-${index}`} />
                  <Input
                    placeholder="B variantini kiriting"
                    value={question.options.b}
                    onChange={(e) => handleOptionChange('b', e.target.value)}
                    className="flex-1"
                  />
                </div>
              </RadioGroup>
            </div>

            <div className="flex items-start gap-3">
              <RadioGroup value={question.correctAnswer} onValueChange={handleCorrectAnswerChange}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="c" id={`c-${index}`} />
                  <Input
                    placeholder="C variantini kiriting"
                    value={question.options.c}
                    onChange={(e) => handleOptionChange('c', e.target.value)}
                    className="flex-1"
                  />
                </div>
              </RadioGroup>
            </div>

            <div className="flex items-start gap-3">
              <RadioGroup value={question.correctAnswer} onValueChange={handleCorrectAnswerChange}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="d" id={`d-${index}`} />
                  <Input
                    placeholder="D variantini kiriting"
                    value={question.options.d}
                    onChange={(e) => handleOptionChange('d', e.target.value)}
                    className="flex-1"
                  />
                </div>
              </RadioGroup>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            To'g'ri javobni tanlash uchun radyo tugmasini bosing
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
