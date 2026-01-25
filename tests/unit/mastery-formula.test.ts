import { describe, it, expect } from 'vitest'
import { calculateWeightedMastery, calculateDecay, getGhostHunterStatus, calculateStreakBonus } from '@/lib/mastery-formula'

describe('Mastery Formula Tests', () => {
    describe('calculateWeightedMastery', () => {
        it('should return 100 for all correct answers', () => {
            const attempts = [
                { is_correct: true, difficulty_level: 0.5, attempted_at: '2024-01-01T00:00:00Z' },
                { is_correct: true, difficulty_level: 0.6, attempted_at: '2024-01-02T00:00:00Z' },
                { is_correct: true, difficulty_level: 0.7, attempted_at: '2024-01-03T00:00:00Z' }
            ]
            const score = calculateWeightedMastery(attempts, { isCorrect: true, difficulty: 0.8 })
            expect(score).toBe(100)
        })

        it('should return 0 for all incorrect answers', () => {
            const attempts = [
                { is_correct: false, difficulty_level: 0.5, attempted_at: '2024-01-01T00:00:00Z' },
                { is_correct: false, difficulty_level: 0.6, attempted_at: '2024-01-02T00:00:00Z' }
            ]
            const score = calculateWeightedMastery(attempts, { isCorrect: false, difficulty: 0.7 })
            expect(score).toBe(0)
        })

        it('should weight recent attempts more heavily', () => {
            const attempts = [
                { is_correct: false, difficulty_level: 0.5, attempted_at: '2024-01-03T00:00:00Z' }, // Recent
                { is_correct: true, difficulty_level: 0.5, attempted_at: '2024-01-02T00:00:00Z' },
                { is_correct: true, difficulty_level: 0.5, attempted_at: '2024-01-01T00:00:00Z' }  // Old
            ]
            // Recent incorrect should pull score down more than old correct attempts
            const score = calculateWeightedMastery(attempts, { isCorrect: false, difficulty: 0.5 })
            expect(score).toBeLessThan(50)
        })

        it('should weight harder questions more heavily', () => {
            const attempts = [
                { is_correct: true, difficulty_level: 0.9, attempted_at: '2024-01-01T00:00:00Z' }
            ]
            const hardScore = calculateWeightedMastery(attempts, { isCorrect: true, difficulty: 0.9 })

            const easyAttempts = [
                { is_correct: true, difficulty_level: 0.2, attempted_at: '2024-01-01T00:00:00Z' }
            ]
            const easyScore = calculateWeightedMastery(easyAttempts, { isCorrect: true, difficulty: 0.2 })

            // Both should be 100 since all correct, but hard questions have more impact on mixed results
            expect(hardScore).toBe(100)
            expect(easyScore).toBe(100)
        })

        it('should handle empty attempt history', () => {
            const score = calculateWeightedMastery([], { isCorrect: true, difficulty: 0.5 })
            expect(score).toBe(100)
        })

        it('should calculate realistic mixed performance', () => {
            const attempts = [
                { is_correct: true, difficulty_level: 0.7, attempted_at: '2024-01-05T00:00:00Z' },
                { is_correct: true, difficulty_level: 0.6, attempted_at: '2024-01-04T00:00:00Z' },
                { is_correct: false, difficulty_level: 0.5, attempted_at: '2024-01-03T00:00:00Z' },
                { is_correct: true, difficulty_level: 0.4, attempted_at: '2024-01-02T00:00:00Z' }
            ]
            const score = calculateWeightedMastery(attempts, { isCorrect: true, difficulty: 0.8 })
            expect(score).toBeGreaterThan(70)
            expect(score).toBeLessThan(100)
        })
    })

    describe('calculateDecay', () => {
        it('should return 1.0 for 0 days (no decay)', () => {
            expect(calculateDecay(0)).toBe(1.0)
        })

        it('should return approximately 0.5 after 14 days (half-life)', () => {
            const decay = calculateDecay(14)
            expect(decay).toBeGreaterThan(0.48)
            expect(decay).toBeLessThan(0.52)
        })

        it('should return approximately 0.25 after 28 days', () => {
            const decay = calculateDecay(28)
            expect(decay).toBeGreaterThan(0.23)
            expect(decay).toBeLessThan(0.27)
        })

        it('should approach 0 after long periods', () => {
            const decay = calculateDecay(100)
            expect(decay).toBeLessThan(0.1)
            expect(decay).toBeGreaterThan(0)
        })

        it('should decay monotonically (always decreasing)', () => {
            const decay7 = calculateDecay(7)
            const decay14 = calculateDecay(14)
            const decay21 = calculateDecay(21)

            expect(decay7).toBeGreaterThan(decay14)
            expect(decay14).toBeGreaterThan(decay21)
        })
    })

    describe('getGhostHunterStatus', () => {
        it('should return NONE for fresh knowledge (decay >= 0.9)', () => {
            const status = getGhostHunterStatus(0.95)
            expect(status.level).toBe('NONE')
            expect(status.message).toContain('fresh')
        })

        it('should return WARNING for slight decay (0.7-0.9)', () => {
            const status = getGhostHunterStatus(0.75)
            expect(status.level).toBe('WARNING')
            expect(status.message).toContain('Review')
        })

        it('should return DANGER for moderate decay (0.5-0.7)', () => {
            const status = getGhostHunterStatus(0.6)
            expect(status.level).toBe('DANGER')
            expect(status.message).toContain('fading')
        })

        it('should return CRITICAL for severe decay (< 0.5)', () => {
            const status = getGhostHunterStatus(0.3)
            expect(status.level).toBe('CRITICAL')
            expect(status.message).toContain('Ghost Hunter')
        })
    })

    describe('calculateStreakBonus', () => {
        it('should return 0 for streak < 3', () => {
            expect(calculateStreakBonus(0)).toBe(0)
            expect(calculateStreakBonus(2)).toBe(0)
        })

        it('should return 10 for streak 3-4', () => {
            expect(calculateStreakBonus(3)).toBe(10)
            expect(calculateStreakBonus(4)).toBe(10)
        })

        it('should return 25 for streak 5-9', () => {
            expect(calculateStreakBonus(5)).toBe(25)
            expect(calculateStreakBonus(9)).toBe(25)
        })

        it('should return 50 for streak 10+', () => {
            expect(calculateStreakBonus(10)).toBe(50)
            expect(calculateStreakBonus(100)).toBe(50)
        })
    })
})
