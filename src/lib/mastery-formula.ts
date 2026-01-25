/**
 * Mastery Formula & Decay Calculation
 * Implements weighted average with recency decay for accurate skill tracking
 */

interface Attempt {
    is_correct: boolean
    difficulty_level: number
    attempted_at: string
}

interface CurrentAttempt {
    isCorrect: boolean
    difficulty: number
}

/**
 * Calculate mastery score using weighted average
 * 
 * Formula:
 * - Recent attempts weighted more heavily (exponential decay weight)
 * - Harder questions worth more points
 * - Score = Σ(correct × difficulty × recency_weight) / Σ(weights)
 * 
 * @param attempts - Historical attempt data (most recent first)
 * @param currentAttempt - The current attempt being submitted
 * @returns Mastery score 0-100
 */
export function calculateWeightedMastery(
    attempts: Attempt[],
    currentAttempt: CurrentAttempt
): number {
    // Add current attempt to history
    const allAttempts: Attempt[] = [
        {
            is_correct: currentAttempt.isCorrect,
            difficulty_level: currentAttempt.difficulty,
            attempted_at: new Date().toISOString()
        },
        ...attempts
    ]

    if (allAttempts.length === 0) return 0

    let weightedSum = 0
    let weightTotal = 0

    allAttempts.forEach((attempt, index) => {
        // Recency weight: exponential decay (0.9^n)
        // Most recent = 1.0, second = 0.9, third = 0.81, etc.
        const recencyWeight = Math.pow(0.9, index)

        // Difficulty weight: harder questions = more impact
        // Range: 0.1 (easy) to 1.0 (hard)
        const difficultyWeight = attempt.difficulty_level

        // Combined weight
        const weight = recencyWeight * difficultyWeight

        // Score for this attempt (0 or 100)
        const score = attempt.is_correct ? 100 : 0

        weightedSum += score * weight
        weightTotal += weight
    })

    // Calculate weighted average
    const masteryScore = weightTotal > 0 ? weightedSum / weightTotal : 0

    return Math.round(masteryScore * 100) / 100 // Round to 2 decimals
}

/**
 * Calculate decay factor based on time since last practice
 * 
 * Ghost Hunter Implementation:
 * - Knowledge decays over time without practice
 * - Half-life of ~14 days (mastery drops to 50% after 2 weeks)
 * - Formula: e^(-k*t) where k = ln(2)/14 ≈ 0.0495
 * 
 * @param daysSinceLastPractice - Days since student last practiced this topic
 * @returns Decay multiplier (0-1)
 */
export function calculateDecay(daysSinceLastPractice: number): number {
    if (daysSinceLastPractice <= 0) return 1.0

    // Decay constant for 14-day half-life
    const DECAY_RATE = 0.0495

    // Exponential decay formula
    const decayFactor = Math.exp(-DECAY_RATE * daysSinceLastPractice)

    return Math.round(decayFactor * 100) / 100 // Round to 2 decimals
}

/**
 * Determine if Ghost Hunter warning should be shown
 * 
 * @param decayFactor - Current decay multiplier (0-1)
 * @returns Object with warning level and message
 */
export function getGhostHunterStatus(decayFactor: number): {
    level: 'NONE' | 'WARNING' | 'DANGER' | 'CRITICAL'
    message: string
    daysSinceThreshold: number
} {
    if (decayFactor >= 0.9) {
        return {
            level: 'NONE',
            message: 'Knowledge is fresh!',
            daysSinceThreshold: 0
        }
    } else if (decayFactor >= 0.7) {
        return {
            level: 'WARNING',
            message: 'Review recommended soon',
            daysSinceThreshold: 7
        }
    } else if (decayFactor >= 0.5) {
        return {
            level: 'DANGER',
            message: 'Knowledge fading! Review needed',
            daysSinceThreshold: 14
        }
    } else {
        return {
            level: 'CRITICAL',
            message: 'Ghost Hunter Alert! Knowledge at risk',
            daysSinceThreshold: 21
        }
    }
}

/**
 * Calculate streak bonus XP
 * 
 * @param streakCount - Current correct answer streak
 * @returns Bonus XP points
 */
export function calculateStreakBonus(streakCount: number): number {
    if (streakCount < 3) return 0
    if (streakCount < 5) return 10
    if (streakCount < 10) return 25
    return 50 // 10+ streak
}

/**
 * Calculate difficulty multiplier for score updates
 * 
 * @param difficulty - Question difficulty (0.1-1.0)
 * @param isCorrect - Whether answer was correct
 * @returns Score change amount
 */
export function calculateScoreChange(difficulty: number, isCorrect: boolean): number {
    if (isCorrect) {
        // Correct: +5 to +15 points based on difficulty
        return Math.round(5 + (difficulty * 10))
    } else {
        // Incorrect: -2 to -8 points based on difficulty
        return -Math.round(2 + (difficulty * 6))
    }
}
