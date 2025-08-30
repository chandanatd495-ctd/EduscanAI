import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { BarChart3, Target, TrendingUp, Award } from "lucide-react";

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

interface AnalyticsSectionProps {
  results: Result[];
}

export const AnalyticsSection = ({ results }: AnalyticsSectionProps) => {
  if (results.length === 0) {
    return (
      <Card className="shadow-lg border-0">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BarChart3 className="w-16 h-16 text-muted-foreground mb-4" />
          <p className="text-lg text-muted-foreground">No data to analyze. Please grade some answers first.</p>
        </CardContent>
      </Card>
    );
  }

  // Calculate analytics data
  const totalMarks = results.reduce((sum, result) => sum + (result.overrideMarks ?? result.marks), 0);
  const maxPossibleMarks = results.reduce((sum, result) => sum + result.maxMarks, 0);
  const averageConfidence = results.reduce((sum, result) => sum + result.confidence, 0) / results.length;
  const percentage = (totalMarks / maxPossibleMarks) * 100;

  // Marks distribution data
  const marksDistribution = results.map(result => {
    const earnedMarks = result.overrideMarks ?? result.marks;
    const percentage = (earnedMarks / result.maxMarks) * 100;
    
    let category = "Wrong";
    if (percentage >= 80) category = "Excellent";
    else if (percentage >= 60) category = "Good";
    else if (percentage >= 40) category = "Partial";
    
    return { category, count: 1, percentage };
  });

  const categoryCount = marksDistribution.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryCount).map(([category, count]) => ({
    name: category,
    value: count,
  }));

  const barData = results.map(result => ({
    question: `Q${result.questionNo}`,
    earned: result.overrideMarks ?? result.marks,
    max: result.maxMarks,
    percentage: ((result.overrideMarks ?? result.marks) / result.maxMarks) * 100
  }));

  const COLORS = {
    'Excellent': '#10b981', // green
    'Good': '#3b82f6',      // blue  
    'Partial': '#f59e0b',   // yellow
    'Wrong': '#ef4444'      // red
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-lg border-0 bg-gradient-to-br from-primary-light to-accent/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Score</p>
                <p className="text-2xl font-bold text-primary">
                  {totalMarks.toFixed(1)} / {maxPossibleMarks}
                </p>
                <p className="text-sm text-primary">{percentage.toFixed(1)}%</p>
              </div>
              <Target className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0 bg-gradient-to-br from-success-light to-accent/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Confidence</p>
                <p className="text-2xl font-bold text-success">
                  {averageConfidence.toFixed(1)}%
                </p>
                <p className="text-sm text-success">
                  {averageConfidence >= 80 ? 'High' : averageConfidence >= 60 ? 'Medium' : 'Low'}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0 bg-gradient-to-br from-warning-light to-accent/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Questions</p>
                <p className="text-2xl font-bold text-warning">{results.length}</p>
                <p className="text-sm text-warning">Graded</p>
              </div>
              <Award className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-lg border-0">
          <CardHeader>
            <CardTitle className="flex items-center text-xl">
              <BarChart3 className="w-6 h-6 mr-3 text-primary" />
              Performance Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percentage }) => `${name}: ${value} (${(percentage || 0).toFixed(1)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-0">
          <CardHeader>
            <CardTitle className="flex items-center text-xl">
              <BarChart3 className="w-6 h-6 mr-3 text-primary" />
              Question-wise Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <XAxis dataKey="question" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'earned' ? `${value} marks` : `${value} marks`,
                    name === 'earned' ? 'Earned' : 'Maximum'
                  ]}
                />
                <Bar dataKey="max" fill="hsl(var(--muted))" name="max" />
                <Bar dataKey="earned" fill="hsl(var(--primary))" name="earned" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};