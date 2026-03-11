import { useState, useEffect } from "react";

const moods = [
  { id: "adventurous", emoji: "🔥", label: "Adventurous" },
  { id: "chill", emoji: "🌊", label: "Chill" },
  { id: "creative", emoji: "🎨", label: "Creative" },
  { id: "social", emoji: "👥", label: "Social" },
  { id: "solo", emoji: "🧘", label: "Solo" },
  { id: "quick", emoji: "⚡", label: "Quick Fix" },
];

const timeOptions = ["5 mins", "30 mins", "1 hour", "All day"];

const tagColors = {
  outdoor: "#4ade80",
  creative: "#f472b6",
  social: "#60a5fa",
  mental: "#a78bfa",
  physical: "#fb923c",
  relaxing: "#34d399",
  quick: "#fbbf24",
};

function ActivityCard({ activity, onNext, isLoading }) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (activity) {
      setRevealed(false);
      const t = setTimeout(() => setRevealed(true), 100);
      return () => clearTimeout(t);
    }
  }, [activity]);

  if (isLoading) {
    return (
      <div style={styles.card}>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p style={styles.loadingText}>Finding something epic for you...</p>
        </div>
      </div>
    );
  }

  if (!activity) return null;

  return (
    <div
      style={{
        ...styles.card,
        opacity: revealed ? 1 : 0,
        transform: revealed ? "translateY(0) scale(1)" : "translateY(20px) scale(0.97)",
        transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
      }}
    >
      <div style={styles.cardEmoji}>{activity.emoji}</div>
      <h2 style={styles.activityTitle}>{activity.title}</h2>
      <p style={styles.activityDesc}>{activity.description}</p>

      {activity.steps && (
        <div style={styles.stepsContainer}>
          <p style={styles.stepsLabel}>HOW TO START</p>
          {activity.steps.map((step, i) => (
            <div key={i} style={styles.step}>
              <span style={styles.stepNumber}>{i + 1}</span>
              <span style={styles.stepText}>{step}</span>
            </div>
          ))}
        </div>
      )}

      {activity.tags && (
        <div style={styles.tagsRow}>
          {activity.tags.map((tag) => (
            <span
              key={tag}
              style={{
                ...styles.tag,
                backgroundColor: (tagColors[tag] || "#888") + "22",
                color: tagColors[tag] || "#888",
                borderColor: (tagColors[tag] || "#888") + "44",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {activity.funFact && (
        <div style={styles.funFact}>
          <span style={styles.funFactIcon}>💡</span>
          <span style={styles.funFactText}>{activity.funFact}</span>
        </div>
      )}

      <button style={styles.nextBtn} onClick={onNext}>
        Give me another one →
      </button>
    </div>
  );
}

export default function BoredApp() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [activity, setActivity] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [dots, setDots] = useState(0);
  const [bgHue, setBgHue] = useState(260);

  useEffect(() => {
    const interval = setInterval(() => setBgHue((h) => (h + 0.3) % 360), 50);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isLoading) {
      const t = setInterval(() => setDots((d) => (d + 1) % 4), 400);
      return () => clearInterval(t);
    }
  }, [isLoading]);

  async function fetchActivity() {
    if (!selectedMood || !selectedTime) return;
    setIsLoading(true);
    setActivity(null);

    const prompt = `You are a creative "boredom buster" assistant. Generate ONE unique, fun activity idea for someone who feels ${selectedMood} and has ${selectedTime} to spare.

Respond ONLY with a JSON object (no markdown, no backticks) in this exact format:
{
  "emoji": "<single relevant emoji>",
  "title": "<catchy short title, max 6 words>",
  "description": "<2-3 sentence engaging description of the activity>",
  "steps": ["<step 1>", "<step 2>", "<step 3>"],
  "tags": ["<1-3 tags from: outdoor, creative, social, mental, physical, relaxing, quick>"],
  "funFact": "<an interesting fun fact related to this activity, 1 sentence>"
}

Previously suggested: ${history.join(", ")}. Don't repeat these. Be creative and specific!`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await response.json();
      const text = data.content?.map((b) => b.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setActivity(parsed);
      setHistory((h) => [...h.slice(-5), parsed.title]);
    } catch (err) {
      setActivity({
        emoji: "🎲",
        title: "Something went wrong!",
        description: "Couldn't load an activity right now. Try again!",
        steps: ["Click 'Give me another one' to retry."],
        tags: ["quick"],
        funFact: "The word 'boredom' first appeared in Charles Dickens' Bleak House in 1852.",
      });
    }
    setIsLoading(false);
  }

  const canGenerate = selectedMood && selectedTime;

  return (
    <div style={{ ...styles.root, background: `radial-gradient(ellipse at 20% 50%, hsl(${bgHue},60%,8%) 0%, hsl(${(bgHue + 40) % 360},40%,4%) 60%, #050508 100%)` }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; background: transparent; }
        ::-webkit-scrollbar-thumb { background: #ffffff20; border-radius: 99px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:0.5; transform: scale(1); } 50% { opacity:1; transform: scale(1.05); } }
        @keyframes float { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
        .mood-btn:hover { transform: scale(1.06) !important; border-color: #fff6 !important; }
        .time-btn:hover { background: #ffffff18 !important; border-color: #ffffff55 !important; }
        .gen-btn:hover { transform: scale(1.03) !important; filter: brightness(1.15) !important; }
        .next-btn:hover { background: #ffffff15 !important; }
      `}</style>

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={{ animation: "float 3s ease-in-out infinite", fontSize: 52 }}>😶‍🌫️</div>
          <h1 style={styles.title}>I'm Bored.</h1>
          <p style={styles.subtitle}>Tell me your vibe, I'll fix the boredom.</p>
        </div>

        {/* Mood Selection */}
        <div style={styles.section}>
          <p style={styles.sectionLabel}>YOUR MOOD RIGHT NOW</p>
          <div style={styles.moodGrid}>
            {moods.map((m) => (
              <button
                key={m.id}
                className="mood-btn"
                onClick={() => setSelectedMood(m.id)}
                style={{
                  ...styles.moodBtn,
                  background: selectedMood === m.id
                    ? "linear-gradient(135deg, #a855f7, #6366f1)"
                    : "#ffffff08",
                  borderColor: selectedMood === m.id ? "#a855f7" : "#ffffff18",
                  transform: selectedMood === m.id ? "scale(1.06)" : "scale(1)",
                  boxShadow: selectedMood === m.id ? "0 0 20px #a855f750" : "none",
                  transition: "all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)",
                }}
              >
                <span style={{ fontSize: 26 }}>{m.emoji}</span>
                <span style={styles.moodLabel}>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Time Selection */}
        <div style={styles.section}>
          <p style={styles.sectionLabel}>HOW MUCH TIME YOU GOT?</p>
          <div style={styles.timeRow}>
            {timeOptions.map((t) => (
              <button
                key={t}
                className="time-btn"
                onClick={() => setSelectedTime(t)}
                style={{
                  ...styles.timeBtn,
                  background: selectedTime === t ? "#ffffff18" : "transparent",
                  borderColor: selectedTime === t ? "#ffffff55" : "#ffffff20",
                  color: selectedTime === t ? "#fff" : "#888",
                  transition: "all 0.2s",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button
          className="gen-btn"
          onClick={fetchActivity}
          disabled={!canGenerate || isLoading}
          style={{
            ...styles.genBtn,
            opacity: canGenerate ? 1 : 0.35,
            cursor: canGenerate ? "pointer" : "not-allowed",
            transition: "all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          {isLoading ? `Finding activity${".".repeat(dots)}` : "✨ Cure My Boredom"}
        </button>

        {/* Activity Card */}
        {(activity || isLoading) && (
          <ActivityCard
            activity={activity}
            onNext={fetchActivity}
            isLoading={isLoading}
          />
        )}

        {!activity && !isLoading && (
          <p style={styles.hint}>
            {!selectedMood ? "← Pick a mood to get started" : !selectedTime ? "← Now pick your time" : "You're all set! Hit the button ↑"}
          </p>
        )}
      </div>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    fontFamily: "'DM Sans', sans-serif",
    color: "#fff",
    overflowX: "hidden",
  },
  container: {
    maxWidth: 520,
    margin: "0 auto",
    padding: "48px 24px 80px",
    display: "flex",
    flexDirection: "column",
    gap: 32,
  },
  header: {
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    paddingBottom: 8,
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 52,
    fontWeight: 800,
    letterSpacing: "-2px",
    background: "linear-gradient(135deg, #fff 30%, #a855f7)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    lineHeight: 1,
  },
  subtitle: {
    fontSize: 16,
    color: "#888",
    fontWeight: 300,
    letterSpacing: "0.02em",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: "0.15em",
    color: "#555",
    fontWeight: 500,
  },
  moodGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 10,
  },
  moodBtn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    padding: "14px 8px",
    borderRadius: 14,
    border: "1px solid",
    background: "transparent",
    cursor: "pointer",
    color: "#fff",
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: "0.02em",
  },
  timeRow: {
    display: "flex",
    gap: 10,
  },
  timeBtn: {
    flex: 1,
    padding: "10px 4px",
    borderRadius: 10,
    border: "1px solid",
    background: "transparent",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 500,
    fontFamily: "'DM Sans', sans-serif",
    letterSpacing: "0.02em",
  },
  genBtn: {
    width: "100%",
    padding: "18px",
    borderRadius: 16,
    border: "none",
    background: "linear-gradient(135deg, #a855f7, #6366f1, #3b82f6)",
    color: "#fff",
    fontFamily: "'Syne', sans-serif",
    fontSize: 17,
    fontWeight: 700,
    letterSpacing: "0.01em",
    cursor: "pointer",
    boxShadow: "0 8px 32px #a855f740",
  },
  card: {
    background: "linear-gradient(145deg, #ffffff0d, #ffffff05)",
    border: "1px solid #ffffff15",
    borderRadius: 20,
    padding: 28,
    backdropFilter: "blur(20px)",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  cardEmoji: {
    fontSize: 48,
    textAlign: "center",
  },
  activityTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 26,
    fontWeight: 800,
    letterSpacing: "-0.5px",
    textAlign: "center",
    lineHeight: 1.2,
  },
  activityDesc: {
    fontSize: 15,
    color: "#aaa",
    lineHeight: 1.65,
    textAlign: "center",
    fontWeight: 300,
  },
  stepsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    background: "#ffffff08",
    borderRadius: 12,
    padding: 16,
  },
  stepsLabel: {
    fontSize: 10,
    letterSpacing: "0.15em",
    color: "#555",
    fontWeight: 500,
    marginBottom: 4,
  },
  step: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
  },
  stepNumber: {
    minWidth: 22,
    height: 22,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #a855f7, #6366f1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 11,
    fontWeight: 700,
    flexShrink: 0,
  },
  stepText: {
    fontSize: 14,
    color: "#ccc",
    lineHeight: 1.5,
    paddingTop: 2,
  },
  tagsRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
  tag: {
    padding: "4px 12px",
    borderRadius: 99,
    fontSize: 12,
    fontWeight: 500,
    border: "1px solid",
    letterSpacing: "0.04em",
  },
  funFact: {
    display: "flex",
    gap: 10,
    background: "#ffffff06",
    borderRadius: 12,
    padding: "12px 14px",
    alignItems: "flex-start",
    borderLeft: "3px solid #a855f7",
  },
  funFactIcon: { fontSize: 16, flexShrink: 0 },
  funFactText: { fontSize: 13, color: "#888", lineHeight: 1.5, fontStyle: "italic" },
  nextBtn: {
    background: "transparent",
    border: "1px solid #ffffff20",
    borderRadius: 10,
    color: "#888",
    padding: "12px",
    cursor: "pointer",
    fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s",
    marginTop: 4,
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 16,
    padding: "20px 0",
  },
  spinner: {
    width: 40,
    height: 40,
    border: "3px solid #ffffff15",
    borderTop: "3px solid #a855f7",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  loadingText: {
    fontSize: 14,
    color: "#666",
    animation: "pulse 1.5s ease-in-out infinite",
  },
  hint: {
    textAlign: "center",
    fontSize: 13,
    color: "#444",
    fontStyle: "italic",
  },
};
