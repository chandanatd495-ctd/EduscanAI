import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadSectionProps {
  onGradeAnswers: (files: File[], rubric: string) => void;
}

export const UploadSection = ({ onGradeAnswers }: UploadSectionProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [rubric, setRubric] = useState(`{
  "questions": [
    {
      "id": 1,
      "question": "What is photosynthesis?",
      "expectedAnswer": "Process by which plants make food using sunlight, water, and CO2",
      "maxMarks": 5,
      "keywords": ["photosynthesis", "sunlight", "chlorophyll", "glucose", "oxygen"]
    },
    {
      "id": 2,
      "question": "Name three renewable energy sources",
      "expectedAnswer": "Solar, wind, and hydroelectric power",
      "maxMarks": 3,
      "keywords": ["solar", "wind", "hydroelectric", "renewable"]
    }
  ]
}`);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files).filter(file => 
      file.type.includes('pdf') || file.type.includes('image')
    );
    setFiles(prev => [...prev, ...droppedFiles]);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...selectedFiles]);
    }
  };

  const handleGrade = () => {
    if (files.length > 0 && rubric.trim()) {
      onGradeAnswers(files, rubric);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-0 bg-gradient-to-br from-card to-accent/20">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <Upload className="w-6 h-6 mr-3 text-primary" />
            Upload Answer Sheets
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200",
              isDragOver 
                ? "border-primary bg-primary-light" 
                : "border-border hover:border-primary/50 hover:bg-accent/50"
            )}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
          >
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <div>
                <p className="text-lg font-semibold text-foreground">
                  Drop answer sheets here or click to browse
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Supports PDF, JPG, PNG files
                </p>
              </div>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileInput}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary-dark transition-colors cursor-pointer"
              >
                Choose Files
              </label>
            </div>
          </div>
          
          {files.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="font-medium text-foreground">Selected files:</p>
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-accent rounded-lg">
                  <span className="text-sm text-foreground">{file.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFiles(files.filter((_, i) => i !== index))}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-lg border-0">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <FileText className="w-6 h-6 mr-3 text-primary" />
            Grading Rubric (JSON)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={rubric}
            onChange={(e) => setRubric(e.target.value)}
            placeholder="Enter your grading rubric in JSON format..."
            className="min-h-[200px] font-mono text-sm"
          />
          <div className="mt-4 flex justify-end">
            <Button
              onClick={handleGrade}
              disabled={files.length === 0 || !rubric.trim()}
              className="bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold shadow-lg"
            >
              <Zap className="w-5 h-5 mr-2" />
              Grade Answers
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};