import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

const QuizDisplay = ({ quizData, allowInteractive = true }) => {
  const [quizMode, setQuizMode] = useState(allowInteractive ? "initial" : "view"); // "initial", "view" or "interactive"
  const [userAnswers, setUserAnswers] = useState({});
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  if (!quizData) return null;

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'hard':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const handleStartQuiz = () => {
    setQuizMode("interactive");
    setUserAnswers({});
    setScore(0);
    setCurrentQuestion(0);
  };

  const handleAnswerSelect = (questionIdx, selectedOption) => {
    if (userAnswers[questionIdx]) return; // Already answered

    const question = quizData.quiz[questionIdx];
    const isCorrect = selectedOption === question.answer;

    setUserAnswers({
      ...userAnswers,
      [questionIdx]: {
        selected: selectedOption,
        isCorrect: isCorrect
      }
    });

    if (isCorrect) {
      setScore(score + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestion < quizData.quiz.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleViewResults = () => {
    setQuizMode("view");
  };

  const getTotalAnswered = () => {
    return Object.keys(userAnswers).length;
  };

  const isQuizComplete = () => {
    return getTotalAnswered() === quizData.quiz.length;
  };

  return (
    <div className="space-y-6" data-testid="quiz-display">
      {/* Header Card */}
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200 shadow-lg card-enter">
        <CardHeader>
          <CardTitle className="text-3xl mb-2">{quizData.title}</CardTitle>
          <p className="text-slate-700 leading-relaxed">{quizData.summary}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Key Entities */}
          {quizData.key_entities && Object.keys(quizData.key_entities).length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-3">Key Entities</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {quizData.key_entities.people?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-slate-600 mb-2">People</p>
                    <div className="flex flex-wrap gap-2">
                      {quizData.key_entities.people.map((person, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                          {person}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {quizData.key_entities.organizations?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-slate-600 mb-2">Organizations</p>
                    <div className="flex flex-wrap gap-2">
                      {quizData.key_entities.organizations.map((org, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-purple-50 text-purple-700 border-purple-200">
                          {org}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {quizData.key_entities.locations?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-slate-600 mb-2">Locations</p>
                    <div className="flex flex-wrap gap-2">
                      {quizData.key_entities.locations.map((location, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                          {location}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Sections */}
          {quizData.sections && quizData.sections.length > 0 && (
            <div>
              <h3 className="font-semibold text-lg mb-2">Article Sections</h3>
              <div className="flex flex-wrap gap-2">
                {quizData.sections.map((section, idx) => (
                  <Badge key={idx} variant="outline" className="bg-slate-50">
                    {section}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quiz Mode Selection */}
      {quizMode === "initial" && (
        <Card className="bg-white/95 backdrop-blur-sm border-indigo-200 shadow-lg card-enter">
          <CardContent className="py-8">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Ready to Test Your Knowledge?</h3>
                <p className="text-slate-600">Take this interactive quiz with {quizData.quiz?.length || 0} questions</p>
              </div>
              <Button
                onClick={handleStartQuiz}
                data-testid="start-quiz-button"
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-8 py-6 text-lg"
              >
                Start Interactive Quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Interactive Quiz Mode */}
      {quizMode === "interactive" && (
        <div className="space-y-6">
          {/* Score and Progress Bar */}
          <Card className="bg-white/95 backdrop-blur-sm border-indigo-200 shadow-lg">
            <CardContent className="py-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-sm text-slate-600">Score</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent" data-testid="quiz-score">
                      {score}/{quizData.quiz.length}
                    </p>
                  </div>
                  <Separator orientation="vertical" className="h-12" />
                  <div className="text-center">
                    <p className="text-sm text-slate-600">Progress</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {getTotalAnswered()}/{quizData.quiz.length}
                    </p>
                  </div>
                </div>
                {isQuizComplete() && (
                  <Button
                    onClick={handleViewResults}
                    variant="outline"
                    data-testid="view-answers-button"
                    className="bg-indigo-50 border-indigo-300 text-indigo-700 hover:bg-indigo-100"
                  >
                    View All Answers
                  </Button>
                )}
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(getTotalAnswered() / quizData.quiz.length) * 100}%` }}
                ></div>
              </div>
            </CardContent>
          </Card>

          {/* Current Question */}
          {quizData.quiz && quizData.quiz[currentQuestion] && (
            <Card className="bg-white/95 backdrop-blur-sm border-slate-200 shadow-lg card-enter" data-testid={`interactive-question-${currentQuestion}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-semibold">
                        {currentQuestion + 1}
                      </span>
                      <Badge className={getDifficultyColor(quizData.quiz[currentQuestion].difficulty)}>
                        {quizData.quiz[currentQuestion].difficulty}
                      </Badge>
                    </div>
                    <CardTitle className="text-2xl leading-relaxed">{quizData.quiz[currentQuestion].question}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Options */}
                <div className="grid grid-cols-1 gap-3">
                  {quizData.quiz[currentQuestion].options && quizData.quiz[currentQuestion].options.map((option, optIdx) => {
                    const isCorrect = option === quizData.quiz[currentQuestion].answer;
                    const userAnswer = userAnswers[currentQuestion];
                    const isSelected = userAnswer?.selected === option;
                    const showResult = !!userAnswer;

                    let buttonClass = "p-5 rounded-xl border-2 transition-all cursor-pointer hover:shadow-md ";
                    
                    if (!showResult) {
                      buttonClass += "bg-slate-50 border-slate-300 hover:border-indigo-400 hover:bg-indigo-50";
                    } else if (isCorrect) {
                      buttonClass += "bg-green-50 border-green-400 border-2";
                    } else if (isSelected && !isCorrect) {
                      buttonClass += "bg-red-50 border-red-400 border-2";
                    } else {
                      buttonClass += "bg-slate-50 border-slate-200";
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleAnswerSelect(currentQuestion, option)}
                        disabled={!!userAnswer}
                        className={buttonClass}
                        data-testid={`interactive-option-${optIdx}`}
                      >
                        <div className="flex items-center gap-4">
                          <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                            showResult && isCorrect
                              ? "bg-green-500 text-white"
                              : showResult && isSelected && !isCorrect
                              ? "bg-red-500 text-white"
                              : "bg-white border-2 border-slate-300 text-slate-700"
                          }`}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className={`flex-1 text-left text-lg ${
                            showResult && isCorrect
                              ? "font-bold text-green-900"
                              : showResult && isSelected && !isCorrect
                              ? "font-bold text-red-900"
                              : "text-slate-800"
                          }`}>
                            {option}
                          </span>
                          {showResult && isCorrect && (
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                          {showResult && isSelected && !isCorrect && (
                            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation (shown after answering) */}
                {userAnswers[currentQuestion] && quizData.quiz[currentQuestion].explanation && (
                  <div className="bg-blue-50 border-2 border-blue-300 rounded-xl p-5 card-enter" data-testid="interactive-explanation">
                    <div className="flex items-start gap-3">
                      <svg className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="text-sm font-bold text-blue-900 mb-2">Explanation</p>
                        <p className="text-sm text-blue-800 leading-relaxed">{quizData.quiz[currentQuestion].explanation}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                  <Button
                    onClick={handlePreviousQuestion}
                    disabled={currentQuestion === 0}
                    variant="outline"
                    data-testid="previous-question-button"
                    className="bg-slate-50"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Previous
                  </Button>

                  <span className="text-sm text-slate-600">
                    Question {currentQuestion + 1} of {quizData.quiz.length}
                  </span>

                  <Button
                    onClick={handleNextQuestion}
                    disabled={currentQuestion === quizData.quiz.length - 1}
                    data-testid="next-question-button"
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                  >
                    Next
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quiz Complete Message */}
          {isQuizComplete() && (
            <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 shadow-lg card-enter">
              <CardContent className="py-8 text-center">
                <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-slate-900 mb-2">Quiz Complete!</h3>
                <p className="text-xl text-slate-700 mb-4">
                  Your Score: <span className="font-bold text-indigo-600">{score}</span> out of <span className="font-bold">{quizData.quiz.length}</span>
                </p>
                <p className="text-lg text-slate-600 mb-6">
                  {score === quizData.quiz.length
                    ? "Perfect score! Outstanding! 🎉"
                    : score >= quizData.quiz.length * 0.7
                    ? "Great job! Well done! 👏"
                    : score >= quizData.quiz.length * 0.5
                    ? "Good effort! Keep learning! 📚"
                    : "Keep practicing! You'll do better next time! 💪"}
                </p>
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={handleStartQuiz}
                    data-testid="retake-quiz-button"
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6"
                  >
                    Retake Quiz
                  </Button>
                  <Button
                    onClick={handleViewResults}
                    variant="outline"
                    data-testid="view-all-answers-button"
                    className="bg-white border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                  >
                    View All Answers
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* View Mode - All Questions with Answers */}
      {quizMode === "view" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Quiz Questions ({quizData.quiz?.length || 0})</h2>
          </div>
          {quizData.quiz && quizData.quiz.map((question, idx) => (
            <Card key={idx} className="bg-white/95 backdrop-blur-sm border-slate-200 shadow-md hover:shadow-lg transition-shadow quiz-card card-enter" data-testid={`quiz-question-${idx}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-sm">
                        {idx + 1}
                      </span>
                      <Badge className={getDifficultyColor(question.difficulty)}>
                        {question.difficulty}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl leading-relaxed">{question.question}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {question.options && question.options.map((option, optIdx) => {
                    const isCorrect = option === question.answer;
                    return (
                      <div
                        key={optIdx}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          isCorrect
                            ? 'bg-green-50 border-green-300'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                        data-testid={`question-${idx}-option-${optIdx}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white border-2 border-slate-300 flex items-center justify-center text-xs font-semibold">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className={`flex-1 ${isCorrect ? 'font-semibold text-green-900' : 'text-slate-700'}`}>
                            {option}
                            {isCorrect && (
                              <span className="ml-2 text-green-600">✓</span>
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Separator />

                {/* Explanation */}
                {question.explanation && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4" data-testid={`question-${idx}-explanation`}>
                    <p className="text-sm font-semibold text-blue-900 mb-1">Explanation</p>
                    <p className="text-sm text-blue-800 leading-relaxed">{question.explanation}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Related Topics */}
      {quizData.related_topics && quizData.related_topics.length > 0 && (
        <Card className="bg-white/95 backdrop-blur-sm border-slate-200 shadow-lg card-enter">
          <CardHeader>
            <CardTitle className="text-xl">Related Topics for Further Reading</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {quizData.related_topics.map((topic, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg hover:shadow-md transition-shadow"
                  data-testid={`related-topic-${idx}`}
                >
                  <a
                    href={`https://en.wikipedia.org/wiki/${topic.replace(/ /g, '_')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-700 hover:text-indigo-900 font-medium flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    {topic}
                  </a>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default QuizDisplay;