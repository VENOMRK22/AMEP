"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, TrendingDown, BookOpen, Clock, ArrowRight } from "lucide-react"
import Link from "next/link"

interface RiskScore {
    student_id: string
    composite_risk_score: number
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH'
    engagement_score: number
    confusion_score: number
    homework_completion_rate: number
    attendance_rate: number
    profiles?: {
        full_name: string
        email: string
    }
}

interface AtRiskStudentsCardProps {
    riskData: RiskScore[]
}

export function AtRiskStudentsCard({ riskData }: AtRiskStudentsCardProps) {
    // Filter only Medium/High risk
    const atRisk = riskData
        .filter(r => r.composite_risk_score > 30) // Show Medium and High
        .sort((a, b) => b.composite_risk_score - a.composite_risk_score)
        .slice(0, 5) // Top 5

    if (atRisk.length === 0) {
        return (
            <Card className="border-green-100 bg-green-50/50">
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-semibold text-green-800 flex items-center gap-2">
                        <div className="p-1.5 bg-green-100 rounded-full">
                            <AlertTriangle className="w-4 h-4 text-green-600" />
                        </div>
                        At-Risk Students
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-green-700">Great news! No students are currently flagged as at-risk.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="border-red-100 bg-white shadow-sm overflow-hidden">
            <CardHeader className="pb-3 border-b border-gray-50 bg-red-50/30">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <div className="p-2 bg-red-100 rounded-full">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        At-Risk Attention Needed
                        <Badge variant="destructive" className="ml-2 bg-red-500 hover:bg-red-600">
                            {atRisk.length}
                        </Badge>
                    </CardTitle>
                    <Link href="/dashboard/students?filter=risk">
                        <Button variant="ghost" size="sm" className="text-red-700 hover:text-red-800 hover:bg-red-50">
                            View All <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                    </Link>
                </div>
                <CardDescription>
                    These students show signs of falling behind based on recent activity.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                    {atRisk.map((student) => (
                        <div key={student.student_id} className="p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex items-start justify-between mb-2">
                                <div>
                                    <h4 className="font-medium text-gray-900">{student.profiles?.full_name || 'Unknown Student'}</h4>
                                    <p className="text-xs text-gray-500">Risk Score: {student.composite_risk_score}/100</p>
                                </div>
                                <Badge className={student.risk_level === 'HIGH' ? "bg-red-100 text-red-700 hover:bg-red-100" : "bg-orange-100 text-orange-700 hover:bg-orange-100"}>
                                    {student.risk_level} RISK
                                </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 mt-3">
                                {student.confusion_score > 50 && (
                                    <div className="text-xs flex items-center gap-1.5 text-orange-600 bg-orange-50 px-2 py-1 rounded">
                                        <TrendingDown className="w-3 h-3" /> 
                                        High Confusion ({Math.round(student.confusion_score)}%)
                                    </div>
                                )}
                                {student.engagement_score < 40 && (
                                    <div className="text-xs flex items-center gap-1.5 text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                        <Clock className="w-3 h-3" />
                                        Low Engagement
                                    </div>
                                )}
                                {student.homework_completion_rate < 70 && (
                                    <div className="text-xs flex items-center gap-1.5 text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                        <BookOpen className="w-3 h-3" />
                                        Missing Homework
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
