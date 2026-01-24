'use client'

import { useState } from 'react'
import { Wand2, Loader2, Play, CheckSquare, Square, Pencil, X, Save } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { generateQuizFromText, type GeneratedQuestion } from '@/app/actions/generate-quiz'
import { RealtimeChannel } from '@supabase/supabase-js'

interface MagicPollModalProps {
    channel: RealtimeChannel | null
    onPollLaunch: (questions: GeneratedQuestion[]) => void
}

export function MagicPollModal({ channel, onPollLaunch }: MagicPollModalProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [step, setStep] = useState<'input' | 'selection'>('input')
    const [textInput, setTextInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [questions, setQuestions] = useState<GeneratedQuestion[]>([])
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [editingId, setEditingId] = useState<number | null>(null)
    const [editForm, setEditForm] = useState<Partial<GeneratedQuestion>>({})
    const [error, setError] = useState<string | null>(null)

    const handleGenerate = async () => {
        if (!textInput.trim()) return

        setIsLoading(true)
        setError(null)
        try {
            const generated = await generateQuizFromText(textInput)
            if (generated.length === 0) {
                setError('Failed to generate questions. Please try different text.')
            } else {
                setQuestions(generated)
                // Select all by default
                setSelectedIds(generated.map(q => q.id))
                setStep('selection')
            }
        } catch (err) {
            setError('An error occurred while generating. Please try again.')
        } finally {
            setIsLoading(false)
        }
    }

    const toggleSelection = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id)
                ? prev.filter(i => i !== id)
                : [...prev, id]
        )
    }

    const startEditing = (question: GeneratedQuestion) => {
        setEditingId(question.id)
        setEditForm(JSON.parse(JSON.stringify(question)))
    }

    const saveEdit = () => {
        if (editingId === null) return

        setQuestions(prev => prev.map(q =>
            q.id === editingId ? { ...q, ...editForm } as GeneratedQuestion : q
        ))
        setEditingId(null)
        setEditForm({})
    }

    const handleLaunch = async () => {
        if (!channel) {
            console.error('No realtime channel available')
            return
        }

        const selectedQuestions = questions.filter(q => selectedIds.includes(q.id))

        try {
            await channel.send({
                type: 'broadcast',
                event: 'POLL_START',
                payload: {
                    poll_id: crypto.randomUUID(),
                    questions: selectedQuestions,
                    timestamp: Date.now()
                }
            })

            // Immediately update local teacher state
            console.log('DEBUG: MagicPollModal launching with', selectedQuestions)
            onPollLaunch(selectedQuestions)

            setIsOpen(false)
            // Reset state
            setStep('input')
            setTextInput('')
            setQuestions([])
        } catch (err) {
            console.error('Failed to broadcast poll', err)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    className="gap-2 bg-gradient-to-r from-indigo-50 to-purple-50 border-purple-200 hover:from-indigo-100 hover:to-purple-100 text-purple-700 transition-all shadow-sm group"
                >
                    <Wand2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                    <span className="font-medium">Magic Poll</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Wand2 className="w-5 h-5 text-purple-600" />
                        {step === 'input' ? 'Generate Quiz from Text' : 'Review & Launch'}
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto px-1 py-2">
                    {step === 'input' ? (
                        <div className="space-y-4">
                            <p className="text-sm text-gray-500">
                                Paste any text (lecture notes, article, book passage) and AI will instantly generate a quiz.
                            </p>
                            <Textarea
                                placeholder="Paste your text here..."
                                className="min-h-[200px] text-base p-4 resize-none focus-visible:ring-purple-500"
                                value={textInput}
                                onChange={(e) => setTextInput(e.target.value)}
                            />
                            {error && (
                                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-100">
                                    {error}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">
                                    {selectedIds.length} questions selected
                                </span>
                                <Button variant="ghost" size="sm" onClick={() => setStep('input')}>
                                    Start Over
                                </Button>
                            </div>

                            <ScrollArea className="h-[400px] pr-4">
                                <div className="space-y-4 pb-4">
                                    {questions.map((q) => (
                                        <div
                                            key={q.id}
                                            className={`
                                                relative p-4 rounded-xl border transition-all
                                                ${selectedIds.includes(q.id)
                                                    ? 'bg-purple-50/50 border-purple-200 shadow-sm'
                                                    : 'bg-white border-gray-100 opacity-70 hover:opacity-100'
                                                }
                                            `}
                                        >
                                            {/* Selection Checkbox Overlay */}
                                            <div
                                                className="absolute top-4 left-4 cursor-pointer z-10"
                                                onClick={() => toggleSelection(q.id)}
                                            >
                                                {selectedIds.includes(q.id) ? (
                                                    <CheckSquare className="w-5 h-5 text-purple-600" />
                                                ) : (
                                                    <Square className="w-5 h-5 text-gray-300 hover:text-gray-400" />
                                                )}
                                            </div>

                                            <div className="pl-10">
                                                {editingId === q.id ? (
                                                    <div className="space-y-3">
                                                        <Textarea
                                                            value={editForm.text}
                                                            onChange={e => setEditForm({ ...editForm, text: e.target.value })}
                                                            className="mb-2"
                                                        />
                                                        <div className="space-y-2">
                                                            {editForm.options?.map((opt, oIdx) => (
                                                                <div key={oIdx} className="flex gap-2 items-center">
                                                                    <div className={`w-4 h-4 rounded-full border ${oIdx === editForm.correct_index ? 'bg-green-500 border-green-500' : 'border-gray-300'}`} />
                                                                    <input
                                                                        className="flex-1 text-sm border-b border-transparent focus:border-purple-300 outline-none bg-transparent"
                                                                        value={opt}
                                                                        onChange={e => {
                                                                            const newOpts = [...(editForm.options || [])]
                                                                            newOpts[oIdx] = e.target.value
                                                                            setEditForm({ ...editForm, options: newOpts })
                                                                        }}
                                                                    />
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <div className="flex justify-end gap-2 mt-2">
                                                            <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                                                            <Button size="sm" onClick={saveEdit} className="gap-1"><Save className="w-3 h-3" /> Save</Button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="flex justify-between items-start gap-2">
                                                            <h4 className="font-medium text-gray-900 pr-8">{q.text}</h4>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-6 w-6 text-gray-400 hover:text-purple-600 absolute top-4 right-4"
                                                                onClick={() => startEditing(q)}
                                                            >
                                                                <Pencil className="w-3 h-3" />
                                                            </Button>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-2 mt-3">
                                                            {q.options.map((opt, idx) => (
                                                                <div
                                                                    key={idx}
                                                                    className={`
                                                                        text-sm px-3 py-1.5 rounded-lg border
                                                                        ${idx === q.correct_index
                                                                            ? 'bg-green-50 border-green-200 text-green-700 font-medium'
                                                                            : 'bg-white border-gray-100 text-gray-600'
                                                                        }
                                                                    `}
                                                                >
                                                                    {opt}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </div>
                    )}
                </div>

                <DialogFooter className="pt-4 border-t border-gray-50">
                    {step === 'input' ? (
                        <div className="flex w-full justify-between items-center">
                            <span className="text-xs text-gray-400">Powered by Groq & Llama 3</span>
                            <Button
                                onClick={handleGenerate}
                                disabled={!textInput.trim() || isLoading}
                                className="bg-purple-600 hover:bg-purple-700 text-white min-w-[140px]"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Wand2 className="w-4 h-4 mr-2" />
                                        Generate
                                    </>
                                )}
                            </Button>
                        </div>
                    ) : (
                        <div className="flex w-full justify-end gap-3">
                            <Button
                                onClick={handleLaunch}
                                disabled={selectedIds.length === 0}
                                className="bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-200"
                            >
                                <Play className="w-4 h-4 mr-2 fill-current" />
                                Launch {selectedIds.length} Questions
                            </Button>
                        </div>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
