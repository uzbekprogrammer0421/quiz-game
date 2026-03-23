import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [step, setStep] = useState(1);

  // Players
  const [players, setPlayers] = useState([]);
  const [playerName, setPlayerName] = useState("");

  // Questions
  const [questions, setQuestions] = useState([
    { question: "Oy", answer: "Moon" },
    { question: "Egizak", answer: "Twin" },
    { question: "Olma", answer: "Apple" },
    { question: "Kitob", answer: "Book" },
    { question: "Uy", answer: "House" },
  ]);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);

  // Game state
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [scores, setScores] = useState([]);
  const [usedQuestions, setUsedQuestions] = useState([]);
  const [showAnswer, setShowAnswer] = useState(false);
  const [winner, setWinner] = useState(null);
  const [time, setTime] = useState(30);

  // Timer
  useEffect(() => {
    if (step !== 3 || winner) return;
    if (time === 0) {
      checkAnswer(false);
      return;
    }
    const timer = setTimeout(() => setTime(time - 1), 1000);
    return () => clearTimeout(timer);
  }, [time, step, winner]);

  // Player handlers
  const addPlayer = () => {
    if (playerName.trim()) {
      setPlayers([...players, playerName.trim()]);
      setPlayerName("");
    }
  };
  const removePlayer = (i) => setPlayers(players.filter((_, index) => index !== i));

  // Question handlers
  const addQuestion = () => {
    if (!newQuestion || !newAnswer) return;
    const updatedQuestions = [...questions];
    if (editingIndex !== null) {
      updatedQuestions[editingIndex] = { question: newQuestion, answer: newAnswer };
      setEditingIndex(null);
    } else {
      updatedQuestions.push({ question: newQuestion, answer: newAnswer });
    }
    setQuestions(updatedQuestions);
    setNewQuestion("");
    setNewAnswer("");
  };
  const editQuestion = (i) => {
    setNewQuestion(questions[i].question);
    setNewAnswer(questions[i].answer);
    setEditingIndex(i);
  };
  const removeQuestion = (i) => setQuestions(questions.filter((_, index) => index !== i));

  // Game
  const startGame = () => {
    setScores(Array(players.length).fill(0));
    setUsedQuestions([]);
    setStep(3);
    nextQuestion(0);
  };

  const nextQuestion = (nextPlayer) => {
    if (usedQuestions.length === questions.length) {
      // All questions used, show modal
      const ranking = players
        .map((p, i) => ({ name: p, score: scores[i] }))
        .sort((a, b) => b.score - a.score);
      setWinner(ranking.slice(0, players.length));
      return;
    }

    // Random question not used yet
    let index;
    do { index = Math.floor(Math.random() * questions.length); }
    while (usedQuestions.includes(index));

    setUsedQuestions([...usedQuestions, index]);
    setCurrentQuestion(questions[index]);
    setCurrentPlayer(nextPlayer);
    setShowAnswer(false);
    setTime(30);
  };

  const checkAnswer = (correct) => {
    const newScores = [...scores];
    if (correct) newScores[currentPlayer] += 1;
    setScores(newScores);

    const nextPlayer = (currentPlayer + 1) % players.length;

    if (usedQuestions.length === questions.length) {
      // last question answered, show modal
      const ranking = players
        .map((p, i) => ({ name: p, score: newScores[i] }))
        .sort((a, b) => b.score - a.score);
      setWinner(ranking.slice(0, players.length));
    } else {
      setTimeout(() => nextQuestion(nextPlayer), 300);
    }
  };

  const restartGame = () => {
    setWinner(null);
    setStep(1);
    setPlayers([]);
    setScores([]);
    setUsedQuestions([]);
  };

  return (
    <div className="container">
      {/* 1️⃣ Players */}
      {step === 1 && (
        <div className="card">
          <h1>Ishtirokchilar</h1>
          <input placeholder="Ism kiriting" value={playerName} onChange={(e)=>setPlayerName(e.target.value)} />
          <button className="btn btn-success" onClick={addPlayer}>Qo'shish</button>
          <ul>
            {players.map((p,i)=>(
              <li key={i}>
                {p} <button className="btn btn-danger" onClick={()=>removePlayer(i)}>O'chirish</button>
              </li>
            ))}
          </ul>
          {players.length>0 && <button className="btn btn-primary" onClick={()=>setStep(2)}>Davom etish</button>}
        </div>
      )}

      {/* 2️⃣ Questions */}
      {step===2 && (
        <div className="card">
          <h1>Savollar</h1>
          <input placeholder="Savol" value={newQuestion} onChange={(e)=>setNewQuestion(e.target.value)} />
          <input placeholder="Javob" value={newAnswer} onChange={(e)=>setNewAnswer(e.target.value)} />
          <button className="btn btn-success" onClick={addQuestion}>{editingIndex!==null?"Saqlash":"Qo'shish"}</button>
          <ul>
            {questions.map((q,i)=>(
              <li key={i}>
                {q.question} 
                <button className="btn-edit" onClick={()=>editQuestion(i)}>Tahrirlash</button>
                <button className="btn btn-danger" onClick={()=>removeQuestion(i)}>O'chirish</button>
              </li>
            ))}
          </ul>
          {questions.length>0 && <button className="btn btn-primary" onClick={startGame}>O'yinni boshlash</button>}
        </div>
      )}

      {/* 3️⃣ Game */}
      {step===3 && currentQuestion && !winner && (
        <div className="card">
          <h2>O'yinchi: {players[currentPlayer]}</h2>
          <div className="timer">⏱ {time} sekund</div>
          <div className="question-box">{currentQuestion.question}</div>
          {!showAnswer ? 
            <button className="btn btn-primary" onClick={()=>setShowAnswer(true)}>Javobni ko'rish</button>
            :
            <div>
              <div className="answer-box">{currentQuestion.answer}</div>
              <button className="btn btn-success" onClick={()=>checkAnswer(true)}>To'g'ri</button>
              <button className="btn btn-danger" onClick={()=>checkAnswer(false)}>Xato</button>
            </div>
          }

          <h3>Leaderboard</h3>
          <table className="leaderboard">
            <thead><tr><th>#</th><th>Ism</th><th>Ball</th></tr></thead>
            <tbody>
              {players.map((p,i)=>(
                <tr key={i}><td>{i+1}</td><td>{p}</td><td>{scores[i]}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Winner modal */}
      {winner && (
        <div className="winner-modal">
          <h1>🏆 Natijalar</h1>
          {winner.map((w,i)=>(
            <div key={i} className={`rank ${i===0?'first':i===1?'second':'third'}`}>
              {i===0?'🥇':i===1?'🥈':'🥉'} {w.name} ({w.score})
            </div>
          ))}
          <button className="btn btn-primary" onClick={restartGame}>Qayta o'ynash</button>
        </div>
      )}
    </div>
  );
}