import { useState } from "react";
import "@/App.css";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GenerateQuizTab from "@/tabs/GenerateQuizTab";
import HistoryTab from "@/tabs/HistoryTab";
import { Toaster } from "@/components/ui/sonner";

function App() {
  const [activeTab, setActiveTab] = useState("generate");
  const [refreshHistory, setRefreshHistory] = useState(0);

  const handleQuizGenerated = () => {
    setRefreshHistory(prev => prev + 1);
  };

  return (
    <div className="App min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">WikiQuiz AI</h1>
              <p className="text-sm text-slate-600">Transform Wikipedia into Interactive Quizzes</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8 bg-white/80 backdrop-blur-sm border border-slate-200">
            <TabsTrigger 
              value="generate" 
              data-testid="tab-generate"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-600 data-[state=active]:text-white"
            >
              Generate Quiz
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              data-testid="tab-history"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-600 data-[state=active]:text-white"
            >
              Quiz History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="generate">
            <GenerateQuizTab onQuizGenerated={handleQuizGenerated} />
          </TabsContent>

          <TabsContent value="history">
            <HistoryTab refreshTrigger={refreshHistory} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default App;