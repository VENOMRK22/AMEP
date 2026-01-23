# Adaptive Learning Ecosystem: Mastery & Analytics

## 1. Philosophy
The Adaptive Learning Ecosystem goes beyond simple homework generation. It is a continuous feedback loop that tracks, visualizes, and acts upon student data to personalize the entire educational journey.

## 2. Mastery Tracking System
At the core is the `student_mastery` table, which acts as the "long-term memory" of the system.

### Formula for Mastery Score (0-100%)
Mastery is not just "percentage correct". It is a weighted moving average that values consistency over a single lucky session.

`NewScore = (OldScore * 0.7) + (SessionScore * 0.3)`

- **Decay:** (Future Implementation) Scores naturally decay over time if not refreshed (simulating the forgetting curve), triggering the "Ghost Hunter" in the homework module.

### Knowledge Buckets
Lessons are categorized for quick student/teacher visualization:
- 🟢 **Mastered (>80%)**: Content the student knows well.
- 🟡 **Learning (40-80%)**: Content currently being acquired.
- 🔴 **Struggling (<40%)**: Content needing immediate intervention.

---

## 3. Teacher Analytics Intelligence

### A. Compliance & Engagement
- **Daily Compliance:** Real-time count of students who submitted homework today.
- **Weekly Active Users:** Percentage of class active in the last 7 days.

### B. At-Risk Detection Engine
The system proactively alerts teachers before a student fails.
- **Trigger:** A student is flagged as "At Risk" if their average score on the last **3 homework sets** falls below **50%**.
- **Action:**
  1. Student appears on the Teacher Dashboard "Attention Needed" list.
  2. Teacher can view the specific topics causing the drop.
  3. (Future) Automated remedial assignment recommendation.

### C. Class Heatmaps
A 2D matrix visualization allowing teachers to spot class-wide trends.
- **X-Axis:** Lessons/Topics
- **Y-Axis:** Students
- **Cells:** Color-coded Mastery Score
- **Use Case:** If a vertical column is mostly red, the *teacher* needs to reteach that topic. If a horizontal row is red, that *student* needs individual help.

---

## 4. Smart Progression Architecture
The system prevents stagnation using the **Auto-Advance Logic**:

```mermaid
graph TD
    A[Start Homework Session] --> B{Check Current Topic Mastery}
    B -- Score < 70% --> C[Keep Practicing Current Topic]
    B -- Score >= 70% --> D{Is there a Next Lesson?}
    D -- Yes --> E[Auto-Advance to Next Lesson]
    D -- No --> C
    
    E --> F[Generate 'Current' Questions from New Lesson]
    C --> F
```

This ensures that high-performing students are constantly challenged without manual teacher intervention.
