import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import QuizDisplay from "@/components/QuizDisplay";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const GenerateQuizTab = ({ onQuizGenerated }) => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState(null);

  const handleGenerate = async () => {
    if (!url.trim()) {
      toast.error("Please enter a Wikipedia URL");
      return;
    }

    if (!url.includes('wikipedia.org/wiki/')) {
      toast.error("Please enter a valid Wikipedia article URL");
      return;
    }

    setLoading(true);
    setQuizData(null);

    try {
      const response = await axios.post(`${API}/generate_quiz`, { url });
      setQuizData(response.data);
      toast.success("Quiz generated successfully!");
      if (onQuizGenerated) onQuizGenerated();
    } catch (error) {
      console.error("Error generating quiz:", error);
      toast.error(error.response?.data?.detail || "Failed to generate quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      handleGenerate();
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Input Section */}
      <Card className="bg-white/90 backdrop-blur-sm border-slate-200 shadow-lg" data-testid="generate-quiz-card">
        <CardHeader>
          <CardTitle className="text-2xl">Generate Your Quiz</CardTitle>
          <CardDescription>
            Enter a Wikipedia article URL to create an AI-powered quiz with 7-10 questions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Input
              type="url"
              placeholder="https://en.wikipedia.org/wiki/Artificial_Intelligence"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              data-testid="wiki-url-input"
              className="flex-1 h-12 text-base border-slate-300 focus:ring-2 focus:ring-indigo-500"
            />
            <Button
              onClick={handleGenerate}
              disabled={loading}
              data-testid="generate-quiz-button"
              className="h-12 px-8 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Generating...
                </div>
              ) : (
                "Generate Quiz"
              )}
            </Button>
          </div>
          <p className="text-sm text-slate-500">
            Example: https://en.wikipedia.org/wiki/Alan_Turing
          </p>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <Card className="bg-white/90 backdrop-blur-sm border-indigo-200 shadow-lg" data-testid="loading-indicator">
          <CardContent className="py-16">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <div className="text-center">
                <p className="text-lg font-semibold text-slate-900">Generating Your Quiz</p>
                <p className="text-sm text-slate-600 mt-1">Analyzing article and crafting questions...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quiz Display */}
      {!loading && quizData && (
        <div data-testid="quiz-result">
          <QuizDisplay quizData={quizData} />
        </div>
      )}
    </div>
  );
};

export default GenerateQuizTab;