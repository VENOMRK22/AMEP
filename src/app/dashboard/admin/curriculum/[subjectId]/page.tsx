import { getLessons, getSubjectDetails } from "@/app/actions/curriculum-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, BookOpen, Edit, FileText, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function SubjectDetailPage({ params }: { params: { subjectId: string } }) {
  const { subjectId } = await params;
  const id = Number(subjectId);
  
  const [subject, lessons] = await Promise.all([
      getSubjectDetails(id),
      getLessons(id)
  ]);

  if (!subject) {
      redirect("/dashboard/admin/curriculum");
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
            <Link href={`/dashboard/admin/curriculum?std=${subject.standard_id}`}>
                <ArrowLeft className="h-5 w-5" />
            </Link>
        </Button>
        <div className="flex-1">
             <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight">{subject.name}</h1>
                <Badge variant="outline">{subject.standard?.name}</Badge>
            </div>
            <p className="text-muted-foreground">Manage chapters and learning material.</p>
        </div>
        <Button>
            <Plus className="h-4 w-4 mr-2" /> Add Chapter
        </Button>
      </div>

      <Card>
          <CardHeader>
              <CardTitle>Chapters ({lessons.length})</CardTitle>
              <CardDescription>Drag to reorder or click to edit content.</CardDescription>
          </CardHeader>
          <CardContent>
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead className="w-[80px]">Seq</TableHead>
                          <TableHead>Chapter Name</TableHead>
                          <TableHead>Unit / Type</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                        {lessons.length > 0 ? (
                            lessons.map((lesson: any) => (
                                <TableRow key={lesson.id}>
                                    <TableCell className="font-medium">#{lesson.sequence}</TableCell>
                                    <TableCell>
                                        <div className="font-medium">{lesson.name}</div>
                                        {lesson.lesson_type && <div className="text-xs text-muted-foreground">{lesson.lesson_type}</div>}
                                    </TableCell>
                                    <TableCell>
                                        {lesson.unit_name || <span className="text-muted-foreground">-</span>}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon">
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                    No chapters found. Add one to get started!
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
