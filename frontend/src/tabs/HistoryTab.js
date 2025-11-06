import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import QuizDisplay from "@/components/QuizDisplay";
import axios from "axios";
import { format } from "date-fns";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HistoryTab = ({ refreshTrigger }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, [refreshTrigger]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/history`);
      setHistory(response.data);
    } catch (error) {
      console.error("Error fetching history:", error);
      toast.error("Failed to load quiz history");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (quizId) => {
    try {
      setLoadingQuiz(true);
      setModalOpen(true);
      const response = await axios.get(`${API}/quiz/${quizId}`);
      setSelectedQuiz(response.data);
    } catch (error) {
      console.error("Error fetching quiz details:", error);
      toast.error("Failed to load quiz details");
      setModalOpen(false);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), "MMM dd, yyyy 'at' hh:mm a");
    } catch {
      return dateString;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <Card className="bg-white/90 backdrop-blur-sm border-slate-200 shadow-lg" data-testid="history-card">
        <CardHeader>
          <CardTitle className="text-2xl">Quiz History</CardTitle>
          <CardDescription>
            View all your previously generated quizzes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-16" data-testid="history-loading">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-16" data-testid="history-empty">
              <div className="w-20 h-20 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-lg font-medium text-slate-900">No quizzes yet</p>
              <p className="text-sm text-slate-600 mt-1">Generate your first quiz to get started!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="history-table">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-semibold text-sm text-slate-700">Title</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm text-slate-700">URL</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm text-slate-700">Generated</th>
                    <th className="text-right py-3 px-4 font-semibold text-sm text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors" data-testid={`history-row-${item.id}`}>
                      <td className="py-4 px-4 font-medium text-slate-900">{item.title}</td>
                      <td className="py-4 px-4">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-600 hover:text-indigo-800 text-sm underline"
                          data-testid={`wiki-link-${item.id}`}
                        >
                          View Article
                        </a>
                      </td>
                      <td className="py-4 px-4 text-sm text-slate-600">{formatDate(item.date_generated)}</td>
                      <td className="py-4 px-4 text-right">
                        <Button
                          onClick={() => handleViewDetails(item.id)}
                          variant="outline"
                          size="sm"
                          data-testid={`view-details-button-${item.id}`}
                          className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-0 hover:from-indigo-600 hover:to-purple-700"
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quiz Details Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50" data-testid="quiz-details-modal">
          <DialogHeader>
            <DialogTitle className="text-2xl">Quiz Details</DialogTitle>
          </DialogHeader>
          {loadingQuiz ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            </div>
          ) : selectedQuiz ? (
            <QuizDisplay quizData={selectedQuiz} />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HistoryTab;