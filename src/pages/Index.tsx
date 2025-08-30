import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { UploadSection } from "@/components/UploadSection";
import { ResultsSection } from "@/components/ResultsSection";
import { AnalyticsSection } from "@/components/AnalyticsSection";
import { ExportSection } from "@/components/ExportSection";
import { useToast } from "@/hooks/use-toast";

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

// Mock grading function - in real app this would call AI service
const mockGradeAnswers = (files: File[], rubric: string): Result[] => {
  try {
    const rubricData = JSON.parse(rubric);
    const mockStudentAnswers = [
      "Photosynthesis is how plants make food using sunlight and water",
      "Solar energy, wind power, hydroelectric"
    ];
    
    return rubricData.questions.map((q: any, index: number) => ({
      id: index + 1,
      questionNo: q.id,
      expectedAnswer: q.expectedAnswer,
      studentAnswer: mockStudentAnswers[index] || "Student did not provide answer",
      marks: Math.round((Math.random() * q.maxMarks + 2) * 10) / 10, // Random marks for demo
      maxMarks: q.maxMarks,
      confidence: 75 + Math.round(Math.random() * 20), // 75-95% confidence
    }));
  } catch (error) {
    return [];
  }
};

const Index = () => {
  const [activeSection, setActiveSection] = useState("upload");
  const [results, setResults] = useState<Result[]>([]);
  const { toast } = useToast();

  const handleGradeAnswers = (files: File[], rubric: string) => {
    try {
      const gradedResults = mockGradeAnswers(files, rubric);
      setResults(gradedResults);
      setActiveSection("results");
      
      toast({
        title: "Grading Complete!",
        description: `Successfully graded ${gradedResults.length} questions.`,
      });
    } catch (error) {
      toast({
        title: "Grading Failed",
        description: "Please check your rubric format and try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateResults = (updatedResults: Result[]) => {
    setResults(updatedResults);
    toast({
      title: "Results Updated",
      description: "Marks have been recalculated successfully.",
    });
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case "upload":
        return <UploadSection onGradeAnswers={handleGradeAnswers} />;
      case "results":
        return <ResultsSection results={results} onUpdateResults={handleUpdateResults} />;
      case "analytics":
        return <AnalyticsSection results={results} />;
      case "export":
        return <ExportSection results={results} />;
      default:
        return <UploadSection onGradeAnswers={handleGradeAnswers} />;
    }
  };

  return (
    <div className="min-h-screen bg-dashboard-bg">
      <div className="flex h-screen">
        <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
        
        <main className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
              </h1>
              <p className="text-muted-foreground">
                {activeSection === "upload" && "Upload answer sheets and rubric to start grading"}
                {activeSection === "results" && "Review and modify grading results"}
                {activeSection === "analytics" && "Analyze performance and trends"}
                {activeSection === "export" && "Export results and generate reports"}
              </p>
            </div>
            
            {renderActiveSection()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;