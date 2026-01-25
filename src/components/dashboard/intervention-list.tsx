"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCheck, X, Zap, Users, BookOpen, MessageSquare } from "lucide-react"

interface Intervention {
    id: string
    intervention_type: 'REMEDIAL_PRACTICE' | 'PEER_TUTORING' | 'TEACHER_CONFERENCE' | 'RESOURCE_RECOMMENDATION' | 'STUDY_GROUP'
    description: string
    reason: string
    priority: 'LOW' | 'MEDIUM' | 'HIGH'
    status: 'SUGGESTED' | 'ACCEPTED' | 'COMPLETED' | 'DISMISSED'
    created_at: string
}

interface InterventionListProps {
    studentId: string
    interventions: Intervention[]
}

export function InterventionList({ studentId, interventions }: InterventionListProps) {
    // In a real app, we'd have server actions to update status. For UI demo we just show them.
    
    if (interventions.length === 0) {
        return (
            <Card className="bg-gray-50 border-dashed">
                <CardContent className="p-6 text-center text-gray-500">
                    <p>No active interventions suggested.</p>
                </CardContent>
            </Card>
        )
    }

    const getIcon = (type: string) => {
        switch (type) {
            case 'REMEDIAL_PRACTICE': return <BookOpen className="w-5 h-5 text-blue-600" />
            case 'PEER_TUTORING': return <Users className="w-5 h-5 text-purple-600" />
            case 'TEACHER_CONFERENCE': return <MessageSquare className="w-5 h-5 text-orange-600" />
            case 'STUDY_GROUP': return <Users className="w-5 h-5 text-indigo-600" />
            default: return <Zap className="w-5 h-5 text-gray-600" />
        }
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Suggested Interventions</h3>
            {interventions.map((item) => (
                <Card key={item.id} className="border-l-4 border-l-blue-500 shadow-sm">
                    <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-gray-50 rounded-full">
                                    {getIcon(item.intervention_type)}
                                </div>
                                <div>
                                    <CardTitle className="text-base font-semibold">
                                        {item.intervention_type.replace('_', ' ')}
                                    </CardTitle>
                                    <div className="flex gap-2 mt-1">
                                         <Badge variant="outline" className={
                                            item.priority === 'HIGH' ? "text-red-600 border-red-200 bg-red-50" : 
                                            "text-blue-600 border-blue-200 bg-blue-50"
                                        }>
                                            {item.priority} PRIORITY
                                        </Badge>
                                        <span className="text-xs text-gray-400 self-center">
                                            {new Date(item.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pb-3 text-sm">
                        <p className="font-medium text-gray-800 mb-1">{item.description}</p>
                        <p className="text-gray-500 italic">Reason: {item.reason}</p>
                    </CardContent>
                    <CardFooter className="pt-0 flex gap-2 justify-end">
                        <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700 h-8">
                            <X className="w-4 h-4 mr-1" /> Dismiss
                        </Button>
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700 h-8">
                            <CheckCheck className="w-4 h-4 mr-1" /> Accept
                        </Button>
                    </CardFooter>
                </Card>
            ))}
        </div>
    )
}
