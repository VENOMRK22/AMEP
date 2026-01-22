'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Users, Crown, User } from 'lucide-react'

type TeamMember = {
    id: string
    name: string
    role?: string
    avatar_url?: string
}

interface StudentTeamViewProps {
    team: { id: string, name: string } | null
    members: TeamMember[]
}

export function StudentTeamView({ team, members }: StudentTeamViewProps) {
    if (!team) {
        return (
            <Card className="border-dashed">
                <CardContent className="py-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
                        <Users className="w-8 h-8 text-amber-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Team Assigned</h3>
                    <p className="text-gray-500 max-w-sm mx-auto">
                        Your teacher will assign you to a team soon. Check back later!
                    </p>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                            <Users className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-xl">{team.name}</CardTitle>
                            <CardDescription>{members.length} Team Members</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {members.map((member) => (
                            <div
                                key={member.id}
                                className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors"
                            >
                                <Avatar className="w-12 h-12 border-2 border-white shadow">
                                    <AvatarImage src={member.avatar_url} />
                                    <AvatarFallback className="bg-gradient-to-br from-blue-400 to-indigo-500 text-white font-bold">
                                        {member.name.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-gray-900 truncate">{member.name}</p>
                                    {member.role ? (
                                        <div className="flex items-center gap-1 mt-1">
                                            {member.role === 'leader' ? (
                                                <Badge variant="default" className="bg-amber-500 gap-1">
                                                    <Crown className="w-3 h-3" />
                                                    Leader
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary" className="gap-1">
                                                    <User className="w-3 h-3" />
                                                    {member.role}
                                                </Badge>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500">Team Member</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Team Stats Card */}
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardContent className="p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Team Tips</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">•</span>
                            Communicate regularly with your team members
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">•</span>
                            Use the Tasks tab to divide and track work
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">•</span>
                            Submit peer reviews honestly - they're anonymous
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">•</span>
                            Report any issues to your teacher using the Chat tab
                        </li>
                    </ul>
                </CardContent>
            </Card>
        </div>
    )
}
