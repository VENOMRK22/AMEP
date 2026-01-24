import { getAtRiskStudents, getPlatformStats } from "@/app/actions/analytics-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, TrendingUp, Users, Zap } from "lucide-react";
import { Suspense } from "react";

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const [stats, atRiskList] = await Promise.all([
      getPlatformStats(),
      getAtRiskStudents()
  ]);

  return (
    <div className="space-y-6">
      <div>
           <h1 className="text-3xl font-bold tracking-tight">Platform Analytics</h1>
           <p className="text-muted-foreground">High-level overview of school performance and engagement.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStudents}</div>
              <p className="text-xs text-muted-foreground">+2 from last month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Today</CardTitle>
              <Zap className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeToday}</div>
              <p className="text-xs text-muted-foreground">~65% Engagement Rate</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Mastery Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.avgMastery}%</div>
              <p className="text-xs text-muted-foreground">Across all subjects</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Teachers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTeachers}</div>
              <p className="text-xs text-muted-foreground">Active Staff</p>
            </CardContent>
          </Card>
      </div>

      {/* At Risk Students Table */}
      <Card className="col-span-1 border-destructive/50">
          <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <CardTitle>At-Risk Students</CardTitle>
              </div>
              <CardDescription>Students with mastery scores below 50% in specific topics.</CardDescription>
          </CardHeader>
          <CardContent>
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead>Class</TableHead>
                          <TableHead>Weak Topic</TableHead>
                          <TableHead>Score</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                        {atRiskList.length > 0 ? (
                            atRiskList.map((student: any, i: number) => (
                                <TableRow key={i}>
                                    <TableCell className="font-medium">{student.name}</TableCell>
                                    <TableCell>{student.class}</TableCell>
                                    <TableCell>{student.topic}</TableCell>
                                    <TableCell>
                                        <Badge variant="destructive">{student.score}%</Badge>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                    No at-risk students found. Excellent work!
                                </TableCell>
                            </TableRow>
                        )}
                  </TableBody>
              </Table>
          </CardContent>
      </Card>
    </div>
  );
}
