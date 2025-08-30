import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FileText, Edit3, Check, Calculator } from "lucide-react";

interface Result {
  id: number;
  questionNo: number;
  expectedAnswer: string;
  studentAnswer: string;
  marks: number;
  maxMarks: number;
  confidence: number;
  overrideMarks?: number;
}

interface ResultsSectionProps {
  results: Result[];
  onUpdateResults: (results: Result[]) => void;
}

export const ResultsSection = ({ results, onUpdateResults }: ResultsSectionProps) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [tempMarks, setTempMarks] = useState<string>("");

  const handleEditStart = (result: Result) => {
    setEditingId(result.id);
    setTempMarks((result.overrideMarks ?? result.marks).toString());
  };

  const handleEditSave = (result: Result) => {
    const newMarks = parseFloat(tempMarks);
    if (!isNaN(newMarks) && newMarks >= 0 && newMarks <= result.maxMarks) {
      const updatedResults = results.map(r =>
        r.id === result.id ? { ...r, overrideMarks: newMarks } : r
      );
      onUpdateResults(updatedResults);
    }
    setEditingId(null);
    setTempMarks("");
  };

  const recalculateTotal = () => {
    const total = results.reduce((sum, result) => {
      return sum + (result.overrideMarks ?? result.marks);
    }, 0);
    const maxTotal = results.reduce((sum, result) => sum + result.maxMarks, 0);
    return { total, maxTotal };
  };

  const { total, maxTotal } = recalculateTotal();

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) return <Badge className="bg-success text-success-foreground">High</Badge>;
    if (confidence >= 60) return <Badge className="bg-warning text-warning-foreground">Medium</Badge>;
    return <Badge variant="destructive">Low</Badge>;
  };

  if (results.length === 0) {
    return (
      <Card className="shadow-lg border-0">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="w-16 h-16 text-muted-foreground mb-4" />
          <p className="text-lg text-muted-foreground">No results yet. Please upload and grade answer sheets first.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-0 bg-gradient-to-br from-success-light to-accent/20">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-xl">
            <div className="flex items-center">
              <Calculator className="w-6 h-6 mr-3 text-success" />
              Total Score
            </div>
            <div className="text-2xl font-bold text-success">
              {total.toFixed(1)} / {maxTotal}
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      <Card className="shadow-lg border-0">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <FileText className="w-6 h-6 mr-3 text-primary" />
            Grading Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Q#</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Expected Answer</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Student Answer</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Marks</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Confidence</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Override</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result) => (
                  <tr key={result.id} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                    <td className="py-4 px-4 font-medium text-foreground">{result.questionNo}</td>
                    <td className="py-4 px-4 text-sm text-muted-foreground max-w-xs">
                      <div className="truncate" title={result.expectedAnswer}>
                        {result.expectedAnswer}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-foreground max-w-xs">
                      <div className="truncate" title={result.studentAnswer}>
                        {result.studentAnswer}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-semibold text-foreground">
                        {result.overrideMarks ?? result.marks} / {result.maxMarks}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {getConfidenceBadge(result.confidence)}
                    </td>
                    <td className="py-4 px-4">
                      {editingId === result.id ? (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            value={tempMarks}
                            onChange={(e) => setTempMarks(e.target.value)}
                            className="w-16 h-8"
                            min="0"
                            max={result.maxMarks}
                            step="0.1"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleEditSave(result)}
                            className="h-8 w-8 p-0"
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditStart(result)}
                          className="h-8 w-8 p-0 hover:bg-primary/10"
                        >
                          <Edit3 className="w-4 h-4 text-primary" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};