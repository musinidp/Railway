
import React, { useState, useEffect } from 'react';
import { AppView, ExamPattern, TestAttempt, Lobby, CrewMember, SubjectBook } from './types';
import Navigation from './components/Navigation';
import Home from './components/Home';
import Admin from './components/Admin';
import Results from './components/Results';
import TestEngine from './components/TestEngine';
import PatternCreator from './components/PatternCreator';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('home');
  const [patterns, setPatterns] = useState<ExamPattern[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [lobbies, setLobbies] = useState<Lobby[]>([]);
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [books, setBooks] = useState<SubjectBook[]>([]);
  
  const [activePattern, setActivePattern] = useState<ExamPattern | null>(null);
  const [activeCrew, setActiveCrew] = useState<CrewMember | null>(null);
  const [activeLobby, setActiveLobby] = useState<Lobby | null>(null);
  const [lastAttemptId, setLastAttemptId] = useState<string | null>(null);

  useEffect(() => {
    const p = localStorage.getItem('cbot_patterns');
    const a = localStorage.getItem('cbot_attempts');
    const l = localStorage.getItem('cbot_lobbies');
    const c = localStorage.getItem('cbot_crew');
    const b = localStorage.getItem('cbot_books');
    
    if (p) setPatterns(JSON.parse(p));
    if (a) setAttempts(JSON.parse(a));
    if (l) setLobbies(JSON.parse(l));
    if (c) setCrew(JSON.parse(c));
    if (b) setBooks(JSON.parse(b));
  }, []);

  const savePatterns = (updated: ExamPattern[]) => {
    setPatterns(updated);
    localStorage.setItem('cbot_patterns', JSON.stringify(updated));
  };

  const saveLobbies = (updated: Lobby[]) => {
    setLobbies(updated);
    localStorage.setItem('cbot_lobbies', JSON.stringify(updated));
  };

  const saveCrew = (updated: CrewMember[]) => {
    setCrew(updated);
    localStorage.setItem('cbot_crew', JSON.stringify(updated));
  };

  const saveBooks = (updated: SubjectBook[]) => {
    setBooks(updated);
    localStorage.setItem('cbot_books', JSON.stringify(updated));
  };

  const addAttempt = (attempt: TestAttempt) => {
    const updated = [attempt, ...attempts];
    setAttempts(updated);
    setLastAttemptId(attempt.id);
    localStorage.setItem('cbot_attempts', JSON.stringify(updated));
  };

  const startTest = (pattern: ExamPattern, crewMember: CrewMember, lobby: Lobby) => {
    setActivePattern(pattern);
    setActiveCrew(crewMember);
    setActiveLobby(lobby);
    setLastAttemptId(null);
    setView('test');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <Navigation onNavigate={(v) => { setView(v); setLastAttemptId(null); }} currentView={view} />
      
      <main className="flex-1 flex flex-col p-6 md:p-10 max-w-7xl mx-auto w-full">
        {view === 'home' && (
          <Home 
            patterns={patterns} 
            lobbies={lobbies}
            crew={crew}
            books={books}
            onStartTest={startTest} 
          />
        )}
        
        {view === 'admin' && (
          <Admin 
            patterns={patterns}
            lobbies={lobbies}
            crew={crew}
            books={books}
            onSavePatterns={savePatterns}
            onSaveLobbies={saveLobbies}
            onSaveCrew={saveCrew}
            onSaveBooks={saveBooks}
            onCreatePattern={() => setView('creator')}
          />
        )}

        {view === 'creator' && (
          <PatternCreator 
            onSave={(p) => {
              savePatterns([p, ...patterns]);
              setView('admin');
            }}
            onCancel={() => setView('admin')}
          />
        )}

        {view === 'result' && (
          <Results 
            attempts={attempts} 
            lobbies={lobbies} 
            initialViewId={lastAttemptId}
          />
        )}

        {view === 'test' && activePattern && activeCrew && activeLobby && (
          <TestEngine 
            pattern={activePattern} 
            crew={activeCrew}
            lobby={activeLobby}
            onComplete={(attempt) => {
              addAttempt(attempt);
              setView('result');
            }}
            onCancel={() => setView('home')}
          />
        )}
      </main>
    </div>
  );
};

export default App;
