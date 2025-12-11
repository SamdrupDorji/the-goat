import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { VideoProvider } from './context/VideoContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Editor from './pages/Editor';
import Projects from './pages/Projects';
import Export from './pages/Export';
import AIStudio from './pages/AIStudio';
import Login from './pages/Login';
import './styles/App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <VideoProvider>
          <Router>
            <div className="App">
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/editor" element={<Editor />} />
                  <Route path="/editor/:projectId" element={<Editor />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/export" element={<Export />} />
                  <Route path="/ai-studio" element={<AIStudio />} />
                  <Route path="/login" element={<Login />} />
                </Routes>
              </main>
            </div>
          </Router>
        </VideoProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;