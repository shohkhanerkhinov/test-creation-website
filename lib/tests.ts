// Simple UUID v4 generator for client-side use
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface Question {
  id: string;
  text: string;
  options: { a: string; b: string; c: string; d: string };
  correctAnswer: 'a' | 'b' | 'c' | 'd';
  order: number;
}

export interface Test {
  id: string;
  userId: string;
  title: string;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
}

export interface TestResponse {
  id: string;
  testId: string;
  userName: string;
  userSurname: string;
  answers: { [questionId: string]: 'a' | 'b' | 'c' | 'd' };
  submittedAt: string;
}

const TESTS_KEY = 'test_platform_tests';
const RESPONSES_KEY = 'test_platform_responses';

export function getAllTests(): Test[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(TESTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getTestById(id: string): Test | null {
  const tests = getAllTests();
  return tests.find(t => t.id === id) || null;
}

export function getUserTests(userId: string): Test[] {
  const tests = getAllTests();
  return tests.filter(t => t.userId === userId);
}

export function createTest(userId: string, questions: Question[]): Test {
  const test: Test = {
    id: generateUUID(),
    userId,
    title: `Test ${new Date().toLocaleDateString()}`,
    questions,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const tests = getAllTests();
  tests.push(test);
  localStorage.setItem(TESTS_KEY, JSON.stringify(tests));

  return test;
}

export function submitTestResponse(testId: string, userName: string, userSurname: string, answers: { [questionId: string]: 'a' | 'b' | 'c' | 'd' }): TestResponse {
  const response: TestResponse = {
    id: generateUUID(),
    testId,
    userName,
    userSurname,
    answers,
    submittedAt: new Date().toISOString(),
  };
  const responses = getAllResponses();
  responses.push(response);
  localStorage.setItem(RESPONSES_KEY, JSON.stringify(responses));
  return response;
}

export function getAllResponses(): TestResponse[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(RESPONSES_KEY);
  return data ? JSON.parse(data) : [];
}

export function getTestResponses(testId: string): TestResponse[] {
  const responses = getAllResponses();
  return responses.filter(r => r.testId === testId);
}

export function calculateTestScore(test: Test, answers: { [questionId: string]: 'a' | 'b' | 'c' | 'd' }): { correct: number; total: number; percentage: number } {
  let correct = 0;
  test.questions.forEach(question => {
    if (answers[question.id] === question.correctAnswer) {
      correct++;
    }
  });

  return {
    correct,
    total: test.questions.length,
    percentage: Math.round((correct / test.questions.length) * 100),
  };
}

export function getTestAnswerDetails(
  test: Test,
  answers: { [questionId: string]: 'a' | 'b' | 'c' | 'd' }
): Array<{
  question: Question;
  userAnswer: 'a' | 'b' | 'c' | 'd';
  isCorrect: boolean;
  correctAnswer: 'a' | 'b' | 'c' | 'd';
}> {
  return test.questions.map(question => ({
    question,
    userAnswer: answers[question.id],
    isCorrect: answers[question.id] === question.correctAnswer,
    correctAnswer: question.correctAnswer,
  }));
}
