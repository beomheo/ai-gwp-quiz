import { useState, useEffect, useCallback } from "react";
import { questions, categories, categoryIcons, detailDescriptions } from "./data/questions";

const STORAGE_KEY = "ai_gwp_quiz_state";

const initialState = {
  screen: "home",
  currentQuestion: null,
  blueScore: 0,
  whiteScore: 0,
  completedQuestionIds: [],
  history: [],
  selectedCategory: null,
  resultRevealed: false,
};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // 점수/진행상황은 복원하되, 화면은 항상 agenda부터 시작
      return { ...initialState, ...parsed, screen: "home" };
    }
  } catch {}
  return initialState;
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export default function App() {
  const [state, setState] = useState(loadState);

  const {
    screen, currentQuestion, blueScore, whiteScore,
    completedQuestionIds, history, selectedCategory, resultRevealed
  } = state;

  useEffect(() => {
    saveState(state);
  }, [state]);

  const update = useCallback((patch) => {
    setState(prev => ({ ...prev, ...patch }));
  }, []);

  const resetAll = useCallback(() => {
    if (window.confirm("정말 진행 상황을 초기화하시겠습니까?")) {
      localStorage.removeItem(STORAGE_KEY);
      setState(initialState);
    }
  }, []);

  const undo = useCallback(() => {
    setState(s => {
      if (s.history.length === 0) return s;
      const prev = s.history[s.history.length - 1];
      return { ...s, ...prev, history: s.history.slice(0, -1) };
    });
  }, []);

  const giveScore = useCallback((winner) => {
    setState(s => {
      const snapshot = {
        screen: s.screen,
        currentQuestion: s.currentQuestion,
        blueScore: s.blueScore,
        whiteScore: s.whiteScore,
        completedQuestionIds: s.completedQuestionIds,
        selectedCategory: s.selectedCategory,
        resultRevealed: s.resultRevealed,
      };
      const pts = s.currentQuestion.points || 1;
      const newBlue = winner === "blue" ? s.blueScore + pts : s.blueScore;
      const newWhite = winner === "white" ? s.whiteScore + pts : s.whiteScore;
      const newCompleted = [...s.completedQuestionIds, s.currentQuestion.id];
      const allDone = newCompleted.length === questions.length;

      const nextQ = questions.find(
        q => q.category === s.selectedCategory && !newCompleted.includes(q.id)
      );

      let nextScreen, nextQuestion;
      if (allDone) {
        nextScreen = "finalResult";
        nextQuestion = null;
      } else if (nextQ) {
        nextScreen = "detailIntro";
        nextQuestion = nextQ;
      } else {
        nextScreen = "categorySelect";
        nextQuestion = null;
      }

      return {
        ...s,
        blueScore: newBlue,
        whiteScore: newWhite,
        completedQuestionIds: newCompleted,
        screen: nextScreen,
        currentQuestion: nextQuestion,
        history: [...s.history, snapshot],
        resultRevealed: false,
      };
    });
  }, []);

  const selectCategory = useCallback((cat) => {
    setState(s => {
      const nextQ = questions.find(q => q.category === cat && !s.completedQuestionIds.includes(q.id));
      if (!nextQ) return s;
      return { ...s, selectedCategory: cat, currentQuestion: nextQ, screen: "detailIntro" };
    });
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const key = e.key;
      if (key === "u" || key === "U") { undo(); return; }
      if (key === "Escape") { update({ screen: "categorySelect" }); return; }

      setState(s => {
        if (s.screen === "question") {
          if (key === "a" || key === "A" || key === " " || key === "Enter") {
            e.preventDefault();
            return { ...s, screen: "answer" };
          }
        }
        if (s.screen === "home" && (key === " " || key === "Enter")) {
          e.preventDefault();
          return { ...s, screen: "categorySelect" };
        }
        if (s.screen === "rules" && (key === " " || key === "Enter")) {
          e.preventDefault();
          return { ...s, screen: "categorySelect" };
        }
        if (s.screen === "detailIntro" && (key === " " || key === "Enter")) {
          e.preventDefault();
          return { ...s, screen: "question" };
        }
        if (s.screen === "finalResult" && !s.resultRevealed && (key === " " || key === "Enter")) {
          e.preventDefault();
          return { ...s, resultRevealed: true };
        }
        return s;
      });

      // answer screen score keys need giveScore (which uses setState internally)
      if (key === "b" || key === "B") {
        setState(s => { if (s.screen === "answer") { /* trigger via ref */ } return s; });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [undo, update]);

  // Separate effect for answer screen keys that need giveScore
  useEffect(() => {
    if (screen !== "answer") return;
    const handler = (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "b" || e.key === "B") giveScore("blue");
      if (e.key === "w" || e.key === "W") giveScore("white");
      if (e.key === "n" || e.key === "N") giveScore("none");
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); giveScore("none"); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [screen, giveScore]);

  const totalDone = completedQuestionIds.length;

  const ScoreBar = () => (
    <div className="score-bar">
      <div className="score-blue">청팀 {blueScore}점</div>
      <div className="score-progress">진행: {totalDone} / {questions.length}</div>
      <div className="score-white">백팀 {whiteScore}점</div>
    </div>
  );

  const UndoBtn = () => (
    <button
      className={`undo-btn ${history.length === 0 ? "disabled" : ""}`}
      onClick={undo}
      disabled={history.length === 0}
      title="U키"
    >
      ↩ 되돌리기 {history.length === 0 ? "(기록 없음)" : ""}
    </button>
  );

  if (screen === "agenda") return <AgendaScreen update={update} />;
  if (screen === "intro-keywords") return <IntroKeywordsScreen update={update} />;
  if (screen === "ai-human") return <AiHumanScreen update={update} />;
  if (screen === "closing") return <ClosingScreen update={update} />;
  if (screen === "home") return <HomeScreen update={update} resetAll={resetAll} hasSave={totalDone > 0} />;
  if (screen === "rules") return <RulesScreen update={update} />;
  if (screen === "categorySelect") return (
    <CategoryScreen
      update={update}
      completedQuestionIds={completedQuestionIds}
      blueScore={blueScore}
      whiteScore={whiteScore}
      totalDone={totalDone}
      ScoreBar={ScoreBar}
      UndoBtn={UndoBtn}
      selectCategory={selectCategory}
      resetAll={resetAll}
    />
  );
  if (screen === "detailIntro") return (
    <DetailIntroScreen question={currentQuestion} update={update} ScoreBar={ScoreBar} UndoBtn={UndoBtn} />
  );
  if (screen === "question") return (
    <QuestionScreen question={currentQuestion} update={update} ScoreBar={ScoreBar} UndoBtn={UndoBtn} />
  );
  if (screen === "answer") return (
    <AnswerScreen question={currentQuestion} update={update} ScoreBar={ScoreBar} UndoBtn={UndoBtn} giveScore={giveScore} />
  );
  if (screen === "finalResult") return (
    <FinalResultScreen
      blueScore={blueScore}
      whiteScore={whiteScore}
      resultRevealed={resultRevealed}
      update={update}
      UndoBtn={UndoBtn}
    />
  );

  return null;
}

// ============================
// 이별 노래 - Auld Lang Syne (공개 도메인)
// ============================
function playFarewell() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const B = 0.42; // 1박자
    const G4=392, A4=440, B4=494, C5=523, D5=587, E5=659, G5=784;

    const notes = [
      // "Should auld acquaintance be forgot"
      [G4,0*B,1*B],[G4,1*B,0.7*B],[D5,1.75*B,0.25*B],
      [E5,2*B,0.5*B],[D5,2.5*B,0.5*B],[B4,3*B,0.7*B],[G4,3.75*B,0.25*B],
      [E5,4*B,0.5*B],[D5,4.5*B,0.5*B],
      // "and never brought to mind"
      [C5,5*B,0.7*B],[D5,5.75*B,0.25*B],[B4,6*B,1*B],
      [G4,7*B,0.7*B],[E5,7.75*B,0.25*B],[D5,8*B,2*B],
      // "Should auld acquaintance be forgot"
      [G4,10*B,1*B],[G4,11*B,0.7*B],[D5,11.75*B,0.25*B],
      [E5,12*B,0.5*B],[D5,12.5*B,0.5*B],[B4,13*B,0.7*B],[G4,13.75*B,0.25*B],
      [E5,14*B,0.5*B],[D5,14.5*B,0.5*B],
      // "for the sake of auld lang syne"
      [C5,15*B,0.7*B],[D5,15.75*B,0.25*B],[B4,16*B,0.5*B],
      [G4,16.5*B,0.5*B],[A4,17*B,0.5*B],[G4,17.5*B,2*B],
      // "And there's a hand my trusty friend" (후렴)
      [D5,20*B,1*B],[D5,21*B,0.7*B],[B4,21.75*B,0.25*B],
      [G5,22*B,0.5*B],[E5,22.5*B,0.5*B],[D5,23*B,0.7*B],[B4,23.75*B,0.25*B],
      [E5,24*B,0.5*B],[D5,24.5*B,0.5*B],
      [C5,25*B,0.7*B],[D5,25.75*B,0.25*B],[B4,26*B,1*B],
      [G4,27*B,0.7*B],[E5,27.75*B,0.25*B],[D5,28*B,2*B],
      // "And we'll take a cup of kindness yet"
      [G4,30*B,1*B],[G4,31*B,0.7*B],[D5,31.75*B,0.25*B],
      [E5,32*B,0.5*B],[D5,32.5*B,0.5*B],[B4,33*B,0.7*B],[G4,33.75*B,0.25*B],
      [E5,34*B,0.5*B],[D5,34.5*B,0.5*B],
      [C5,35*B,0.7*B],[D5,35.75*B,0.25*B],[B4,36*B,0.5*B],
      [G4,36.5*B,0.5*B],[A4,37*B,0.5*B],[G4,37.5*B,3*B],
    ];

    notes.forEach(([freq, start, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0, ctx.currentTime + start);
      gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.05);
    });
  } catch {}
}

// ============================
// 차임 사운드 (Web Audio API)
// ============================
function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [
      { freq: 880,  start: 0.0,  dur: 0.5 },
      { freq: 1108, start: 0.18, dur: 0.5 },
      { freq: 1320, start: 0.36, dur: 0.7 },
    ];
    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0, ctx.currentTime + start);
      gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.1);
    });
  } catch {}
}

// ============================
// 팡파레 (Web Audio API)
// ============================
function playFanfare() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    // C5 E5 G5 C6 — 나팔 팡파레 느낌
    const notes = [
      { freq: 523.25, start: 0.0,  dur: 0.18 },
      { freq: 659.25, start: 0.18, dur: 0.18 },
      { freq: 783.99, start: 0.36, dur: 0.18 },
      { freq: 1046.5, start: 0.54, dur: 0.35 },
      { freq: 783.99, start: 0.89, dur: 0.12 },
      { freq: 1046.5, start: 1.01, dur: 0.6  },
    ];
    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.28, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.05);
    });
  } catch {}
}

// ============================
// AgendaScreen
// ============================
function AgendaScreen({ update }) {
  const items = [
    { num: "01", title: "Introduction",     screen: "intro-keywords" },
    { num: "02", title: "AI와 노사의 만남", screen: "ai-human"       },
    { num: "03", title: "AI 퀴즈쇼",        highlight: true           },
    { num: "04", title: "마무리",            screen: "closing"        },
  ];

  const handleItem = (item) => {
    if (item.num === "01") {
      playFanfare();
      update({ screen: item.screen });
    } else if (item.num === "02") {
      playChime();
      update({ screen: item.screen });
    } else if (item.num === "04") {
      update({ screen: item.screen });
    } else if (item.screen) {
      update({ screen: item.screen });
    }
  };

  return (
    <div className="screen agenda-screen">
      <div className="agenda-content">
        <div className="agenda-label">ISP파트 AI GWP</div>
        <h2 className="agenda-title">오늘의 순서</h2>
        <div className="agenda-list">
          {items.map((item) => (
            <div
              key={item.num}
              className={`agenda-item ${item.highlight ? "agenda-highlight" : ""} ${item.screen ? "agenda-clickable" : ""}`}
              onClick={() => handleItem(item)}
            >
              <span className="agenda-num">{item.num}</span>
              <span className="agenda-item-title">{item.title}</span>
              {item.highlight && <span className="agenda-now-badge">NOW</span>}
              {item.screen && <span className="agenda-arrow">›</span>}
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-xlarge agenda-cta" onClick={() => update({ screen: "home" })}>
          🎯 AI 퀴즈쇼 시작
        </button>
      </div>
    </div>
  );
}

// ============================
// ClosingScreen (마무리)
// ============================
function ClosingScreen({ update }) {
  const [farewellPlaying, setFarewellPlaying] = useState(false);

  const handleFarewell = (e) => {
    e.stopPropagation();
    setFarewellPlaying(true);
    playFarewell();
    setTimeout(() => setFarewellPlaying(false), 17000);
  };

  const items = [
    { icon: "🏆", title: "MVP",        desc: "Most Valuable Player 선정",   clickable: false },
    { icon: "🎁", title: "럭키드로우",  desc: "행운의 주인공을 찾아라!",        clickable: false },
    { icon: "👋", title: "Farewell",    desc: "오늘 함께해 주셔서 감사합니다", clickable: true  },
  ];

  return (
    <div className="screen closing-screen">
      <div className="closing-content">
        <p className="closing-sub">AI GWP</p>
        <h2 className="closing-title">마무리</h2>
        <div className="closing-grid">
          {items.map((item) => (
            <div
              key={item.title}
              className={`closing-card ${item.clickable ? "farewell-card" : ""} ${item.clickable && farewellPlaying ? "playing" : ""}`}
              onClick={item.clickable ? handleFarewell : undefined}
            >
              <div className="closing-icon">{item.icon}</div>
              <div className="closing-card-title">{item.title}</div>
              <div className="closing-card-desc">{item.desc}</div>
              {item.clickable && (
                <div className="farewell-hint">
                  {farewellPlaying ? "🎵 재생 중..." : "클릭하면 이별 노래가 흘러나옵니다"}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================
// IntroKeywordsScreen
// ============================
function IntroKeywordsScreen({ update }) {
  return (
    <div className="screen intro-keywords-screen" onClick={() => update({ screen: "agenda" })}>
      <div className="intro-keywords-content">
        <p className="intro-keywords-sub">ISP파트 AI GWP — Introduction</p>
        <div className="intro-keywords-row">
          <div className="intro-keyword intro-keyword-ai">
            <span className="intro-keyword-text">AI</span>
          </div>
          <div className="intro-keyword-divider">×</div>
          <div className="intro-keyword intro-keyword-nosa">
            <span className="intro-keyword-text">노사</span>
          </div>
        </div>
        <p className="intro-click-hint">화면을 클릭하면 돌아갑니다</p>
      </div>
    </div>
  );
}

// ============================
// AiHumanScreen
// ============================
function AiHumanScreen({ update }) {
  return (
    <div className="screen ai-human-screen" onClick={() => update({ screen: "agenda" })}>
      <p className="ai-human-title">AI와 노사의 만남</p>
      <div className="ai-human-content">
        <div className="ai-human-side ai-side">
          <div className="ai-human-icon">🤖</div>
          <div className="ai-human-label">AI</div>
          <div className="ai-human-desc">인공지능</div>
        </div>
        <div className="ai-human-vs">
          <span>+</span>
        </div>
        <div className="ai-human-side human-side">
          <div className="ai-human-icon">🧑‍🤝‍🧑</div>
          <div className="ai-human-label">노사</div>
          <div className="ai-human-desc">사람과 사람</div>
        </div>
      </div>
      <p className="intro-click-hint">화면을 클릭하면 돌아갑니다</p>
    </div>
  );
}

// ============================
// HomeScreen
// ============================
function HomeScreen({ update, resetAll, hasSave }) {
  return (
    <div className="screen home-screen">
      <div className="home-content">
        <div className="home-badge">AI GWP</div>
        <h1 className="home-title">AI GWP</h1>
        <p className="home-subtitle">AI로 만든 문제, 사람이 맞히는 시간</p>
        <div className="home-buttons">
          <button className="btn btn-outline" onClick={() => update({ screen: "rules" })}>
            📋 규칙 설명
          </button>
          <button className="btn btn-primary" onClick={() => update({ screen: "categorySelect" })}>
            🚀 바로 시작
          </button>
        </div>
        {hasSave && (
          <div style={{ marginTop: "2rem" }}>
            <button className="btn btn-small btn-danger" onClick={resetAll}>
              🗑 진행 초기화
            </button>
          </div>
        )}
        <div className="shortcut-hint">Space / Enter: 바로 시작</div>
      </div>
    </div>
  );
}

// ============================
// RulesScreen
// ============================
function RulesScreen({ update }) {
  const rules = [
    "청팀과 백팀으로 나누어 진행합니다.",
    "총 문제 수는 23문제입니다.",
    "문제 화면이 나오면 정답을 아는 팀은 손을 듭니다.",
    "사회자가 기회를 준 팀만 정답을 말할 수 있습니다.",
    "정답을 맞힌 팀에게 1점이 부여됩니다.",
    "마지막 문제는 🌟 5점짜리 스페셜 문제입니다. 역전의 기회!",
  ];

  return (
    <div className="screen rules-screen">
      <div className="rules-content">
        <h2 className="section-title">📋 게임 규칙</h2>
        <div className="rules-grid">
          {rules.map((r, i) => (
            <div key={i} className="rule-card">
              <span className="rule-num">{i + 1}</span>
              <span className="rule-text">{r}</span>
            </div>
          ))}
        </div>
        <div className="bottom-buttons">
          <button className="btn btn-outline" onClick={() => update({ screen: "home" })}>← 첫 화면으로</button>
          <button className="btn btn-primary" onClick={() => update({ screen: "categorySelect" })}>시작하기 →</button>
        </div>
      </div>
    </div>
  );
}

// ============================
// CategoryScreen
// ============================
function CategoryScreen({ update, completedQuestionIds, blueScore, whiteScore, totalDone, ScoreBar, UndoBtn, selectCategory, resetAll }) {
  const getCatInfo = (cat) => {
    const catQuestions = questions.filter(q => q.category === cat);
    const done = catQuestions.filter(q => completedQuestionIds.includes(q.id)).length;
    return { total: catQuestions.length, done, remaining: catQuestions.length - done, allDone: done === catQuestions.length };
  };

  const allDone = completedQuestionIds.length === questions.length;

  return (
    <div className="screen category-screen">
      <ScoreBar />
      <div className="category-content">
        <h2 className="section-title">대주제를 선택하세요</h2>
        <div className="category-grid">
          {categories.map(cat => {
            const { total, remaining, allDone: catDone } = getCatInfo(cat);
            return (
              <div
                key={cat}
                className={`category-card ${catDone ? "done" : ""}`}
                onClick={() => !catDone && selectCategory(cat)}
              >
                <div className="cat-icon">{categoryIcons[cat]}</div>
                <div className="cat-name">{cat}</div>
                <div className="cat-info">
                  {catDone
                    ? <span className="done-label">✅ 완료</span>
                    : <span>전체 {total}문제 / 남은 {remaining}문제</span>
                  }
                </div>
              </div>
            );
          })}
        </div>
        <div className="bottom-buttons">
          <button className="btn btn-outline" onClick={() => update({ screen: "home" })}>← 첫 화면으로</button>
          {allDone && (
            <button className="btn btn-primary" onClick={() => update({ screen: "finalResult" })}>
              🏆 최종 결과 보기
            </button>
          )}
        </div>
        <div style={{ marginTop: "1rem" }}>
          <button className="btn btn-small btn-danger" onClick={resetAll}>🗑 진행 초기화</button>
        </div>
      </div>
      <div className="undo-area"><UndoBtn /></div>
    </div>
  );
}

// ============================
// DetailIntroScreen
// ============================
function DetailIntroScreen({ question, update, ScoreBar, UndoBtn }) {
  if (!question) return null;
  const desc = detailDescriptions[question.detail] || "";

  return (
    <div className="screen detail-intro-screen">
      <ScoreBar />
      <div className="detail-content">
        <div className="question-meta-row">
          <span className="meta-badge cat-badge">{categoryIcons[question.category]} {question.category}</span>
          <span className="meta-badge num-badge">Q{question.id}</span>
        </div>
        <h2 className="detail-title">{question.detail}</h2>
        <p className="detail-desc">{desc}</p>
        <div className="detail-info-row">
          <div className="detail-output-badge">출력물: <strong>{question.output}</strong></div>
          {question.concept !== "-" && (
            <div className="detail-concept-badge">변환 컨셉: <strong>{question.concept}</strong></div>
          )}
        </div>
        <div className="bottom-buttons">
          <button className="btn btn-outline" onClick={() => update({ screen: "categorySelect" })}>← 대주제 선택으로</button>
          <button className="btn btn-primary" onClick={() => update({ screen: "question" })}>문제 시작 →</button>
        </div>
      </div>
      <div className="undo-area"><UndoBtn /></div>
      <div className="shortcut-hint">Space / Enter: 문제 시작</div>
    </div>
  );
}

// ============================
// MediaDisplay
// ============================
const mediaPath = (url) => `${import.meta.env.BASE_URL}${url.replace(/^\//, "")}`;

function MediaDisplay({ question }) {
  const [imgError, setImgError] = useState(false);
  const [videoError, setVideoError] = useState(false);

  if (question.output === "음악") {
    const base = mediaPath(question.mediaUrl).replace(/\.[^.]+$/, "");
    return (
      <div className="media-audio-wrap">
        <div className="audio-icon">🎵</div>
        <audio controls className="audio-player" key={question.id}>
          <source src={`${base}.mp3`} type="audio/mpeg" />
          <source src={`${base}.wav`} type="audio/wav" />
          브라우저가 오디오를 지원하지 않습니다.
        </audio>
        <p className="media-hint">재생 버튼을 눌러 음악을 들어보세요</p>
      </div>
    );
  }

  if (question.output === "이미지") {
    if (imgError) return <div className="media-error">📁 {question.mediaUrl} 파일을 확인해주세요.</div>;
    return (
      <div className="media-img-wrap">
        <img src={mediaPath(question.mediaUrl)} alt={`Q${question.id}`} className="media-img" onError={() => setImgError(true)} />
      </div>
    );
  }

  if (question.output === "이미지 2개") {
    return (
      <div className="media-double-wrap">
        {question.mediaUrls.map((url, i) => (
          <img key={i} src={mediaPath(url)} alt={`Q${question.id}-${i + 1}`} className="media-img-half" />
        ))}
      </div>
    );
  }

  if (question.output === "영상") {
    if (videoError) return <div className="media-error">📁 {question.mediaUrl} 파일을 확인해주세요.</div>;
    return (
      <div className="media-video-wrap">
        <video controls className="media-video" key={question.id} onError={() => setVideoError(true)}>
          <source src={mediaPath(question.mediaUrl)} type="video/mp4" />
          브라우저가 영상을 지원하지 않습니다.
        </video>
      </div>
    );
  }

  return <div className="media-error">미디어 파일을 준비 중입니다.</div>;
}

// ============================
// QuestionScreen
// ============================
function getQuestionTitle(question) {
  if (question.output === "음악") return `Q${question.id}. 이 노래는 무엇일까요?`;
  if (question.output === "영상") return `Q${question.id}. 이 장면은 무엇일까요?`;
  return `Q${question.id}. 이 이미지는 무엇을 표현한 것일까요?`;
}

function QuestionScreen({ question, update, ScoreBar, UndoBtn }) {
  if (!question) return null;
  return (
    <div className="screen question-screen">
      <ScoreBar />
      <div className="question-content">
        <div className="question-meta-row">
          <span className="meta-badge cat-badge">{categoryIcons[question.category]} {question.category}</span>
          <span className="meta-badge num-badge">Q{question.id}</span>
          <span className="meta-badge detail-badge">{question.detail}</span>
          {question.concept !== "-" && (
            <span className="meta-badge concept-badge">컨셉: {question.concept}</span>
          )}
        </div>
        <h2 className="question-title">{getQuestionTitle(question)}</h2>
        <MediaDisplay question={question} />
        <button className="btn btn-primary btn-large" onClick={() => update({ screen: "answer" })}>
          🔍 정답 보기 &nbsp;<kbd>A</kbd>
        </button>
      </div>
      <div className="undo-area"><UndoBtn /></div>
      <div className="shortcut-hint">A / Space: 정답 보기 &nbsp;|&nbsp; U: 되돌리기 &nbsp;|&nbsp; Esc: 대주제 선택</div>
    </div>
  );
}

// ============================
// AnswerScreen
// ============================
function AnswerScreen({ question, update, ScoreBar, UndoBtn, giveScore }) {
  if (!question) return null;
  return (
    <div className="screen answer-screen">
      <ScoreBar />
      <div className="answer-content">
        <div className="question-meta-row">
          <span className="meta-badge cat-badge">{categoryIcons[question.category]} {question.category}</span>
          <span className="meta-badge num-badge">Q{question.id}</span>
        </div>
        <div className="answer-box">
          <div className="answer-label">정답</div>
          <div className="answer-text">{question.answer}</div>
        </div>
        <p className="score-prompt">
          어느 팀이 맞혔나요?
          {question.points && question.points > 1 && (
            <span className="score-bonus-badge"> 🌟 {question.points}점 문제!</span>
          )}
        </p>
        <div className="score-buttons">
          <button className="btn btn-blue" onClick={() => giveScore("blue")}>
            🔵 청팀 정답 &nbsp;<kbd>B</kbd>
          </button>
          <button className="btn btn-none" onClick={() => giveScore("none")}>
            ⭕ 정답 없음 &nbsp;<kbd>N</kbd>
          </button>
          <button className="btn btn-white-team" onClick={() => giveScore("white")}>
            ⚪ 백팀 정답 &nbsp;<kbd>W</kbd>
          </button>
        </div>
      </div>
      <div className="undo-area"><UndoBtn /></div>
      <div className="shortcut-hint">B: 청팀 &nbsp;|&nbsp; W: 백팀 &nbsp;|&nbsp; N: 정답 없음 &nbsp;|&nbsp; U: 되돌리기</div>
    </div>
  );
}

// ============================
// FinalResultScreen
// ============================
function FinalResultScreen({ blueScore, whiteScore, resultRevealed, update, UndoBtn }) {
  const total = blueScore + whiteScore || 1;
  const blueWidth = Math.round((blueScore / total) * 100);
  const whiteWidth = Math.round((whiteScore / total) * 100);

  let winner = "무승부입니다!";
  let winnerClass = "draw";
  if (blueScore > whiteScore) { winner = "🏆 승자는 청팀입니다!"; winnerClass = "blue-win"; }
  else if (whiteScore > blueScore) { winner = "🏆 승자는 백팀입니다!"; winnerClass = "white-win"; }

  const handleRestart = () => {
    if (window.confirm("정말 다시 시작하시겠습니까? 모든 점수와 진행 상황이 초기화됩니다.")) {
      localStorage.removeItem("ai_gwp_quiz_state");
      window.location.reload();
    }
  };

  if (!resultRevealed) {
    return (
      <div className="screen final-suspense-screen">
        <div className="suspense-content">
          <h2 className="suspense-title">최종 결과 발표</h2>
          <p className="suspense-dots">두구두구두구...</p>
          <button className="btn btn-primary btn-xlarge" onClick={() => update({ resultRevealed: true })}>
            🎊 결과 공개
          </button>
        </div>
        <div className="undo-area"><UndoBtn /></div>
        <div className="shortcut-hint">Space / Enter: 결과 공개</div>
      </div>
    );
  }

  return (
    <div className="screen final-result-screen">
      <div className="result-content">
        <h2 className={`winner-text ${winnerClass}`}>{winner}</h2>
        <div className="score-display">
          <div className="score-team blue-team-box">
            <div className="team-label-big">청팀</div>
            <div className="team-score-big">{blueScore}</div>
            <div className="team-unit">점</div>
          </div>
          <div className="score-vs">VS</div>
          <div className="score-team white-team-box">
            <div className="team-label-big">백팀</div>
            <div className="team-score-big">{whiteScore}</div>
            <div className="team-unit">점</div>
          </div>
        </div>
        <div className="bar-graph">
          <div className="bar-row">
            <span className="bar-label">청팀</span>
            <div className="bar-track">
              <div className="bar-fill bar-blue" style={{ width: `${blueWidth}%` }}>
                {blueScore > 0 && <span className="bar-score-label">{blueScore}점</span>}
              </div>
            </div>
          </div>
          <div className="bar-row">
            <span className="bar-label">백팀</span>
            <div className="bar-track">
              <div className="bar-fill bar-white" style={{ width: `${whiteWidth}%` }}>
                {whiteScore > 0 && <span className="bar-score-label">{whiteScore}점</span>}
              </div>
            </div>
          </div>
        </div>
        <div className="bottom-buttons">
          <button className="btn btn-outline" onClick={() => update({ screen: "home", resultRevealed: false })}>
            ← 처음으로 돌아가기
          </button>
          <button className="btn btn-primary" onClick={() => update({ screen: "closing", resultRevealed: false })}>
            🎉 마무리로 이동
          </button>
          <button className="btn btn-small btn-danger" onClick={handleRestart}>
            🔄 다시 시작하기
          </button>
        </div>
      </div>
    </div>
  );
}
