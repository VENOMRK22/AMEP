
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Construction } from "lucide-react"

export default function LiveSessionsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 space-y-6 text-center">
      <div className="p-4 bg-yellow-50 rounded-full">
        <Construction className="w-12 h-12 text-yellow-600" />
      </div>
      
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Live Sessions Redesign</h1>
        <p className="text-gray-500 max-w-md mx-auto">
          We are currently rebuilding the Live Class experience to bring you a better, faster, and more interactive learning environment.
        </p>
      </div>

      <Card className="max-w-md w-full border-dashed border-2">
        <CardHeader>
          <CardTitle className="text-lg">What's coming?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-gray-600">
          <p>• Enhanced real-time interaction</p>
          <p>• Improved video stability</p>
          <p>• Advanced classroom tools</p>
        </CardContent>
      </Card>
    </div>
  )
}
