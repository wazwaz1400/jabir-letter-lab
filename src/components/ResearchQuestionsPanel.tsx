import { useState } from 'react';
import type { ResearchQuestion, AnalysisRecord, LetterSystem } from '@/types/api';
import { useResearchQuestions } from '@/hooks/useResearchQuestions';
import { executeQuery, generateQuerySummary } from '@/lib/researchQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Search, Plus, Play, Trash2, Clock, TrendingUp } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ResearchQuestionsPanelProps {
  records: AnalysisRecord[];
  letterSystems: LetterSystem[];
  onResultsGenerated: (results: AnalysisRecord[], question: ResearchQuestion) => void;
}

export function ResearchQuestionsPanel({ records, letterSystems, onResultsGenerated }: ResearchQuestionsPanelProps) {
  const { questions, addQuestion, deleteQuestion, markQuestionRun } = useResearchQuestions();
  const [isCreating, setIsCreating] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    titleEn: '',
    titleAr: '',
    descriptionEn: '',
    descriptionAr: '',
    filters: {}
  });

  const handleRunQuery = (question: ResearchQuestion) => {
    const results = executeQuery(records, question.filters);
    markQuestionRun(question.id, results.length);
    onResultsGenerated(results, question);
  };

  const handleCreateQuestion = () => {
    if (!newQuestion.titleEn || !newQuestion.titleAr) return;

    addQuestion({
      titleEn: newQuestion.titleEn,
      titleAr: newQuestion.titleAr,
      descriptionEn: newQuestion.descriptionEn,
      descriptionAr: newQuestion.descriptionAr,
      filters: newQuestion.filters
    });

    setNewQuestion({
      titleEn: '',
      titleAr: '',
      descriptionEn: '',
      descriptionAr: '',
      filters: {}
    });
    setIsCreating(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Research Questions
            </CardTitle>
            <CardDescription>Save and rerun advanced queries</CardDescription>
          </div>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                New Question
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Research Question</DialogTitle>
                <DialogDescription>
                  Define a reusable query to filter and analyze your history
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title-en">Title (English)</Label>
                    <Input
                      id="title-en"
                      value={newQuestion.titleEn}
                      onChange={(e) => setNewQuestion({ ...newQuestion, titleEn: e.target.value })}
                      placeholder="e.g., Balanced Fire Substances"
                    />
                  </div>
                  <div>
                    <Label htmlFor="title-ar">Title (Arabic)</Label>
                    <Input
                      id="title-ar"
                      value={newQuestion.titleAr}
                      onChange={(e) => setNewQuestion({ ...newQuestion, titleAr: e.target.value })}
                      placeholder="e.g., المواد النارية المتوازنة"
                      dir="rtl"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="desc-en">Description (English)</Label>
                  <Textarea
                    id="desc-en"
                    value={newQuestion.descriptionEn}
                    onChange={(e) => setNewQuestion({ ...newQuestion, descriptionEn: e.target.value })}
                    placeholder="Describe the research question..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="desc-ar">Description (Arabic)</Label>
                  <Textarea
                    id="desc-ar"
                    value={newQuestion.descriptionAr}
                    onChange={(e) => setNewQuestion({ ...newQuestion, descriptionAr: e.target.value })}
                    placeholder="اوصف السؤال البحثي..."
                    dir="rtl"
                    rows={2}
                  />
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">Filters</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name-pattern">Name Contains</Label>
                      <Input
                        id="name-pattern"
                        placeholder="Pattern..."
                        onChange={(e) => setNewQuestion({
                          ...newQuestion,
                          filters: { ...newQuestion.filters, namePattern: e.target.value || undefined }
                        })}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="element">Dominant Element</Label>
                      <Select
                        onValueChange={(value) => setNewQuestion({
                          ...newQuestion,
                          filters: { ...newQuestion.filters, dominantElement: value || undefined }
                        })}
                      >
                        <SelectTrigger id="element">
                          <SelectValue placeholder="Any element" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Any element</SelectItem>
                          <SelectItem value="Fire">Fire</SelectItem>
                          <SelectItem value="Water">Water</SelectItem>
                          <SelectItem value="Air">Air</SelectItem>
                          <SelectItem value="Earth">Earth</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsCreating(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateQuestion}>
                    Create Question
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {questions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No research questions yet</p>
              <p className="text-sm mt-1">Create your first question to start</p>
            </div>
          )}
          
          <div className="space-y-3">
            {questions.map((question) => {
              const summary = generateQuerySummary(question, question.resultCount || 0);
              
              return (
                <Card key={question.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium flex items-center gap-2">
                          {question.titleEn}
                          {question.resultCount !== undefined && (
                            <Badge variant="secondary" className="text-xs">
                              {question.resultCount} results
                            </Badge>
                          )}
                        </h4>
                        <p className="text-sm text-muted-foreground font-arabic" dir="rtl">
                          {question.titleAr}
                        </p>
                        {question.descriptionEn && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {question.descriptionEn}
                          </p>
                        )}
                        {question.lastRun && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                            <Clock className="h-3 w-3" />
                            Last run: {new Date(question.lastRun).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleRunQuery(question)}
                        >
                          <Play className="h-3 w-3 mr-1" />
                          Run
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteQuestion(question.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
