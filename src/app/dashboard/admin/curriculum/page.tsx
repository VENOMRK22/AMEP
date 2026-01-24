import { getStandards, getSubjects } from "@/app/actions/curriculum-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Layers, Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export const dynamic = 'force-dynamic';

export default async function CurriculumPage({ searchParams }: { searchParams: { std?: string } }) {
  const standards = await getStandards();
  
  // Default to first standard if not specified
  const selectedStdId =  searchParams.std ? Number(searchParams.std) : standards[0]?.id;
  const selectedStdName = standards.find(s => s.id === selectedStdId)?.name || "Class";

  const subjects = selectedStdId ? await getSubjects(selectedStdId) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
           <h1 className="text-3xl font-bold tracking-tight">Curriculum Hub</h1>
           <p className="text-muted-foreground">Manage standards, subjects, and lessons content.</p>
        </div>
        <Button>
            <Plus className="h-4 w-4 mr-2" /> Add Subject
        </Button>
      </div>

      {/* Standard Selector */}
      <div className="flex items-center space-x-4">
        <span className="text-sm font-medium">Select Standard:</span>
        <div className="flex gap-2">
            {standards.map((std: any) => (
                <Link key={std.id} href={`/dashboard/admin/curriculum?std=${std.id}`}>
                    <Button variant={selectedStdId === std.id ? "default" : "outline"} size="sm">
                        {std.name}
                    </Button>
                </Link>
            ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject: any) => (
                <Link key={subject.id} href={`/dashboard/admin/curriculum/${subject.id}`}>
                    <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-lg font-bold">{subject.name}</CardTitle>
                            <BookOpen className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center text-sm text-muted-foreground">
                                    <Layers className="h-4 w-4 mr-1" />
                                    {subject.lessonCount} Lessons
                                </div>
                                <Badge variant="secondary">{subject.sequence}th Subject</Badge>
                            </div>
                            <div className="mt-4 w-full h-1 bg-secondary rounded-full overflow-hidden">
                                <div className="h-full bg-primary w-3/4 opacity-50"></div> 
                                {/* Placeholder for progress if needed */}
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            ))}
            
            {subjects.length === 0 && (
                <div className="col-span-full text-center py-10 text-muted-foreground">
                    No subjects found for {selectedStdName}.
                </div>
            )}
      </div>
    </div>
  );
}
