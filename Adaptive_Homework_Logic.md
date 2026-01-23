# Adaptive Homework System: Technical Logic & Architecture

## 1. Overview
The Adaptive Homework module utilizes a **60-30-10** distribution algorithm to ensure a balanced learning diet for students. Rather than random questions, every homework set is personalized based on real-time mastery data.

## 2. The 60-30-10 Distribution Rule
Every homework set consists of 10 questions distributed as follows:

| Bucket | Percentage | Question Count | Purpose | Logic Source |
| :--- | :--- | :--- | :--- | :--- |
| **Current Topic** | 60% | 6 Questions | Master the active lesson | `Current Mastery` |
| **Review** | 30% | 3 Questions | Combat the "Forgetting Curve" | `Ghost Hunter Algorithm` |
| **Remedial** | 10% | 1 Question | Fix foundational knowledge gaps | `Gap Detector` |

---

## 3. Detailed Logic Breakdown

### A. Current Topic (60%)
**Goal:** Assess and improve understanding of the immediate lesson.
- **Selection:**
  - Default: The lesson currently assigned or selected by the student.
  - **Smart Progression:** If the student's mastery of the current topic is already **>70%**, the system automatically advances to the **Next Sequential Lesson** in the subject curriculum.
- **Difficulty Adjustment:**
  - *Mastery < 40%*: **Easy** (Recall/Definitions)
  - *Mastery 40-70%*: **Medium** (Application)
  - *Mastery > 70%*: **Hard** (Analysis/Critical Thinking)

### B. Review Bucket: "The Ghost Hunter" (30%)
**Goal:** Identify and resurface topics the student knows but hasn't practiced recently (Spaced Repetition).
- **Algorithm:**
  1. Look for topics where Mastery Score > 70% (Previously learned).
  2. Filter for topics NOT practiced in the last **14 days**.
  3. Sort by "Least Recently Practiced".
  4. **Output:** Selects the top result. If no such topic exists, it falls back to reinforcing the Current Topic.

### C. Remedial Bucket: "The Gap Detector" (10%)
**Goal:** Detect underlying weaknesses that might be blocking progress.
- **Algorithm:**
  1. Analyze `activity_logs` for incorrect answers in the last 10 attempts.
  2. Identify the lesson associated with the most frequent errors (excluding the current topic).
  3. **Output:** Generates a foundational (Easy) question from that struggle area.
  4. If no specific gap is found, it provides an easy confidence-building question for the current topic.

---

## 4. AI Question Generation
Questions are not static. We use **Llama-3 (via Groq)** to generate unique questions on the fly.

- **Inputs to AI:** Subject, Standard, Topic, Difficulty Level, and a Unique Seed.
- **Output:** JSON-formatted structured mcq with:
  - Question Stem
  - 4 Plausible Options
  - Correct Answer
  - Educational Explanation

## 5. Gamification & Engagement
- **Streaks:** Daily activity tracking.
- **XP System:**
  - Base XP: 10
  - Per Correct Answer: +5 XP
  - Completion Bonus (>80% score): +20 XP
