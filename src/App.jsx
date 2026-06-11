import { useState } from 'react';
import WelcomePage from './pages/WelcomePage';
import ChapterSelectPage from './pages/ChapterSelectPage';
import QuizPage from './pages/QuizPage';
import ResultsPage from './pages/ResultsPage';

export default function App() {
  const [page, setPage] = useState('welcome');
  const [quizConfig, setQuizConfig] = useState(null);
  const [resultsData, setResultsData] = useState(null);

  const goToSelect = () => {
    setPage('select');
    setQuizConfig(null);
    setResultsData(null);
  };

  const startQuiz = (chapters, numQ) => {
    setQuizConfig({ chapters, numQ });
    setPage('quiz');
  };

  const showResults = (questions, answers, confirmed) => {
    setResultsData({ questions, answers, confirmed });
    setPage('results');
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      {page === 'welcome' && (
        <WelcomePage onStart={() => setPage('select')} />
      )}

      {page === 'select' && (
        <ChapterSelectPage onStartQuiz={startQuiz} />
      )}

      {page === 'quiz' && quizConfig && (
        <QuizPage
          chapters={quizConfig.chapters}
          numQuestions={quizConfig.numQ}
          onFinish={goToSelect}
          onShowResults={showResults}
        />
      )}

      {page === 'results' && resultsData && (
        <ResultsPage
          questions={resultsData.questions}
          answers={resultsData.answers}
          confirmed={resultsData.confirmed}
          onRestart={goToSelect}
        />
      )}
    </div>
  );
}
