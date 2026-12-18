"use strict";

const DATA = require("../../data/curriculum.js");

function getModules() {
  return DATA.MODULES || [];
}

function getQuizzes(includeAnswers = false) {
  const quizzes = DATA.QUIZZES || [];
  if (includeAnswers) return quizzes;
  return quizzes.map((q) => ({
    id: q.id,
    moduleId: q.moduleId,
    title: q.title,
    passScore: q.passScore,
    questions: q.questions.map((item) => ({
      prompt: item.prompt,
      options: item.options
    }))
  }));
}

function gradeQuiz(quizId, answersMap) {
  const quiz = (DATA.QUIZZES || []).find((q) => q.id === quizId);
  if (!quiz) return null;

  let hits = 0;
  const breakdown = quiz.questions.map((q, idx) => {
    const chosen = answersMap ? answersMap[idx] : undefined;
    const isCorrect = chosen === q.correctIndex;
    if (isCorrect) hits++;
    return {
      questionIndex: idx,
      chosen,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation
    };
  });

  const pct = Math.round((hits / quiz.questions.length) * 100);
  return {
    quizId: quiz.id,
    score: hits,
    total: quiz.questions.length,
    pct,
    passed: pct >= quiz.passScore,
    breakdown
  };
}

function getGlossary(category, query) {
  let list = DATA.GLOSSARY || [];
  if (category && category !== "All") {
    list = list.filter((item) => item.category === category);
  }
  if (query) {
    const q = String(query).trim().toLowerCase();
    list = list.filter((item) => item.term.toLowerCase().includes(q) || item.def.toLowerCase().includes(q));
  }
  return list;
}

function getSimStocks() {
  return DATA.SIM_STOCKS || [];
}

module.exports = {
  getModules,
  getQuizzes,
  gradeQuiz,
  getGlossary,
  getSimStocks
};
