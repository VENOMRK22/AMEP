import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Clock, Trophy, TrendingUp } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function UserDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !profile) {
    return <div>User not found.</div>;
  }

  const isTeacher = profile.role === 'teacher';

  // 1. Fetch Real Stats
  let statsData = {
      mastery: 0,
      attendanceCount: 0,
      attendanceTotal: 0,
      assignmentsCompleted: 0,
      assignmentsTotal: 0,
      streak: 0,
      teacherClasses: 0,
      teacherStudents: 0
  };

  let recentActivity: { type: string, title: string, date: string, meta: string }[] = [];
  let weakAreas: { topic: string, score: number }[] = [];

  if (!isTeacher) {
      const [masteryRes, attendanceRes, sessionsRes, assignmentsRes, streakRes, recentSessionsRes, recentSemeworkRes, weakAreasRes] = await Promise.all([
          supabase.from("student_mastery").select("current_mastery_score").eq("student_id", id),
          supabase.from("session_participants").select("*", { count: "exact", head: true }).eq("user_id", id),
          supabase.from("live_sessions").select("*", { count: "exact", head: true }),
          supabase.from("homework_sets").select("status").eq("student_id", id),
          supabase.from("student_streaks").select("current_streak").eq("student_id", id).single(),
          // Recent Activity Fetch
          supabase.from("session_participants").select("joined_at, session:live_sessions(subject)").eq("user_id", id).order("joined_at", { ascending: false }).limit(5),
          supabase.from("homework_sets").select("title, created_at, status").eq("student_id", id).order("created_at", { ascending: false }).limit(5),
          // Weak Areas Fetch
          supabase.from("student_mastery").select("current_mastery_score, lesson:lessons(name)").eq("student_id", id).lt("current_mastery_score", 60).order("current_mastery_score", { ascending: true }).limit(5)
      ]);

      // Calculate Mastery Avg
      const scores = masteryRes.data?.map(m => Number(m.current_mastery_score)) || [];
      const avgMastery = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(0) : 0;

      // Calculate Assignments
      const totalAssn = assignmentsRes.data?.length || 0;
      const completedAssn = assignmentsRes.data?.filter(a => a.status === 'completed').length || 0;

      statsData = {
          ...statsData,
          mastery: Number(avgMastery),
          attendanceCount: attendanceRes.count || 0,
          attendanceTotal: sessionsRes.count || 0,
          assignmentsCompleted: completedAssn,
          assignmentsTotal: totalAssn,
          streak: streakRes.data?.current_streak || 0
      };

      // Process Recent Activity
      const sessionActivities = recentSessionsRes.data?.map((item: any) => ({
          type: 'session',
          title: `Joined "${item.session?.subject || 'Live Session'}"`,
          date: item.joined_at,
          meta: 'Live Class'
      })) || [];

      const homeworkActivities = recentSemeworkRes.data?.map((item: any) => ({
          type: 'assignment',
          title: `${item.status === 'completed' ? 'Completed' : 'Started'} "${item.title}"`,
          date: item.created_at,
          meta: item.status === 'completed' ? 'Done' : 'In Progress'
      })) || [];

      recentActivity = [...sessionActivities, ...homeworkActivities]
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 5);

      // Process Weak Areas
      weakAreas = weakAreasRes.data?.map((item: any) => ({
            topic: item.lesson?.name || "Unknown Topic",
            score: Number(item.current_mastery_score)
        })) || [];
      
  } else {
      // Mock Teacher Data (since we haven't implemented specific teacher tables yet)
      const [classesRes] = await Promise.all([
         supabase.from("classes").select("*", { count: "exact", head: true }).eq("created_by", id)
      ]);
       statsData.teacherClasses = classesRes.count || 0;
       statsData.teacherStudents = 120; // Placeholder until `class_members` aggregation
  }

  // Format Display Data
  const stats = isTeacher ? {
      label1: "Classes Created", value1: statsData.teacherClasses.toString(), icon1: BookOpen, color1: "text-blue-500", desc1: "Standard 8, 9, 10",
      label2: "Students Managed", value2: statsData.teacherStudents.toString(), icon2: TrendingUp, color2: "text-green-500", desc2: "Across all divisions",
      label3: "Live Sessions", value3: "15", icon3: Clock, color3: "text-purple-500", desc3: "This month",
      label4: "Avg Rating", value4: "4.8", icon4: Trophy, color4: "text-amber-500", desc4: "From 50 reviews"
  } : {
      label1: "Mastery Score", value1: `${statsData.mastery}%`, icon1: Trophy, color1: "text-amber-500", desc1: "Average across topics",
      label2: "Attendance", value2: `${statsData.attendanceCount}/${statsData.attendanceTotal}`, icon2: Clock, color2: "text-blue-500", desc2: "Sessions joined",
      label3: "Assignments", value3: `${statsData.assignmentsCompleted}/${statsData.assignmentsTotal}`, icon3: BookOpen, color3: "text-green-500", desc3: `${statsData.assignmentsTotal > 0 ? Math.round((statsData.assignmentsCompleted/statsData.assignmentsTotal)*100) : 0}% Completion Rate`,
      label4: "Learning Streak", value4: `${statsData.streak} Days`, icon4: TrendingUp, color4: "text-purple-500", desc4: "Consistent learner"
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/admin/users">
                <ArrowLeft className="h-5 w-5" />
            </Link>
        </Button>
        <div>
            <h1 className="text-3xl font-bold tracking-tight">{profile.full_name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground mt-1">
                <Badge variant={isTeacher ? "default" : "secondary"}>{profile.role}</Badge>
                {!isTeacher && profile.standard && <span>• Class {profile.standard} {profile.division}</span>}
                {isTeacher && <span>• {profile.teaching_subjects?.join(", ") || "No Subjects Assigned"}</span>}
            </div>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => {
            // @ts-ignore
            const label = stats[`label${i}`]; const value = stats[`value${i}`]; const Icon = stats[`icon${i}`]; const color = stats[`color${i}`]; const desc = stats[`desc${i}`];
            return (
                <Card key={i}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{label}</CardTitle>
                        <Icon className={`h-4 w-4 ${color}`} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{value}</div>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                    </CardContent>
                </Card>
            )
        })}
      </div>

      {/* Conditional Detailed Views */}
      <div className="grid gap-6 md:grid-cols-2">
          <Card>
              <CardHeader>
                  <CardTitle>{isTeacher ? "Recent Classes" : "Recent Activity"}</CardTitle>
              </CardHeader>
              <CardContent>
                  <ul className="space-y-4">
                      {isTeacher ? (
                          <>
                            <li className="flex items-center">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2" />
                                <span className="text-sm">Conducted "Advanced Physics" Live Session</span>
                                <span className="ml-auto text-xs text-muted-foreground">Yesterday</span>
                            </li>
                             <li className="flex items-center">
                                <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                                <span className="text-sm">Published "Math Quiz 4"</span>
                                <span className="ml-auto text-xs text-muted-foreground">3d ago</span>
                            </li>
                          </>
                      ) : (
                          <>
                            {recentActivity.length > 0 ? (
                                recentActivity.map((activity, i) => (
                                    <li key={i} className="flex items-center">
                                        <div className={`w-2 h-2 rounded-full mr-2 ${activity.type === 'session' ? 'bg-blue-500' : 'bg-green-500'}`} />
                                        <span className="text-sm truncate max-w-[200px]" title={activity.title}>{activity.title}</span>
                                        <span className="ml-auto text-xs text-muted-foreground whitespace-nowrap ml-2">
                                            {new Date(activity.date).toLocaleDateString()}
                                        </span>
                                    </li>
                                ))
                            ) : (
                                <li className="text-sm text-muted-foreground">No recent activity recorded.</li>
                            )}
                          </>
                      )}
                  </ul>
              </CardContent>
          </Card>
          
          <Card>
             <CardHeader>
                  <CardTitle>{isTeacher ? "Performance Alerts" : "Weak Areas"}</CardTitle>
              </CardHeader>
              <CardContent>
                   <ul className="space-y-4">
                      {isTeacher ? (
                           <>
                            <li className="flex items-center justify-between">
                                <span className="text-sm font-medium">Class 10-A Attendance Drop</span>
                                <Badge variant="destructive">Alert</Badge>
                            </li>
                            <li className="flex items-center justify-between">
                                <span className="text-sm font-medium">Pending Approvals</span>
                                <Badge variant="secondary">3 Requests</Badge>
                            </li>
                           </>
                      ) : (
                           <>
                            {weakAreas.length > 0 ? (
                                weakAreas.map((area, i) => (
                                    <li key={i} className="flex items-center justify-between">
                                        <span className="text-sm font-medium truncate max-w-[150px]" title={area.topic}>{area.topic}</span>
                                        <Badge variant={area.score < 40 ? "destructive" : "secondary"}>{area.score}% Mastery</Badge>
                                    </li>
                                ))
                            ) : (
                                <li className="text-sm text-muted-foreground">No weak areas detected! Good job. 🎉</li>
                            )}
                           </>
                      )}
                   </ul>
              </CardContent>
          </Card>
      </div>
    </div>
  );
}
